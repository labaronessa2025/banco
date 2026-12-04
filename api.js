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
    /** Ultimi 20 ordini del cliente, completi, dal più recente. @param {string} id del cliente */
    ordiniCliente: (id) => chiama("GET", "/t/cliente/ordini?" + new URLSearchParams({ id })),
    /** Proposte di prezzo degli altri negozi da decidere, con il prezzo di qui. */
    proposte: () => chiama("GET", "/t/proposte"),
    /** @param {string} id @param {boolean} accetta */
    proposta: (id, accetta) => chiama("POST", "/t/proposta", { id, accetta }),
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

/** Il ,99 vale solo al kg; le altre unità tengono il prezzo scritto. @param {number} cent @param {string} unita */
export function prezzoFinale(cent, unita) {
  return unita === "kg" ? prezzo99(cent) : cent;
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

// ---- proposte di prezzo fra negozi: i nomi dei negozi arrivano interi dal server e qui si accorciano

/**
 * Avviso dopo «Salvi» un prezzo che è partito come proposta verso gli altri negozi; null se non è partito nulla.
 * @param {string} nome @param {number} prezzoCent @param {{ negozio: string; prezzoCent: number }[] | undefined} inviate
 */
export function proposteInviateTesto(nome, prezzoCent, inviate) {
  if (!inviate || inviate.length === 0) return null;
  const chi = inviate.map((x) => nomeBreve(x.negozio)).join(" e ");
  return `${nome} ora ${formatoPrezzo(prezzoCent)} qui. Proposta inviata a ${chi}: ${inviate.length === 1 ? "deciderà" : "decideranno"} se adeguarsi.`;
}

const MESI_TESTO = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/**
 * Quando l'altro negozio ha cambiato il prezzo, ora di Roma: «oggi alle 09:42» o «il 2 dicembre alle 17:05».
 * @param {string} iso @param {string} oggi AAAA-MM-GG di Roma
 */
export function quandoPropostaTesto(iso, oggi) {
  const t = new Date(iso);
  const giorno = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
  const ora = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" }).format(t);
  if (giorno === oggi) return `oggi alle ${ora}`;
  const [, m, g] = giorno.split("-").map(Number);
  return `il ${g} ${MESI_TESTO[m - 1]} alle ${ora}`;
}

/** Etichetta arancione sotto il nome del prodotto. @param {{ negozio: string; prezzoCent: number; inAttesa: boolean }} a */
export function altroPrezzoTesto(a) {
  return `${nomeBreve(a.negozio)} ${formatoPrezzo(a.prezzoCent)}${a.inAttesa ? " · in attesa" : ""}`;
}

/**
 * Riga che prende il posto della proposta dopo la scelta.
 * @param {{ nome: string; daNegozio: string; prezzoCent: number; prezzoQuiCent: number | null }} p
 * @param {boolean} accetta @param {string} qui nome breve di questo negozio
 */
export function esitoPropostaTesto(p, accetta, qui) {
  const loro = `${formatoPrezzo(p.prezzoCent)} a ${nomeBreve(p.daNegozio)}`;
  if (accetta) return `Accettato: ${p.nome} ${formatoPrezzo(p.prezzoCent)} anche a ${qui}.`;
  if (p.prezzoQuiCent === null) return `Rifiutato: ${p.nome} resta senza prezzo a ${qui}, ${loro}.`;
  return `Rifiutato: ${p.nome} ${formatoPrezzo(p.prezzoQuiCent)} a ${qui}, ${loro}.`;
}

/** @type {Record<string, string>} */
const PLURALE = { pezzo: "pezzi", mazzo: "mazzi", vaschetta: "vaschette", busta: "buste", bicchiere: "bicchieri" };

/** @param {number} qtaMilli @param {string} unita */
export function quantitaTesto(qtaMilli, unita) {
  const numero = String(qtaMilli / 1000).replace(".", ",");
  if (unita === "kg") return `${numero} kg`;
  return `${numero} ${qtaMilli === 1000 ? unita : PLURALE[unita]}`;
}

// ---- prodotti a pezzi pagati al kg: stessi risultati di logica.ts (controllati dai test)

/** Kg arrotondati al decimo, all'italiana: 4400 → "4,4". @param {number} qtaMilli */
export function kgCirca(qtaMilli) {
  return String(Math.round(qtaMilli / 100) / 10).replace(".", ",");
}

/**
 * Quantità di una riga d'ordine: "2 pezzi (circa 4,4 kg)" per le righe a pezzi, altrimenti come quantitaTesto.
 * @param {number} qtaMilli @param {string} unita @param {number | null | undefined} pezzi
 */
export function quantitaRigaTesto(qtaMilli, unita, pezzi) {
  if (pezzi) return `${pezzi} ${pezzi === 1 ? "pezzo" : "pezzi"} (circa ${kgCirca(qtaMilli)} kg)`;
  return quantitaTesto(qtaMilli, unita);
}

/**
 * Peso medio di un pezzo scritto dal titolare in kg ("2,2") → grammi, fra 0,05 e 20 kg. Campo vuoto → null (il prodotto
 * si vende a peso); testo non valido o fuori misura → undefined.
 * @param {string} testo
 * @returns {number | null | undefined}
 */
export function grammiDaTesto(testo) {
  const t = String(testo ?? "").trim().replace(",", ".");
  if (t === "") return null;
  if (!/^\d{1,2}(\.\d{1,3})?$/.test(t)) return undefined;
  const g = Math.round(Number(t) * 1000);
  return g >= 50 && g <= 20000 ? g : undefined;
}

// ---- storico del titolare: giorni passati e ordini chiusi riaperti per guardarli (mai al dipendente)

const GIORNI_STORICO = 365;
const GIORNI_SETT = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const MESI_ANNO = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** @param {string} data AAAA-MM-GG @param {number} n */
function spostaGiorni(data, n) {
  const [a, m, g] = data.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, g + n)).toISOString().slice(0, 10);
}

