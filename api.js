// Chiamate del banco (titolare `/t/...`, dipendente `/p/...`) alla funzione `app`, più i calcoli puri della pagina.
// Nessun accesso al DOM. Ogni metodo restituisce { ok: true, dati } oppure { ok: false, stato, errore, extra };
// senza rete stato 0. Il codice del banco viaggia nell'intestazione x-app-key, mai nell'indirizzo.

export const BASE_PRODUZIONE = "https://wbcszvjszruatmpigncd.supabase.co/functions/v1/app";
export const ERRORE_RETE = "Non c'è rete. Riprovi fra poco.";
export const ERRORE_GENERICO = "Qualcosa non ha funzionato. Riprovi fra poco.";
const ATTESA_MS = 15000;
const MAX_QTA_REALE = 60000; // come rotte_banco.ts
const MAX_PREZZO_CENT = 100000; // come rotte_banco.ts

/**
 * @param {{ base: string; chiave: string; negozio?: string | null; fetch: (url: string, init?: RequestInit) => Promise<Response> }} opz
 * `negozio`: solo per il supervisore, il negozio scelto in alto (intestazione x-app-negozio); per gli altri ruoli il server
 * la ignora e qui non si manda.
 */
export function crea({ base, chiave, negozio, fetch }) {
  /** @type {string | null} */
  let scelto = negozio || null;
  /**
   * @param {string} metodo @param {string} percorso @param {unknown} [corpo] @param {boolean} [conChiave]
   * @returns {Promise<any>}
   */
  async function chiama(metodo, percorso, corpo, conChiave = true) {
    /** @type {Record<string, string>} */
    const headers = {};
    if (conChiave && chiave) headers["x-app-key"] = chiave;
    if (conChiave && scelto) headers["x-app-negozio"] = scelto;
    if (corpo !== undefined) headers["content-type"] = "application/json";
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ATTESA_MS) : null;
    /** @type {Response} */
    let r;
    try {
      r = await fetch(base + percorso, {
        method: metodo,
        headers,
        body: corpo === undefined ? undefined : JSON.stringify(corpo),
        cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined,
      });
    } catch {
      return { ok: false, stato: 0, errore: ERRORE_RETE };
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
    /** @type {any} */
    let dati = null;
    try {
      dati = await r.json();
    } catch {
      dati = null;
    }
    if (r.ok && dati && typeof dati === "object") return { ok: true, dati };
    const { errore, ...extra } = dati && typeof dati === "object" ? dati : {};
    return { ok: false, stato: r.status, errore: typeof errore === "string" && errore ? errore : ERRORE_GENERICO, extra };
  }

  return {
    /** Il supervisore cambia negozio: da qui in poi ogni chiamata porta x-app-negozio con questo id. @param {string} id */
    scegliNegozio: (id) => {
      scelto = id || null;
    },
    /** Chi apre il banco: ruolo, negozio e (per il supervisore) i negozi fra cui scegliere. Nessun prezzo o recapito. */
    chi: () => chiama("GET", "/p/chi"),
    // ---- titolare
    oggi: () => chiama("GET", "/t/oggi"),
    /** @param {string} [data] AAAA-MM-GG; senza, il server usa oggi */
    ordini: (data) => chiama("GET", "/t/ordini" + (data ? "?" + new URLSearchParams({ data }) : "")),
    /** @param {string} id @param {string} stato */
    stato: (id, stato) => chiama("POST", "/t/ordine/stato", { id, stato }),
    /** @param {string} id @param {"contanti" | "pos"} metodo */
    incasso: (id, metodo) => chiama("POST", "/t/ordine/incasso", { id, metodo }),
    prodotti: () => chiama("GET", "/t/prodotti"),
    /** @param {Record<string, unknown>} campi `id` più i campi da cambiare */
    prodotto: (campi) => chiama("POST", "/t/prodotto", campi),
    /** @param {boolean} pausa @param {string} [messaggio] */
    pausa: (pausa, messaggio) => chiama("POST", "/t/pausa", messaggio === undefined ? { pausa } : { pausa, messaggio }),
    /** @param {string} chiusure date AAAA-MM-GG separate da virgola, come le scrive il titolare; vuota = nessuna */
    chiusure: (chiusure) => chiama("POST", "/t/chiusure", { chiusure }),
    /** @param {string} q */
    clienti: (q) => chiama("GET", "/t/clienti?" + new URLSearchParams({ q })),
    /** @param {string} id del cliente */
    codice: (id) => chiama("POST", "/t/cliente/codice", { id }),
    // ---- preparazione (dipendente e titolare)
    daPreparare: () => chiama("GET", "/p/ordini"),
    /** @param {{ ordine: string; riga: number; esito: string; qtaRealeMilli?: number; sostitutoId?: string }} corpo */
    riga: (corpo) => chiama("POST", "/p/riga", corpo),
    /** @param {string} ordine */
    pronto: (ordine) => chiama("POST", "/p/pronto", { ordine }),
    /**
     * Prodotti del negozio per scegliere un sostituto (`/p/catalogo`, con il codice del banco): il server manda solo
     * nome, unità e disponibilità, senza prezzi; qui si tengono comunque solo quei campi.
     */
    catalogo: async () => {
      const r = await chiama("GET", "/p/catalogo");
      if (!r.ok) return r;
      const v = Array.isArray(r.dati.prodotti) ? r.dati.prodotti : [];
      return {
        ok: true,
        dati: {
          prodotti: v.map((/** @type {any} */ p) => ({ id: p.id, nome: p.nome, unita: p.unita, disponibile: p.disponibile })),
        },
      };
    },
  };
}

/**
 * Chi apre la pagina, dalla risposta di `/p/chi`. Un rifiuto, la rete assente o un ruolo sconosciuto: nessuno.
 * @param {{ ok: boolean; stato?: number; dati?: { ruolo: string } }} r
 * @returns {"titolare" | "dipendente" | "supervisore" | "nessuno"}
 */
export function ruoloDaRisposta(r) {
  if (!r || !r.ok) return "nessuno";
  const ruolo = r.dati?.ruolo;
  return ruolo === "titolare" || ruolo === "dipendente" || ruolo === "supervisore" ? ruolo : "nessuno";
}

/**
 * Vero solo se il server ha rifiutato il codice (401 o 403): allora il codice salvato è sbagliato e si cancella.
 * Un errore di rete (stato 0), del server (5xx) o di altro tipo non è un rifiuto: il codice resta.
 * @param {number} stato
 */
export function codiceRifiutato(stato) {
  return stato === 401 || stato === 403;
}

/**
 * Il negozio su cui lavora il banco. Titolare e dipendente: sempre il loro, il salvato non conta. Supervisore: quello
 * salvato sul telefono se è ancora fra i suoi negozi, altrimenti null (si chiede con la pagina «Scelga il negozio»).
 * @param {{ ruolo: string; negozio: { id: string } | null; negozi: { id: string }[] }} chi
 * @param {string | null} salvato
 * @returns {string | null}
 */
export function negozioIniziale(chi, salvato) {
  if (chi.ruolo !== "supervisore") return chi.negozio?.id ?? null;
  if (!salvato) return null;
  return (chi.negozi ?? []).some((n) => n.id === salvato) ? salvato : null;
}

/** Il nome del negozio senza «La Baronessa» davanti, che il marchio in alto dice già. @param {string} nome */
export function nomeBreve(nome) {
  const t = String(nome ?? "").trim();
  const breve = t.replace(/^La Baronessa\s+/i, "").trim();
  return breve || t;
}

/**
 * Il codice del banco sul telefono: nel deposito del browser (localStorage) dentro try/catch, con ripiego in memoria
 * se il browser lo vieta (allora vale finché la pagina resta aperta).
 * @param {{ getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void } | undefined} deposito
 * @param {string} chiave
 */
export function creaDepositoCodice(deposito, chiave) {
  /** @type {string | null} */
  let memoria = null;
  return {
    leggi() {
      try {
        return /** @type {NonNullable<typeof deposito>} */ (deposito).getItem(chiave) || null;
      } catch {
        return memoria;
      }
    },
    /** @param {string} k */
    salva(k) {
      memoria = k;
      try {
        /** @type {NonNullable<typeof deposito>} */ (deposito).setItem(chiave, k);
      } catch {
        // deposito vietato: il codice vale finché la pagina resta aperta
      }
    },
    cancella() {
      memoria = null;
      try {
        /** @type {NonNullable<typeof deposito>} */ (deposito).removeItem(chiave);
      } catch {
        // niente da togliere
      }
    },
  };
}

/**
 * Il codice da usare: un `#k=` nell'indirizzo vince sempre e sovrascrive quello salvato (se è vuoto o rotto, lo cancella);
 * senza `#k=` si usa il codice salvato.
 * @param {string} hash l'indirizzo dopo il # (location.hash)
 * @param {{ leggi(): string | null; salva(k: string): void; cancella(): void }} dep
 * @returns {string | null}
 */