/** Il giorno più vecchio che lo storico mostra: 365 giorni prima di oggi. @param {string} oggi AAAA-MM-GG */
export function primoGiornoStorico(oggi) {
  return spostaGiorni(oggi, -GIORNI_STORICO);
}

/**
 * Giorno scelto nello storico, se è una data vera fra 365 giorni fa e oggi; altrimenti null.
 * @param {string} testo AAAA-MM-GG (il valore di un campo data) @param {string} oggi AAAA-MM-GG
 * @returns {string | null}
 */
export function giornoStorico(testo, oggi) {
  const t = String(testo ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || spostaGiorni(t, 0) !== t) return null;
  return t >= primoGiornoStorico(oggi) && t <= oggi ? t : null;
}

const CHIUSI = ["consegnato", "annullato"];

/**
 * Ordini del segmento «Fatti». Oggi: come sempre, tutti i consegnati e annullati che il banco segue (anche i consegnati dei
 * giorni prima ancora da incassare). Un giorno passato: solo i consegnati, ritirati e annullati di quel giorno.
 * @template {{ data: string; stato: string }} O
 * @param {O[]} ordini @param {string} giorno @param {string} oggi
 * @returns {O[]}
 */
export function chiusiDelGiorno(ordini, giorno, oggi) {
  return ordini.filter((o) => CHIUSI.includes(o.stato) && (giorno === oggi || o.data === giorno));
}

/**
 * Importo di una riga preparata, come totaleFinaleCent di logica.ts: pronta = prezzo × peso reale, sostituita = prezzo del
 * sostituto × peso reale, mancante = 0; una riga mai preparata non ha importo (null).
 * @param {{ esito: string; prezzoCent: number; qtaRealeMilli: number | null; sostitutoPrezzoCent: number | null }} r
 * @returns {number | null}
 */
export function importoRigaCent(r) {
  if (r.esito === "pronta") return Math.round(r.prezzoCent * (r.qtaRealeMilli ?? 0) / 1000);
  if (r.esito === "sostituita") return Math.round((r.sostitutoPrezzoCent ?? 0) * (r.qtaRealeMilli ?? 0) / 1000);
  if (r.esito === "mancante") return 0;
  return null;
}

/** Data e ora di Roma di un istante: "giovedì 3 dicembre alle 10:32". @param {string} iso */
function quandoRoma(iso) {
  const parti = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(iso)).map((p) => [p.type, p.value]),
  );
  const g = Number(parti.day), m = Number(parti.month), a = Number(parti.year);
  return `${GIORNI_SETT[new Date(Date.UTC(a, m - 1, g)).getUTCDay()]} ${g} ${MESI_ANNO[m - 1]} alle ${parti.hour}:${parti.minute}`;
}

/**
 * Riga dell'incasso nel dettaglio: metodo, giorno e ora (ora di Roma).
 * @param {{ incassatoAlle: string | null; incassoMetodo: string | null; stato: string }} o
 */
export function incassoTesto(o) {
  if (o.incassatoAlle) return `Incassato ${o.incassoMetodo === "pos" ? "con POS" : "in contanti"} ${quandoRoma(o.incassatoAlle)}`;
  return o.stato === "annullato" ? "Annullato, nessun incasso" : "Non ancora incassato";
}

/** @type {Record<string, string>} */
const ESITO_TESTO = { pronta: "Pronta", mancante: "Mancante", da_fare: "Non preparata" };

/**
 * Dettaglio di un ordine chiuso per il titolare: per ogni riga prodotto, quantità chiesta, quantità o peso reale, esito e
 * importo; poi consegna addebitata, totale finale e incasso. Importi delle righe più consegna = totale finale.
 * @param {{ righe: { nome: string; unita: string; prezzoCent: number; qtaMilli: number; pezzi?: number | null; esito: string;
 *   qtaRealeMilli: number | null; sostitutoNome: string | null; sostitutoPrezzoCent: number | null }[];
 *   costoConsegnaCent: number; totaleFinaleCent: number | null; stato: string; modalita: string;
 *   incassatoAlle: string | null; incassoMetodo: string | null }} o
 */
export function dettaglioOrdine(o) {
  const righe = o.righe.map((r) => ({
    nome: r.nome,
    chiesto: quantitaRigaTesto(r.qtaMilli, r.unita, r.pezzi),
    reale: r.qtaRealeMilli === null || r.qtaRealeMilli === undefined ? null : quantitaTesto(r.qtaRealeMilli, r.unita),
    esito: r.esito === "sostituita" ? `Sostituita con ${r.sostitutoNome ?? "un altro prodotto"}` : ESITO_TESTO[r.esito] ?? r.esito,
    importoCent: importoRigaCent(r),
  }));
  const finale = typeof o.totaleFinaleCent === "number" ? o.totaleFinaleCent : null;
  // come totaleFinaleCent: la consegna si addebita solo se almeno una riga è stata preparata (totale > 0)
  const consegnaCent = finale === null ? null : finale > 0 && o.modalita === "consegna" ? o.costoConsegnaCent : 0;
  return { righe, consegnaCent, totaleFinaleCent: finale, incasso: incassoTesto(o) };
}