export function risolviCodice(hash, dep) {
  const m = String(hash ?? "").match(/[#&]k=([^&]*)/);
  if (!m) return dep.leggi();
  let k = "";
  try {
    k = decodeURIComponent(m[1]).trim();
  } catch {
    k = "";
  }
  if (k) dep.salva(k);
  else dep.cancella();
  return k || null;
}

/**
 * Peso (kg) o numero di pezzi scritto a mano, in millesimi. Virgola o punto; per le unità diverse dal kg
 * solo numeri interi. Zero, testo non numerico o oltre 60 unità → null.
 * @param {string} testo @param {string} unita
 * @returns {number | null}
 */
export function pesoDaTesto(testo, unita) {
  const t = String(testo ?? "").trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,3})?$/.test(t)) return null;
  const milli = Math.round(Number(t) * 1000);
  if (milli < 1 || milli > MAX_QTA_REALE) return null;
  if (unita !== "kg" && milli % 1000 !== 0) return null;
  return milli;
}

/**
 * Vero se la quantità reale è più del doppio o meno della metà di quella chiesta: probabile errore di battitura
 * (12 invece di 1,2), da far confermare prima di salvarla.
 * @param {number} realeMilli @param {number} chiestaMilli
 */
export function pesoDaConfermare(realeMilli, chiestaMilli) {
  return realeMilli > 2 * chiestaMilli || realeMilli < chiestaMilli / 2;
}

/**
 * Prezzo in euro scritto a mano ("2,50", "2.5", "3 €") in centesimi; null se non valido o oltre 1000 €.
 * @param {string} testo
 * @returns {number | null}
 */
export function centDaTesto(testo) {
  const t = String(testo ?? "").replace("€", "").trim().replace(",", ".");
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(t)) return null;
  const cent = Math.round(Number(t) * 100);
  return cent >= 1 && cent <= MAX_PREZZO_CENT ? cent : null;
}

// ---- formati: stessi risultati di supabase/app/_shared/logica.ts (controllati dai test)

/** Regola del ,99: centesimi che finiscono per 00 o 50 perdono 1 (2,00 → 1,99; 2,50 → 2,49). @param {number} cent */
export function prezzo99(cent) {
  const resto = cent % 100;
  return resto === 0 || resto === 50 ? cent - 1 : cent;
}

/** @param {number} cent */
export function formatoPrezzo(cent) {
  const e = Math.floor(cent / 100);
  const c = String(cent % 100).padStart(2, "0");
  return `${e},${c} €`;
}

/**
 * Riga «Consegna» nella scheda d'ordine del titolare (e del supervisore): solo con un costo > 0 davvero addebitato. Il
 * dipendente non la vede mai (la sua vista non porta il costo). Con tutte le righe mancanti (totale finale 0) il costo
 * non si addebita.
 * @param {{ costoConsegnaCent?: unknown; totaleFinaleCent?: number | null }} o
 * @returns {string | null}
 */
export function consegnaTesto(o) {
  const c = o.costoConsegnaCent;
  if (typeof c !== "number" || !Number.isInteger(c) || c <= 0) return null;
  if (o.totaleFinaleCent === 0) return null;
  return `Consegna ${formatoPrezzo(c)}, compresa nel totale`;
}

/** @type {Record<string, string>} */
export const UNITA_PREZZO = { kg: "al kg", pezzo: "al pezzo", mazzo: "al mazzo", vaschetta: "a vaschetta", busta: "a busta", bicchiere: "a bicchiere" };

/**
 * Prezzo di un prodotto del banco: "2,49 € al kg"; "Senza prezzo" se il titolare non l'ha ancora messo.
 * @param {{ prezzoCent: number | null; unita: string }} p
 */
export function prezzoTesto(p) {
  if (p.prezzoCent === null || p.prezzoCent === undefined) return "Senza prezzo";
  const u = UNITA_PREZZO[p.unita];
  return u ? `${formatoPrezzo(p.prezzoCent)} ${u}` : formatoPrezzo(p.prezzoCent);
}

/** @type {Record<string, string>} */
const PLURALE = { pezzo: "pezzi", mazzo: "mazzi", vaschetta: "vaschette", busta: "buste", bicchiere: "bicchieri" };

/** @param {number} qtaMilli @param {string} unita */
export function quantitaTesto(qtaMilli, unita) {
  const numero = String(qtaMilli / 1000).replace(".", ",");
  if (unita === "kg") return `${numero} kg`;
  return `${numero} ${qtaMilli === 1000 ? unita : PLURALE[unita]}`;
}
