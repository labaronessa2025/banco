// Chiamate del banco (titolare `/t/...`, dipendente `/p/...`) alla funzione `app`, più i calcoli puri della pagina.
// Nessun accesso al DOM. Ogni metodo restituisce { ok: true, dati } oppure { ok: false, stato, errore, extra };
// senza rete stato 0. Il codice del banco viaggia nell'intestazione x-app-key, mai nell'indirizzo.

export const BASE_PRODUZIONE = "https://wbcszvjszruatmpigncd.supabase.co/functions/v1/app";
export const ERRORE_RETE = "Non c'è rete. Riprovi fra poco.";
export const ERRORE_GENERICO = "Qualcosa non ha funzionato. Riprovi fra poco.";
const ATTESA_MS = 15000;
const ATTESA_FOTO_MS = 60000; // una foto fino a 1 MB (circa 1,4 MB in base64) su una rete lenta del negozio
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
   * @param {number} [attesa] millisecondi prima di arrendersi (le foto ne hanno di più)
   * @returns {Promise<any>}
   */
  async function chiama(metodo, percorso, corpo, conChiave = true, attesa = ATTESA_MS) {
    /** @type {Record<string, string>} */
    const headers = {};
    if (conChiave && chiave) headers["x-app-key"] = chiave;
    if (conChiave && scelto) headers["x-app-negozio"] = scelto;
    if (corpo !== undefined) headers["content-type"] = "application/json";
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), attesa) : null;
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
    /** Anteprima di «Numero verificato»: il profilo vero a cui passerebbe il numero (o null) e il telefono. @param {string} id del cliente provvisorio */
    anteprimaVerifica: (id) => chiama("GET", "/t/cliente/verifica?" + new URLSearchParams({ id })),
    /** «Numero verificato»: unisce il profilo provvisorio al vero o lo promuove. @param {string} id del cliente provvisorio */
    verificaNumero: (id) => chiama("POST", "/t/cliente/verifica", { id }),
    /** Ultimi 20 ordini del cliente, completi, dal più recente. @param {string} id del cliente */
    ordiniCliente: (id) => chiama("GET", "/t/cliente/ordini?" + new URLSearchParams({ id })),
    /** Proposte di prezzo degli altri negozi da decidere, con il prezzo di qui. */
    proposte: () => chiama("GET", "/t/proposte"),
    /** @param {string} id @param {boolean} accetta */
    proposta: (id, accetta) => chiama("POST", "/t/proposta", { id, accetta }),
    /**
     * Offerta o antispreco (prezzo temporaneo a parte: il listino non cambia), o chiusura di quella aperta.
     * @param {{ prodottoId: string; prezzoCent?: number; tipo?: "offerta" | "antispreco"; fino?: string; chiudi?: true }} campi
     */
    offerta: (campi) => chiama("POST", "/t/offerta", campi),
    /** «Arrivato oggi» acceso o spento. @param {string} prodottoId @param {boolean} arrivato */
    arrivato: (prodottoId, arrivato) => chiama("POST", "/t/arrivato", { prodottoId, arrivato }),
    /** Anteprima di «Avvisa i clienti»: la notifica di oggi (o null) e quanti la riceveranno. Solo titolare. */
    anteprimaAvviso: () => chiama("GET", "/t/avvisa-clienti"),
    /**
     * Manda la notifica di oggi; lo stesso `idInvio` ripetuto non rimanda nulla (`nuovo: false`). `firma` è quella
     * dell'anteprima vista: se nel frattempo le offerte sono cambiate il server risponde 409 e non manda nulla.
     * @param {string} idInvio @param {string} firma
     */
    avvisaClienti: (idInvio, firma) => chiama("POST", "/t/avvisa-clienti", { idInvio, firma }),
    // ---- sezione Negozio (titolare; il supervisore solo dentro Galatina, altrimenti il server risponde 403)
    /** Banco in foto con tutti i cartellini (ognuno con `inVendita`), storie valide e `richiesteNuove`. */
    negozio: () => chiama("GET", "/t/negozio"),
    /**
     * Foto del banco nella posizione 1-4 (sostituisce quella che c'era, con i suoi cartellini). Si chiama solo dopo la
     * spunta «In questa foto non ci sono persone riconoscibili»: per questo `senzaPersone` è sempre vero.
     * @param {{ posizione: number; jpeg: string; larghezza: number; altezza: number }} f jpeg in base64
     */
    pubblicaFotoBanco: (f) =>
      chiama("POST", "/t/negozio/foto", {
        posizione: f.posizione, jpeg: f.jpeg, larghezza: f.larghezza, altezza: f.altezza, senzaPersone: true,
      }, true, ATTESA_FOTO_MS),
    /** @param {string} id della foto */
    togliFotoBanco: (id) => chiama("DELETE", "/t/negozio/foto", { id }),
    /**
     * Sostituisce l'insieme intero dei cartellini della foto: si mandano tutti, anche quelli non in vendita, tranne quelli
     * di prodotti che il negozio non ha più (`noti`, vedi cartelliniDaSalvare).
     * @param {string} fotoId @param {{ prodottoId: string; x: number; y: number; inVendita?: boolean }[]} cartellini
     * @param {Set<string> | null} [noti]
     */
    salvaCartellini: (fotoId, cartellini, noti = null) =>
      chiama("POST", "/t/negozio/cartellini", { fotoId, cartellini: cartelliniDaSalvare(cartellini, noti) }),
    /**
     * Storia di 24 ore; come per il banco, solo dopo la spunta.
     * @param {{ categoria: "raffaele" | "laboratorio"; testo: string; jpeg: string; larghezza: number; altezza: number }} s
     */
    nuovaStoria: (s) =>
      chiama("POST", "/t/storia", {
        categoria: s.categoria, testo: s.testo, jpeg: s.jpeg, larghezza: s.larghezza, altezza: s.altezza, senzaPersone: true,
      }, true, ATTESA_FOTO_MS),
    /** @param {string} id della storia */
    togliStoria: (id) => chiama("DELETE", "/t/storia", { id }),
    /** «Cosa vorresti trovare» dei clienti: nome, testo, giorno, letta. */
    richieste: () => chiama("GET", "/t/richieste"),
    /** @param {number[]} ids */
    richiesteLette: (ids) => chiama("POST", "/t/richieste/lette", { ids }),
    // ---- tessera (titolare; il supervisore solo dentro Galatina, altrimenti il server risponde 403)
    /** Scontrini in verifica, dal più vecchio, col cliente e il link alla foto (vale 5 minuti). */
    scontriniDaControllare: () => chiama("GET", "/t/scontrini"),
    /**
     * «Approva» (con i dati corretti dal titolare, quelli non detti restano i letti) o «Rifiuta» (con il motivo).
     * @param {string} id @param {"approva" | "rifiuta"} decisione
     * @param {{ data?: string; numero?: string; totaleCent?: number; motivo?: string }} [campi]
     */
    decidiScontrino: (id, decisione, campi) => chiama("POST", "/t/scontrino", { id, decisione, ...(campi ?? {}) }),
    /** @param {string} codice già normalizzato (normalizzaCodiceBuono) */
    cercaBuono: (codice) => chiama("GET", "/t/buono?" + new URLSearchParams({ codice })),
    /** «Segna usato»: il server lo scrive solo se il buono è ancora attivo e libero (due tocchi = uno). @param {string} codice */
    usaBuono: (codice) => chiama("POST", "/t/buono/usa", { codice }),
    /** La tessera del cliente come la vede l'app, con 100 movimenti e i suoi scontrini. @param {string} id del cliente */
    tesseraCliente: (id) => chiama("GET", "/t/cliente/tessera?" + new URLSearchParams({ id })),
    /**
     * Timbri in più o in meno (−50..50, mai 0) con il motivo; `chiave` è del tocco: ripetuta non scrive due volte.
     * @param {string} id @param {number} quanti @param {string} motivo @param {string} chiave
     */
    correggiTimbri: (id, quanti, motivo, chiave) => chiama("POST", "/t/cliente/timbri", { id, quanti, motivo, chiave }),
    /** @param {string} id del cliente @param {string} buonoId */
    annullaBuono: (id, buonoId) => chiama("POST", "/t/cliente/buono/annulla", { id, buonoId }),
    /** @param {string} id del cliente @param {number} giorno @param {number} mese */
    compleanno: (id, giorno, mese) => chiama("POST", "/t/cliente/compleanno", { id, giorno, mese }),
    // ---- «Vendere» (titolare; il supervisore solo dentro Galatina, altrimenti il server risponde 403)
    /** Codici sconto del negozio, ognuno con `scadeIl` (ultimo giorno valido, AAAA-MM-GG). */
    codici: () => chiama("GET", "/t/codici"),
    /**
     * Codice nuovo: `scade` è il giorno scelto (AAAA-MM-GG), l'ultimo in cui vale; lo stesso codice già nel negozio: 409.
     * @param {{ codice: string; valoreCent: number; minimoCent: number; scade: string; usiMax: number }} corpo da corpoCodice
     */
    creaCodice: (corpo) => chiama("POST", "/t/codici", corpo),
    /** Interruttore del codice. @param {string} id @param {boolean} attivo */
    statoCodice: (id, attivo) => chiama("POST", "/t/codice/stato", { id, attivo }),
    /** Kit, formati convenienza e cassette del negozio, con `fotoUrl`. */
    kit: () => chiama("GET", "/t/kit"),
    /**
     * Crea (senza `id`) o cambia un kit, formato convenienza o cassetta; `tipo` sempre. La foto (JPEG in base64) ha più tempo.
     * @param {{ id?: string; tipo: "kit" | "convenienza" | "cassetta"; nome?: string; descrizione?: string; prezzoCent?: number; attivo?: boolean; foto?: string }} campi
     */
    salvaKit: (campi) => chiama("POST", "/t/kit", campi, true, campi.foto === undefined ? ATTESA_MS : ATTESA_FOTO_MS),
    /** Regali inviati e non ancora pagati, per data, con `pagaEntro`. */
    regali: () => chiama("GET", "/t/regali"),
    /** «Pagato: sblocca»: incassato col metodo scelto; due tocchi = uno. @param {string} id @param {"contanti" | "pos"} metodo */
    regaloPagato: (id, metodo) => chiama("POST", "/t/regalo/pagato", { id, metodo }),
    /** Preventivi da rispondere (`richiesto`, `modifica`) e già risposti, col costo di consegna del comune. */
    preventivi: () => chiama("GET", "/t/preventivi"),
    /** Risposta con descrizione e prezzo (consegna esclusa). @param {string} id @param {string} risposta @param {number} prezzoCent */
    rispondiPreventivo: (id, risposta, prezzoCent) => chiama("POST", "/t/preventivo", { id, risposta, prezzoCent }),
    /** Ordini prenotati per i giorni dopo oggi (regalo pagato, preventivo, spesa fissa), per data e fascia. */
    prenotati: () => chiama("GET", "/t/prenotati"),
    // ---- scheda cliente (blocco 5, solo dove si può usare «Vendere»)
    /** Scheda completa: statistiche, livello, preferiti, spesa fissa, nota del banco, ultimi ordini. @param {string} id */
    schedaCliente: (id) => chiama("GET", "/t/cliente/scheda?" + new URLSearchParams({ id })),
    /** Nota del banco sul cliente (0-500 caratteri; vuota la toglie). @param {string} id @param {string} nota */
    notaCliente: (id, nota) => chiama("POST", "/t/cliente/nota", { id, nota }),
    /** «Non ordinano da un po'»: al più 30 clienti abituali, dal più lontano. */
    spariti: () => chiama("GET", "/t/clienti/spariti"),
    /** «Segna contattato» (blocco 6): il titolare ha scritto al cliente; il server segna oggi, nessun messaggio parte. @param {string} id */
    segnaContattato: (id) => chiama("POST", "/t/cliente/contattato", { id }),
    /** «Numeri»: il tratto attuale e quello prima, solo ordini dell'app. @param {"settimana" | "mese"} periodo */
    numeri: (periodo) => chiama("GET", "/t/numeri?" + new URLSearchParams({ periodo })),
    // ---- magazzino come suggerimento, eccedenze e «In prima fila oggi» (blocco 6)
    /** Conta chiusa del magazzino e proposte per i prodotti collegati (solo Galatina; altrove `spento`). */
    magazzino: () => chiama("GET", "/t/magazzino"),
    /** Prodotti del magazzino (solo nome e reparto) e prodotti dell'app con il suggerito, per i collegamenti. */
    magazzinoProdotti: () => chiama("GET", "/t/magazzino/prodotti"),
    /** Collega un prodotto dell'app a uno del magazzino; `null` toglie il collegamento. @param {string} prodottoId @param {number | null} magProdottoId */
    collegaMagazzino: (prodottoId, magProdottoId) => chiama("POST", "/t/magazzino/legame", { prodottoId, magProdottoId }),
    /** «Da smaltire»: al più 3 proposte, mai un'offerta già fatta. */
    eccedenze: () => chiama("GET", "/t/eccedenze"),
    /** «In prima fila oggi» acceso o spento (al più 6). @param {string} prodottoId @param {boolean} acceso */
    primaFila: (prodottoId, acceso) => chiama("POST", "/t/prima-fila", { prodottoId, acceso }),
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
    // ---- notifiche dei nuovi ordini (dipendente, titolare e supervisore su Galatina)
    /** Chiave pubblica VAPID (base64url); 503 se le notifiche non sono ancora attive. */
    chiaveNotifiche: () => chiama("GET", "/p/notifiche/chiave"),
    /**
     * Iscrive questo telefono: dell'iscrizione partono solo indirizzo e chiavi.
     * @param {{ toJSON?: () => any; endpoint?: string; expirationTime?: number | null; keys?: { p256dh?: string; auth?: string } }} sub
     * PushSubscription o la sua forma JSON
     */
    iscriviNotifiche: (sub) => {
      const j = typeof sub?.toJSON === "function" ? sub.toJSON() : sub;
      return chiama("POST", "/p/notifiche/iscrivi", { endpoint: j?.endpoint, keys: { p256dh: j?.keys?.p256dh, auth: j?.keys?.auth } });
    },
    /** @param {string} endpoint */
    disiscriviNotifiche: (endpoint) => chiama("POST", "/p/notifiche/disiscrivi", { endpoint }),
  };
}

// ---- notifiche: calcoli puri (il riquadro «Notifiche» è in prepara.js)

/** Il negozio di Raffaele: il supervisore riceve le notifiche solo di questo (come NEGOZIO_PRINCIPALE di comuni.ts). */
export const NEGOZIO_PRINCIPALE = "galatina";

/**
 * Il supervisore dentro un negozio che non è Galatina: lì notifiche e «Avvisa i clienti» sono del solo titolare.
 * @param {string} ruolo @param {string | null} negozioId
 */
export const altroNegozio = (ruolo, negozioId) => ruolo === "supervisore" && negozioId !== NEGOZIO_PRINCIPALE;

/**
 * Cosa mostra il riquadro «Notifiche». Il supervisore dentro un negozio che non è Galatina (`altroNegozio`) non riceve
 * mai quegli ordini: niente bottone né «Attive», qualunque cosa dica il telefono. Su iPhone e iPad le notifiche arrivano solo al banco aperto dall'icona della
 * schermata Home (in Safari non ci sono nemmeno): perciò questa regola viene subito dopo.
 * @param {{ supportate: boolean; iPhone: boolean; installata: boolean; permesso: "default" | "granted" | "denied"; iscritto: boolean;
 *   altroNegozio?: boolean }} a
 * @returns {"attiva" | "da-attivare" | "aggiungi-alla-home" | "negate" | "non-supportate" | "solo-titolare"}
 */
export function statoNotifiche(a) {
  if (a.altroNegozio) return "solo-titolare";
  if (a.iPhone && !a.installata) return "aggiungi-alla-home";
  if (!a.supportate) return "non-supportate";
  if (a.permesso === "denied") return "negate";
  if (a.permesso === "granted" && a.iscritto) return "attiva";
  return "da-attivare";
}

/**
 * iPhone o iPad: dal nome del browser, o un «Mac» con lo schermo a tocco (l'iPad si presenta così).
 * @param {string} ua navigator.userAgent @param {number} tocchi navigator.maxTouchPoints
 */
export function dispositivoApple(ua, tocchi) {
  const u = String(ua ?? "");
  if (/iPhone|iPad|iPod/.test(u)) return true;
  return /Macintosh/.test(u) && Number(tocchi) > 1;
}

/**
 * Esito della risposta a `iscriviNotifiche`. «altro-negozio» (409): il telefono riceve già le notifiche di un altro
 * negozio e il server non l'ha spostato; l'iscrizione del telefono è quella dell'altro negozio e non va tolta.
 * @param {{ ok: boolean; stato?: number; errore?: string; dati?: unknown }} r
 * @returns {"fatta" | "altro-negozio" | "rifiutata"}
 */
export function esitoIscrizione(r) {
  if (r.ok) return "fatta";
  return r.stato === 409 ? "altro-negozio" : "rifiutata";
}

/** La chiave del server (base64url, con o senza `=`) in byte, come la vuole pushManager.subscribe. @param {string} b64url */
export function chiaveInByte(b64url) {
  const b64 = String(b64url ?? "").replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const byte = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) byte[i] = bin.charCodeAt(i);
  return byte;
}

/**
 * L'ordine da aprire, da `?ordine=` (il link della notifica). Plausibile: lettere, cifre e trattini, al massimo 80
 * caratteri (gli id veri sono uuid di app_ordini, quelli del server finto `ordine-<n>`). Altrimenti null.
 * @param {string} search location.search
 * @returns {string | null}
 */
export function ordineDaIndirizzo(search) {
  const v = new URLSearchParams(String(search ?? "")).get("ordine");
  return v && /^[A-Za-z0-9-]{1,80}$/.test(v) ? v : null;
}

/**
 * Messaggio di sw.js «apri-ordine» (notifica toccata con il banco già aperto): l'indirizzo dell'ordine se è della stessa
 * origine, dentro la cartella del banco e con un `?ordine=` plausibile; altrimenti null (la pagina resta dov'è).
 * @param {unknown} dati e.data del messaggio
 * @param {string} qui location.href della pagina
 * @returns {string | null}
 */
export function indirizzoOrdineDaMessaggio(dati, qui) {
  if (!dati || typeof dati !== "object" || dati.tipo !== "apri-ordine" || typeof dati.url !== "string") return null;
  try {
    const u = new URL(dati.url, qui);
    const base = new URL("./", qui);
    if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return null;
    return ordineDaIndirizzo(u.search) ? u.href : null;
  } catch {
    return null;
  }
}

/**
 * Pagina da mostrare quando il banco parte senza codice. Nessun `#k=` nell'indirizzo e nessun codice salvato: è il primo
 * avvio su questo telefono (per esempio dall'icona della schermata Home dell'iPhone, che non vede il deposito di Safari),
 * e si chiede di incollare il link. Un `#k=` vuoto o rotto nell'indirizzo: il link è sbagliato.
 * @param {string} hash l'indirizzo dopo il # all'apertura (prima di toglierlo)
 * @returns {"primo-avvio" | "link-non-valido"}
 */
export function paginaSenzaCodice(hash) {
  return /[#&]k=/.test(String(hash ?? "")) ? "link-non-valido" : "primo-avvio";
}

/**
 * Il link del banco incollato a mano (banco aperto dalla schermata Home senza `#k=`): ne ricava il codice con
 * risolviCodice e lo salva. Senza `#k=` nel testo: null, e il codice già salvato non passa per buono.
 * @param {string} testo
 * @param {{ leggi(): string | null; salva(k: string): void; cancella(): void }} dep
 * @returns {string | null}
 */
export function codiceDaLink(testo, dep) {
  const t = String(testo ?? "").trim();
  const i = t.indexOf("#");
  if (i < 0) return null;
  const hash = t.slice(i);
  if (!/[#&]k=/.test(hash)) return null;
  return risolviCodice(hash, dep);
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
 * Se il supervisore arriva da una notifica (`daNotifica`), Galatina: le sue notifiche sono solo di lì, e con Galatone
 * salvato l'ordine non si troverebbe.
 * @param {{ ruolo: string; negozio: { id: string } | null; negozi: { id: string }[] }} chi
 * @param {string | null} salvato
 * @param {boolean} [daNotifica]
 * @returns {string | null}
 */
export function negozioIniziale(chi, salvato, daNotifica = false) {
  if (chi.ruolo !== "supervisore") return chi.negozio?.id ?? null;
  if (daNotifica && (chi.negozi ?? []).some((n) => n.id === NEGOZIO_PRINCIPALE)) return NEGOZIO_PRINCIPALE;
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

/**
 * Giorno e ora di Roma di un istante: data AAAA-MM-GG, giorno, mese, anno, giorno della settimana (0 = domenica) e "HH:MM".
 * @param {Date | string} t
 */
function partiRoma(t) {
  const parti = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date(t)).map((p) => [p.type, p.value]),
  );
  const g = Number(parti.day), m = Number(parti.month), a = Number(parti.year);
  return {
    data: `${a}-${String(m).padStart(2, "0")}-${String(g).padStart(2, "0")}`,
    g, m, sett: new Date(Date.UTC(a, m - 1, g)).getUTCDay(), ora: `${parti.hour}:${parti.minute}`,
  };
}

/** Data e ora di Roma di un istante: "giovedì 3 dicembre alle 10:32". @param {string} iso */
function quandoRoma(iso) {
  const r = partiRoma(iso);
  return `${GIORNI_SETT[r.sett]} ${r.g} ${MESI_ANNO[r.m - 1]} alle ${r.ora}`;
}

// ---- offerte e antispreco: calcoli puri, ora di Roma (le regole vere le applica il server)

const CHIUSURA_ORDINI = "20:30"; // come CHIUSURA_ORDINI di logica.ts
const GIORNI_OFFERTA = 6; // oltre oggi, come il server

/**
 * Etichetta di un'offerta nella riga del prodotto: «Offerta 1,49 € fino a sabato 12»; l'antispreco «Antispreco 0,99 € dalle
 * 17:00» finché non parte, poi «Antispreco 0,99 € fino alle 20:30».
 * @param {{ prezzoCent: number; tipo: string; dal: string; al: string }} o @param {Date} adesso
 */
export function etichettaOfferta(o, adesso) {
  const prezzo = formatoPrezzo(o.prezzoCent);
  if (o.tipo === "antispreco") {
    return Date.parse(o.dal) > adesso.getTime()
      ? `Antispreco ${prezzo} dalle ${partiRoma(o.dal).ora}`
      : `Antispreco ${prezzo} fino alle ${partiRoma(o.al).ora}`;
  }
  const fine = partiRoma(o.al);
  return `Offerta ${prezzo} fino a ${GIORNI_SETT[fine.sett]} ${fine.g}`;
}

/**
 * Avviso dopo «Togli offerta»: il server dice se l'offerta c'era ancora (`fatto`); se era già finita o tolta altrove
 * non si dice «tolta».
 * @param {string} nome @param {{ fatto?: boolean } | null | undefined} dati risposta di POST /t/offerta con `chiudi`
 */
export function offertaToltaTesto(nome, dati) {
  return dati?.fatto === true ? `${nome}: offerta tolta, torna il prezzo di listino.` : `${nome}: l'offerta era già chiusa.`;
}

/**
 * Giorni fra cui scegliere la fine di un'offerta: oggi (solo prima delle 20:30, quando chiudono le ordinazioni) e i sei
 * giorni dopo, domenica compresa. `valore` AAAA-MM-GG di Roma, `testo` «oggi», «domani», «lunedì 7».
 * @param {Date} adesso
 * @returns {{ valore: string; testo: string }[]}
 */
export function giorniOfferta(adesso) {
  const r = partiRoma(adesso);
  const giorni = [];
  for (let i = r.ora < CHIUSURA_ORDINI ? 0 : 1; i <= GIORNI_OFFERTA; i++) {
    const valore = spostaGiorni(r.data, i);
    const [a, m, g] = valore.split("-").map(Number);
    const testo = i === 0 ? "oggi" : i === 1 ? "domani" : `${GIORNI_SETT[new Date(Date.UTC(a, m - 1, g)).getUTCDay()]} ${g}`;
    giorni.push({ valore, testo });
  }
  return giorni;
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
 * importo; poi consegna addebitata, buono della tessera tolto (`scontoCent`, null senza), totale finale e incasso.
 * Importi delle righe più consegna meno buono = totale finale.
 * @param {{ righe: { nome: string; unita: string; prezzoCent: number; qtaMilli: number; pezzi?: number | null; esito: string;
 *   qtaRealeMilli: number | null; sostitutoNome: string | null; sostitutoPrezzoCent: number | null; aggiunta?: boolean }[];
 *   costoConsegnaCent: number; scontoBuonoCent?: number; totaleFinaleCent: number | null; stato: string; modalita: string;
 *   incassatoAlle: string | null; incassoMetodo: string | null }} o
 */
export function dettaglioOrdine(o) {
  const righe = o.righe.map((r) => ({
    nome: r.nome,
    chiesto: quantitaRigaTesto(r.qtaMilli, r.unita, r.pezzi),
    reale: r.qtaRealeMilli === null || r.qtaRealeMilli === undefined ? null : quantitaTesto(r.qtaRealeMilli, r.unita),
    esito: r.esito === "sostituita" ? `Sostituita con ${r.sostitutoNome ?? "un altro prodotto"}` : ESITO_TESTO[r.esito] ?? r.esito,
    importoCent: importoRigaCent(r),
    // riga aggiunta dal cliente a un ordine già inviato (blocco 5)
    aggiunta: r.aggiunta === true,
  }));
  const finale = typeof o.totaleFinaleCent === "number" ? o.totaleFinaleCent : null;
  // come totaleFinaleCent: la consegna si addebita solo se almeno una riga è stata preparata (totale > 0)
  const consegnaCent = finale === null ? null : finale > 0 && o.modalita === "consegna" ? o.costoConsegnaCent : 0;
  return { righe, consegnaCent, scontoCent: scontoTolto(o), totaleFinaleCent: finale, incasso: incassoTesto(o) };
}

/**
 * Lo sconto del buono della tessera in un ordine del titolare. Prima della pesata quello deciso all'ordine
 * (`scontoBuonoCent`); dopo, quello davvero tolto: righe + consegna − totale finale, come `totaleFinaleCent` di logica.ts
 * (mai oltre la merce pesata, 0 con tutte le righe mancanti). Null se non c'è (o nella vista del dipendente, senza importi).
 * @param {{ righe: any[]; scontoBuonoCent?: number; costoConsegnaCent?: number; totaleFinaleCent?: number | null; modalita?: string }} o
 * @returns {number | null}
 */
function scontoTolto(o) {
  const sconto = o.scontoBuonoCent;
  if (typeof sconto !== "number" || !(sconto > 0)) return null;
  const finale = o.totaleFinaleCent;
  if (typeof finale !== "number") return sconto;
  const merce = o.righe.reduce((t, r) => t + (importoRigaCent(r) ?? 0), 0);
  const preparata = o.righe.some((r) => r.esito === "pronta" || r.esito === "sostituita");
  const consegna = preparata && o.modalita === "consegna" ? o.costoConsegnaCent ?? 0 : 0;
  const tolto = preparata ? merce + consegna - finale : 0;
  return tolto > 0 ? tolto : null;
}

/**
 * Le righe della tessera di un ordine al banco: l'omaggio da preparare (testo del server, «Omaggio: vassoio di frutta»: lo
 * vedono titolare e chi prepara) e, solo per il titolare, il buono che spiega il totale («Buono della tessera − 5,00 €»).
 * @param {{ omaggio?: string; righe: any[]; scontoBuonoCent?: number; costoConsegnaCent?: number; totaleFinaleCent?: number | null; modalita?: string }} o
 * @returns {{ omaggio: string | null; buono: string | null }}
 */
export function righeTessera(o) {
  const sconto = scontoTolto(o);
  return {
    omaggio: typeof o.omaggio === "string" && o.omaggio !== "" ? o.omaggio : null,
    buono: sconto === null ? null : `Buono della tessera − ${formatoPrezzo(sconto)}`,
  };
}

/**
 * L'etichetta «numero da verificare» di un ordine (`numeroDaVerificare`) o di un cliente (`daVerificare`): il profilo è
 * provvisorio, il numero è quello scritto dal cliente e nessuno l'ha ancora controllato. Altrimenti, o con risposte
 * vecchie senza il campo, null.
 * @param {{ numeroDaVerificare?: boolean; daVerificare?: boolean } | null | undefined} x
 */
export function numeroDaVerificareTesto(x) {
  return x && (x.numeroDaVerificare === true || x.daVerificare === true) ? "numero da verificare" : null;
}

/**
 * Etichetta degli ordini, dei clienti, dei regali e dei preventivi di prova della revisione Apple (blocco 7): stesso testo
 * degli avvisi del server (`PROVA_APPLE` di _shared/testi.ts). Null per tutto il resto.
 */
export const PROVA_APPLE = "PROVA APPLE: non preparare";
export function provaAppleTesto(x) {
  return x && x.prova === true ? PROVA_APPLE : null;
}

/** Il codice per cambio telefono si dà solo dal profilo vero: su un provvisorio il server risponde 409, quindi il pulsante non c'è. */
export function puoDareCodice(c) {
  return !(c && c.daVerificare === true);
}

/** «Numero verificato» si offre su un ordine con l'etichetta (`numeroDaVerificare`) o su un cliente provvisorio (`daVerificare`). */
export function puoVerificare(x) {
  return !!x && (x.numeroDaVerificare === true || x.daVerificare === true);
}

/** Un cellulare italiano «+393331234567» diventa «+39 333 123 4567»; ogni altro numero resta com'è. @param {string} t */
export function telefonoLeggibile(t) {
  const m = /^\+39(\d{3})(\d{3})(\d{4})$/.exec(t);
  return m ? `+39 ${m[1]} ${m[2]} ${m[3]}` : t;
}

/**
 * Il riquadro di conferma di «Numero verificato», dall'anteprima del server `{ vero: { nome } | null, telefono }` e dal nome
 * che il cliente ha scritto nel profilo provvisorio: prima chi ha scritto quale numero, poi la domanda e dove passa il profilo.
 * @param {string} [nomeCliente] nome del profilo provvisorio
 * @returns {{ testo: string; si: string; no: string }}
 */
export function testoConfermaVerifica(anteprima, nomeCliente) {
  const nome = (nomeCliente ?? "").trim();
  const tel = telefonoLeggibile(anteprima?.telefono ?? "");
  const chi = `${nome ? `${nome} ha` : "Il cliente ha"} indicato il numero ${tel}.`;
  const domanda = `${chi} Ha sentito il cliente a questo numero o lo ha riconosciuto?`;
  if (anteprima?.vero?.nome) {
    return { testo: `${domanda} Ordini e telefono passano al profilo di ${anteprima.vero.nome}.`, si: "Sì, unisci", no: "Annulla" };
  }
  return { testo: `${domanda} Il profilo diventa quello di questo numero.`, si: "Sì, conferma", no: "Annulla" };
}

/** L'esito mostrato dopo la verifica: `unito` nomina il profilo vero, `promosso` no. @param {{ esito?: string; nome?: string; ordini?: number } | null} r */
export function testoEsitoVerifica(r) {
  return r?.esito === "unito" && r.nome ? `Numero verificato: ordini passati al profilo di ${r.nome}.` : "Numero verificato.";
}

// ---- «Avvisa i clienti»: testi puri

/** @param {number} n */
const clientiTesto = (n) => `${n} ${n === 1 ? "cliente" : "clienti"}`;

/**
 * Chi riceverà la notifica, dall'anteprima `{ destinatari, oltreTetto }`; se qualcuno ha già due promozioni da lunedì lo dice.
 * @param {{ destinatari?: number; oltreTetto?: number } | null | undefined} a
 */
export function testoDestinatari(a) {
  const n = a?.destinatari ?? 0;
  const m = a?.oltreTetto ?? 0;
  const chi = n === 0 ? "Nessun cliente la riceverà." : n === 1 ? "La riceverà 1 cliente." : `La riceveranno ${n} clienti.`;
  return m > 0 ? `${chi} ${m} ${m === 1 ? "ha" : "hanno"} già ricevuto due avvisi questa settimana.` : chi;
}

/** Il riquadro di conferma prima dell'invio. @param {number} n destinatari */
export function testoConfermaAvviso(n) {
  return { testo: `Mandare la notifica a ${clientiTesto(n)}? Non si può annullare.`, si: "Sì, manda", no: "Annulla" };
}

/** Il tasto è acceso solo se c'è una notifica da mandare e almeno un cliente che la riceve. @param {any} a */
export function puoAvvisare(a) {
  return !!a && !!a.notifica && (a.destinatari ?? 0) > 0;
}

/** L'esito dell'invio: `nuovo: false` è una ripetizione dello stesso invio, mai «0 clienti». @param {{ nuovo?: boolean; clienti?: number; telefoni?: number } | null} r */
export function testoEsitoAvviso(r) {
  return r?.nuovo === false ? "Questa notifica era già partita." : `Notifica mandata a ${clientiTesto(r?.clienti ?? 0)}.`;
}

// ---- sezione Negozio: calcoli puri (il disegno è in banco.js)

export const LATO_BANCO = 1600; // lato lungo delle foto del banco
export const LATO_STORIA = 1080; // lato lungo delle storie
export const QUALITA_FOTO = 0.82;
export const MAX_BYTE_FOTO = 1048576; // come il server e l'archivio app-negozio
export const MAX_CARTELLINI = 40; // come rotte_banco.ts
export const MAX_TESTO_STORIA = 140; // come rotte_banco.ts
export const MAX_STORIE = 10; // come rotte_banco.ts
export const POSIZIONI_BANCO = 4; // come rotte_banco.ts
export const ANTE_PER_FOTO = 8; // come comuni.ts: l'anta n della foto p sta nella posizione 10*p + n

/**
 * Il server manda le ante dentro la loro foto intera (`ante`); qui diventano foto come le altre, con la loro posizione,
 * così cartellini, sostituzione e cancellazione funzionano uguali. Ordine: ogni foto intera seguita dalle sue ante.
 * @param {any[] | undefined} banco
 */
export function appiattisciBanco(banco) {
  const fuori = [];
  for (const f of [...(Array.isArray(banco) ? banco : [])].sort((a, b) => a.posizione - b.posizione)) {
    const { ante, ...intera } = f;
    fuori.push(intera);
    for (const a of [...(Array.isArray(ante) ? ante : [])].sort((x, y) => x.posizione - y.posizione)) {
      const { numero: _n, ...anta } = a;
      fuori.push(anta);
    }
  }
  return fuori;
}

/** Vero se la posizione è di un'anta (11-18, 21-28, ... 41-48). @param {number} p */
export const eAnta = (p) => Number.isInteger(p) && p >= 11 && p <= 48 && p % 10 >= 1 && p % 10 <= ANTE_PER_FOTO;

/** Nome della foto per il titolare: «Foto 1» o «Foto 1 · anta 2». @param {number} p */
export const nomeFoto = (p) => (eAnta(p) ? `Foto ${Math.floor(p / 10)} · anta ${p % 10}` : `Foto ${p}`);

/**
 * Posizione della prossima anta libera della foto intera `p`, o null se le 8 sono piene.
 * @param {{ posizione: number }[]} foto elenco appiattito
 * @param {number} p
 */
export function prossimaAnta(foto, p) {
  for (let n = 1; n <= ANTE_PER_FOTO; n++) if (!foto.some((f) => f.posizione === p * 10 + n)) return p * 10 + n;
  return null;
}
/** Tutte le ante ancora libere della foto intera `p`, in ordine (per caricarne più d'una insieme). */
export function anteLibere(foto, p) {
  const libere = [];
  for (let n = 1; n <= ANTE_PER_FOTO; n++) if (!foto.some((f) => f.posizione === p * 10 + n)) libere.push(p * 10 + n);
  return libere;
}
const LATO_MIN = 200; // lati ammessi dal server: da 200 a 4000 pixel
const LATO_MAX = 4000;
const LATO_ULTIMO = 600; // sotto, una foto del banco non si legge più: meglio dirlo che mandarla
const MAX_PROVENIENZA = 60;
const MAX_RICHIESTE_LETTE = 200;
const DURATA_STORIA_MS = 24 * 60 * 60_000;

/**
 * Misure della foto rimpicciolita: lato lungo al massimo `lato`, stessa proporzione, pixel interi; una foto già piccola
 * resta com'è (mai ingrandire).
 * @param {number} larghezza @param {number} altezza @param {number} lato
 * @returns {{ larghezza: number; altezza: number }}
 */
export function ridimensiona(larghezza, altezza, lato) {
  const lungo = Math.max(larghezza, altezza);
  if (lungo <= lato) return { larghezza: Math.round(larghezza), altezza: Math.round(altezza) };
  const k = lato / lungo;
  return { larghezza: Math.round(larghezza * k), altezza: Math.round(altezza * k) };
}

/** Lati fra 200 e 4000 pixel, come vuole il server. @param {{ larghezza: number; altezza: number }} m */
export function fotoAccettabile(m) {
  return Math.min(m.larghezza, m.altezza) >= LATO_MIN && Math.max(m.larghezza, m.altezza) <= LATO_MAX;
}

/**
 * Il tentativo successivo quando il JPEG supera 1 MB: prima la qualità scende di 0,1 fino a 0,62, poi il lato perde un
 * quinto e la qualità riparte da 0,72. Sotto i 600 pixel null: la foto non si può alleggerire oltre.
 * @param {{ lato: number; qualita: number }} t
 * @returns {{ lato: number; qualita: number } | null}
 */
export function prossimaCompressione(t) {
  if (t.qualita > 0.65) return { lato: t.lato, qualita: Math.round((t.qualita - 0.1) * 100) / 100 };
  const lato = Math.round(t.lato * 0.8);
  return lato < LATO_ULTIMO ? null : { lato, qualita: 0.72 };
}

/** Byte in base64 standard (con `=`), a pezzi: un file da 1 MB non passa intero per String.fromCharCode. @param {Uint8Array} byte */
export function base64DaByte(byte) {
  let bin = "";
  const PEZZO = 0x8000;
  for (let i = 0; i < byte.length; i += PEZZO) {
    bin += String.fromCharCode.apply(null, /** @type {any} */ (byte.subarray(i, i + PEZZO)));
  }
  return btoa(bin);
}

/**
 * Toglie dall'intestazione del JPEG i segmenti APP1 Exif. Il canvas di Safari (ImageIO) ne scrive sempre uno piccolo
 * (spazio colore e dimensioni, niente posizione) e il server rifiuta ogni EXIF: senza questa pulizia ogni foto fatta
 * dall'iPhone tornava «Foto non valida.» (15/12/2026). Il resto del file resta identico; si ferma ai dati (SOS).
 * @param {Uint8Array} b
 * @returns {Uint8Array}
 */
export function senzaExif(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return b;
  /** @type {[number, number][]} */
  const via = [];
  let i = 2;
  while (i + 3 < b.length && b[i] === 0xff) {
    const m = b[i + 1];
    if (m === 0xda || m === 0xd9) break;
    if (m === 0xff) { i += 1; continue; }
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const fine = i + 2 + ((b[i + 2] << 8) | b[i + 3]);
    if (m === 0xe1 && b[i + 4] === 0x45 && b[i + 5] === 0x78 && b[i + 6] === 0x69 && b[i + 7] === 0x66) via.push([i, fine]);
    i = fine;
  }
  if (via.length === 0) return b;
  const pezzi = [];
  let da = 0;
  for (const [a, z] of via) { pezzi.push(b.subarray(da, a)); da = z; }
  pezzi.push(b.subarray(da));
  const out = new Uint8Array(pezzi.reduce((s, p) => s + p.length, 0));
  let k = 0;
  for (const p of pezzi) { out.set(p, k); k += p.length; }
  return out;
}

/** @param {number} v */
const centesimi =(v) => Math.round(Math.min(100, Math.max(0, v)) * 100) / 100;

/**
 * Punto toccato sulla foto, in percentuale della foto con due decimali, limitato a 0..100.
 * @param {{ x: number; y: number }} tocco coordinate dello schermo (clientX, clientY)
 * @param {{ left: number; top: number; width: number; height: number }} riquadro getBoundingClientRect della foto
 * @returns {{ x: number; y: number }}
 */
export function posizioneCartellino(tocco, riquadro) {
  if (!(riquadro.width > 0) || !(riquadro.height > 0)) return { x: 50, y: 50 };
  return {
    x: centesimi(((tocco.x - riquadro.left) / riquadro.width) * 100),
    y: centesimi(((tocco.y - riquadro.top) / riquadro.height) * 100),
  };
}

/**
 * Classi che tengono dentro la foto un cartellino vicino al bordo: la stessa regola dell'app del cliente
 * (web/negozio.js, provata punto per punto): centrato sul punto, ancorato al bordo per x < 12, x > 88, y < 8, y > 92.
 * @param {{ x: number; y: number }} c
 */
export function bordiCartellino(c) {
  return `${c.x < 12 ? " a-sx" : c.x > 88 ? " a-dx" : ""}${c.y < 8 ? " in-alto" : c.y > 92 ? " in-basso" : ""}`;
}

/**
 * Quando scade una storia, ora di Roma: «scade alle 18:40», «scade domani alle 9:15»; già passata: «scaduta».
 * @param {string} scade ISO @param {Date} adesso
 */
export function testoScadenza(scade, adesso) {
  const t = new Date(scade);
  if (t.getTime() <= adesso.getTime()) return "scaduta";
  const s = partiRoma(t);
  const ora = `${Number(s.ora.slice(0, 2))}:${s.ora.slice(3)}`;
  const oggi = partiRoma(adesso).data;
  if (s.data === oggi) return `scade alle ${ora}`;
  if (s.data === spostaGiorni(oggi, 1)) return `scade domani alle ${ora}`;
  return `scade ${GIORNI_SETT[s.sett]} ${s.g} alle ${ora}`;
}

/** La scadenza di una storia: quella del server se la manda, altrimenti 24 ore dopo la creazione. @param {{ creata: string; scade?: string }} s */
export function scadenzaStoria(s) {
  return typeof s.scade === "string" && s.scade ? s.scade : new Date(Date.parse(s.creata) + DURATA_STORIA_MS).toISOString();
}

/** «Pubblica» acceso solo con la foto pronta, la spunta data e nessun invio in corso. @param {{ foto: boolean; spunta: boolean; inCorso: boolean }} a */
export function puoPubblicare(a) {
  return !!a.foto && a.spunta === true && !a.inCorso;
}

/**
 * Una chiamata alla volta: finché la prima non è tornata, gli altri tocchi ricevono la stessa risposta senza partire.
 * @template T @param {() => Promise<T>} fn
 * @returns {() => Promise<T>}
 */
export function unaAllaVolta(fn) {
  /** @type {Promise<T> | null} */
  let inCorso = null;
  return () => {
    if (inCorso) return inCorso;
    inCorso = fn().finally(() => {
      inCorso = null;
    });
    return inCorso;
  };
}

/**
 * I cartellini come li vuole il server: prodotto e punto (mai `inVendita`), ogni prodotto una volta, al massimo 40.
 * Con l'elenco dei prodotti del negozio (`noti`) si lasciano quelli di un prodotto che non c'è più («Prodotto tolto»):
 * il server rifiuterebbe tutto l'insieme con un 400. Senza elenco (non ancora caricato) non si toglie nulla.
 * @param {{ prodottoId: string; x: number; y: number; inVendita?: boolean }[]} cartellini
 * @param {Set<string> | null} [noti]
 */
export function cartelliniDaSalvare(cartellini, noti = null) {
  /** @type {Set<string>} */
  const visti = new Set();
  const fuori = [];
  for (const c of cartellini) {
    if (visti.has(c.prodottoId) || (noti && noti.size > 0 && !noti.has(c.prodottoId))) continue;
    visti.add(c.prodottoId);
    fuori.push({ prodottoId: c.prodottoId, x: c.x, y: c.y });
  }
  return fuori.slice(0, MAX_CARTELLINI);
}

/** @param {string} s */
const piano = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** In vendita per il cliente: attivo e col prezzo. @param {{ attivo?: boolean; prezzoCent?: number | null }} p */
const inVenditaProdotto = (p) => p.attivo !== false && typeof p.prezzoCent === "number" && p.prezzoCent > 0;

/**
 * Prodotti fra cui scegliere il cartellino da posare: non quelli già sulla foto (il server rifiuta i doppioni), filtrati
 * per nome senza accenti, prima quelli in vendita, poi gli altri; ognuno in ordine di nome.
 * @template {{ id: string; nome: string; attivo?: boolean; prezzoCent?: number | null }} P
 * @param {P[]} prodotti @param {{ prodottoId: string }[]} posati @param {string} q
 * @returns {P[]}
 */
export function prodottiDaPosare(prodotti, posati, q) {
  const gia = new Set(posati.map((c) => c.prodottoId));
  const cerca = piano(q);
  const v = prodotti.filter((p) => !gia.has(p.id) && (cerca === "" || piano(p.nome).includes(cerca)));
  const perNome = (/** @type {P} */ a, /** @type {P} */ b) => a.nome.localeCompare(b.nome, "it");
  return [...v.filter((p) => inVenditaProdotto(p)).sort(perNome), ...v.filter((p) => !inVenditaProdotto(p)).sort(perNome)];
}

/**
 * Il prezzo di oggi di un prodotto, come lo vede il cliente: l'offerta (o antispreco) se è in corso ed è più bassa.
 * @param {{ prezzoCent: number; offerta?: { prezzoCent: number; dal: string; al: string } | null }} p @param {Date} adesso
 */
function prezzoDiOggi(p, adesso) {
  const o = p.offerta;
  const t = adesso.getTime();
  if (o && Date.parse(o.dal) <= t && t < Date.parse(o.al) && o.prezzoCent < p.prezzoCent) return o.prezzoCent;
  return p.prezzoCent;
}

/**
 * Cosa dice un cartellino nell'anteprima del banco. In vendita: il prezzo senza «€», come nell'app; finito: «Finito»;
 * non in vendita (secondo il server, o ricavato dal prodotto per un cartellino appena posato): «Non in vendita», spento.
 * @param {{ prodottoId: string; x: number; y: number; inVendita?: boolean }} c
 * @param {any} p il prodotto dall'elenco completo del banco (anche quelli tolti dalla vendita), o undefined
 * @param {Date} adesso
 * @returns {{ nome: string; testo: string; stato: "vendita" | "finito" | "fuori" }}
 */
export function vistaCartellino(c, p, adesso) {
  if (!p) return { nome: "Prodotto tolto", testo: "Non in vendita", stato: "fuori" };
  const inVendita = typeof c.inVendita === "boolean" ? c.inVendita && inVenditaProdotto(p) : inVenditaProdotto(p);
  if (!inVendita) return { nome: p.nome, testo: "Non in vendita", stato: "fuori" };
  if (p.disponibile === false) return { nome: p.nome, testo: "Finito", stato: "finito" };
  return { nome: p.nome, testo: formatoPrezzo(prezzoDiOggi(p, adesso)).replace(" €", ""), stato: "vendita" };
}

/** Le richieste ancora da segnare lette, al massimo 200 per chiamata. @param {{ id: number; letta: boolean }[]} richieste */
export function idsDaSegnare(richieste) {
  return richieste.filter((r) => !r.letta).map((r) => r.id).slice(0, MAX_RICHIESTE_LETTE);
}

/**
 * «Da dove viene» scritto dal titolare: fino a 60 caratteri; vuoto → null (non mostrato ai clienti); più lungo → undefined.
 * @param {string} testo
 * @returns {string | null | undefined}
 */
export function provenienzaDaTesto(testo) {
  const t = String(testo ?? "").trim();
  if (t === "") return null;
  return t.length <= MAX_PROVENIENZA ? t : undefined;
}

/**
 * Banco in foto, storie, richieste e provenienza sono del titolare: il supervisore li cura solo dentro Galatina (fuori, il
 * server risponde 403 all'intera richiesta, per questo nemmeno si mostrano).
 * @param {string} ruolo @param {string | null} negozioId
 */
export const puoScrivereContenuti = (ruolo, negozioId) => !altroNegozio(ruolo, negozioId);

// ---- tessera al banco: calcoli puri

/** Alfabeto dei codici (buono e amico), come ALFABETO_CODICI di supabase/app/_shared/tessera.ts (parità nei test). */
const ALFABETO_CODICI = "ACDEFGHJKMNPRTUVWXY34679";
const CODICE_BUONO = new RegExp(`^[${ALFABETO_CODICI}]{6}$`);

/**
 * Il codice di un buono come lo scrive il titolare: maiuscole, senza spazi; null se non sono 6 caratteri dell'alfabeto
 * (un codice così non è di nessun buono: non si chiede nemmeno al server).
 * @param {unknown} t
 */
export function normalizzaCodiceBuono(t) {
  const c = String(t ?? "").replace(/\s+/g, "").toUpperCase();
  return CODICE_BUONO.test(c) ? c : null;
}

/**
 * Motivi degli scontrini per il titolare: quelli della verifica (sull'etichetta arancione) e quelli per cui «Approva» non
 * passa (409 con `motivo`). Codici di supabase/app/_shared/tessera.ts (parità nei test).
 * @type {Readonly<Record<string, string>>}
 */
export const MOTIVI_BANCO = Object.freeze({
  lettura_incerta: "Lettura incerta",
  dal_sito: "Mandato dal sito",
  negozio_senza_partita_iva: "Negozio senza partita IVA",
  partita_iva_diversa: "Partita IVA diversa",
  altro_registratore: "Altro registratore",
  sopra_100: "Sopra i 100 €",
  altro_negozio: "Scontrino di un altro negozio",
  vecchio: "Più di 3 giorni prima del caricamento",
  futuro: "Data dopo il giorno del caricamento",
  gia_usato: "Scontrino già usato",
  uno_al_giorno: "Il cliente ha già uno scontrino accettato quel giorno",
  gia_ordine: "Coincide con un suo ordine dall'app, già timbrato",
  troppo_poco: "Sotto i 10 € non dà timbri",
  attesa_controllo: "In attesa del controllo automatico",
});

/**
 * Gli scontrini in verifica divisi: quelli che chiedono una persona (il numero arancione) e quelli che aspettano solo il
 * controllo automatico del Mac (motivo `attesa_controllo`: si confermano da soli, il titolare può comunque deciderli).
 * @template {{ motivo?: unknown }} S @param {S[] | null | undefined} scontrini
 * @returns {{ aMano: S[]; inAttesa: S[] }}
 */
export function dividiScontrini(scontrini) {
  const v = Array.isArray(scontrini) ? scontrini : [];
  return {
    aMano: v.filter((s) => s?.motivo !== "attesa_controllo"),
    inAttesa: v.filter((s) => s?.motivo === "attesa_controllo"),
  };
}

/**
 * Testo del motivo per il titolare: il codice noto diventa leggibile; un motivo libero (per esempio quello del controllo
 * a posteriori del Mac) resta com'è. Sempre testo: si mostra con textContent.
 * @param {unknown} m
 */
export function motivoBancoTesto(m) {
  if (typeof m !== "string" || m.trim() === "") return null;
  return Object.hasOwn(MOTIVI_BANCO, m) ? MOTIVI_BANCO[m] : m;
}

/** «Rifiuta» si tocca solo con un motivo (1-120 caratteri, non solo spazi) e nessuna richiesta in corso. @param {unknown} motivo @param {boolean} inCorso */
export function puoRifiutare(motivo, inCorso) {
  const t = typeof motivo === "string" ? motivo : "";
  return !inCorso && t.trim().length > 0 && t.length <= 120;
}

/** Timbri attesi da un totale (1 ogni 10 €), per il tasto «Approva (+N)»; il giorno doppio lo sa solo il server. @param {number | null | undefined} totaleCent */
export function timbriStimati(totaleCent) {
  return Number.isInteger(totaleCent) ? Math.floor(/** @type {number} */ (totaleCent) / 1000) : null;
}

/** Manca uno fra data, numero e totale: «Approva» apre subito la correzione (gli scontrini dal sito arrivano vuoti). @param {{ numero: unknown; data: unknown; totaleCent: unknown }} s */
export function mancanoDatiScontrino(s) {
  return s.numero === null || s.data === null || s.totaleCent === null;
}

const NUMERO_SCONTRINO = /^\d{1,6}-\d{1,6}$/; // come rotte_banco.ts

/**
 * I dati corretti dal titolare per «Approva»: data dal campo data (AAAA-MM-GG), numero come 2446-0031, totale in euro.
 * @param {{ data: string; numero: string; totale: string }} f
 * @returns {{ corpo: { data: string; numero: string; totaleCent: number } } | { errore: string }}
 */
export function corpoApprova(f) {
  const data = String(f.data ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || Number.isNaN(Date.parse(data + "T12:00:00Z"))) return { errore: "Scriva la data dello scontrino." };
  const numero = String(f.numero ?? "").trim();
  if (!NUMERO_SCONTRINO.test(numero)) return { errore: "Il numero è come 2446-0031." };
  const totaleCent = centDaTesto(f.totale);
  if (totaleCent === null) return { errore: "Scriva il totale, per esempio 27,40." };
  return { corpo: { data, numero, totaleCent } };
}

/** «oggi 10:12», «ieri 18:30» o «13/12 09:58», ora di Roma. @param {string} iso @param {Date} adesso */
export function quandoScontrinoTesto(iso, adesso) {
  const t = partiRoma(iso);
  const oggi = partiRoma(adesso).data;
  const ieri = partiRoma(new Date(Date.parse(oggi + "T12:00:00Z") - 86400000)).data;
  if (t.data === oggi) return `oggi ${t.ora}`;
  if (t.data === ieri) return `ieri ${t.ora}`;
  return `${String(t.g).padStart(2, "0")}/${String(t.m).padStart(2, "0")} ${t.ora}`;
}

/** «Giovanni Bianchi» → «Giovanni B.»: il cognome con l'iniziale, come nell'anteprima. @param {unknown} nome */
export function nomeCorto(nome) {
  const parti = String(nome ?? "").trim().split(/\s+/).filter(Boolean);
  if (parti.length === 0) return "Cliente";
  if (parti.length === 1) return parti[0];
  return `${parti.slice(0, -1).join(" ")} ${parti[parti.length - 1].charAt(0).toUpperCase()}.`;
}

/** AAAA-MM-GG → «16/12». @param {string} data */
const giornoMese = (data) => `${data.slice(8, 10)}/${data.slice(5, 7)}`;

/**
 * Riga «Letto: 16/12 · n. 2446-0031 · » con il totale a parte (in grassetto); i dati mancanti col punto di domanda.
 * Lo scontrino dal sito arriva senza dati: li scrive il titolare.
 * @param {{ data: string | null; numero: string | null; totaleCent: number | null; daTelefono: boolean }} s
 * @returns {{ testo: string; totale: string | null }}
 */
export function lettoScontrinoTesto(s) {
  if (!s.daTelefono && s.data === null && s.numero === null && s.totaleCent === null) {
    return { testo: "Dal sito: data, numero e totale da scrivere", totale: null };
  }
  const inizio = `Letto: ${s.data ? giornoMese(s.data) : "data ?"} · n. ${s.numero ?? "?"} · `;
  if (s.totaleCent === null) return { testo: inizio + "totale non sicuro", totale: null };
  return { testo: inizio, totale: formatoPrezzo(s.totaleCent) };
}

/** Euro tondi senza centesimi («5 €»), gli altri come formatoPrezzo. @param {number} cent */
const euroBuono = (cent) => (cent % 100 === 0 ? `${cent / 100} €` : formatoPrezzo(cent));

/**
 * Il buono trovato con «Usa un buono»: «Buono tessera 5 € · Maria Rossi», «Scade il 14/02 · spesa minima 15 €»; si segna
 * usato solo se è attivo e non scelto in un ordine dall'app (il server ricontrolla tutto).
 * @param {{ tipo: string; valoreCent: number | null; descrizione: string; scade: string; minimoCent: number; stato: string; inOrdine: boolean; cliente?: { nome?: string } }} b
 * @param {Date} _adesso
 */
export function buonoBancoTesto(b, _adesso) {
  const valore = typeof b.valoreCent === "number" ? euroBuono(b.valoreCent) : null;
  const titolo = b.tipo === "timbri" ? `Buono tessera ${valore}` : b.tipo === "amico" ? `Buono amico ${valore}` : `Omaggio: ${b.descrizione}`;
  const scade = giornoMese(partiRoma(b.scade).data);
  /** @type {string | null} */
  let avviso = null;
  if (b.stato === "scaduto") avviso = `Scaduto il ${scade}.`;
  else if (b.stato === "usato") avviso = "Già usato.";
  else if (b.stato === "annullato") avviso = "Annullato.";
  else if (b.stato !== "attivo") avviso = "Non più attivo.";
  else if (b.inOrdine) avviso = "È scelto in un ordine dall'app: si usa con quell'ordine.";
  return {
    titolo, cliente: String(b.cliente?.nome ?? "Cliente"), riga: `Scade il ${scade} · spesa minima ${euroBuono(b.minimoCent)}`,
    avviso, usabile: avviso === null,
  };
}

/**
 * Una richiesta per volta per ogni chiave (lo scontrino, il buono, il cliente): il secondo tocco mentre la prima è in
 * volo riceve la stessa risposta e non parte nulla. `occupata(chiave)` spegne il tasto.
 * @returns {(<T>(chiave: string, fn: () => Promise<T>) => Promise<T>) & { occupata: (chiave: string) => boolean }}
 */
export function unaPerChiave() {
  /** @type {Map<string, Promise<any>>} */
  const inVolo = new Map();
  /** @type {any} */
  const f = (/** @type {string} */ chiave, /** @type {() => Promise<any>} */ fn) => {
    const gia = inVolo.get(chiave);
    if (gia) return gia;
    const p = fn().finally(() => inVolo.delete(chiave));
    inVolo.set(chiave, p);
    return p;
  };
  f.occupata = (/** @type {string} */ chiave) => inVolo.has(chiave);
  return f;
}

/**
 * La Tessera è accesa nel negozio `negozioId`? Dalla risposta di `/p/chi` (Task 19): il campo `tessera` del negozio del
 * codice o, per il supervisore, della voce dell'elenco dei negozi. Senza il campo (server di prima) → spenta.
 * @param {any} chi la risposta di `/p/chi` (`{ ruolo, negozio, negozi }`), o null
 * @param {string | null} negozioId
 */
export function tesseraDelNegozio(chi, negozioId) {
  if (!chi || negozioId === null) return false;
  const voce = (chi.negozi ?? []).find((n) => n.id === negozioId) ?? (chi.negozio?.id === negozioId ? chi.negozio : null);
  return voce?.tessera === true;
}

/**
 * La scheda «Tessera»: solo con la Tessera accesa nel negozio (`accesa`, da `tesseraDelNegozio`); il titolare sempre, il
 * supervisore solo dentro Galatina (come il server).
 */
export const puoUsareTessera = (/** @type {string} */ ruolo, /** @type {string | null} */ negozioId, /** @type {boolean} */ accesa) =>
  accesa && !altroNegozio(ruolo, negozioId);

/** Il link alla foto dello scontrino entra in un'immagine solo se è un indirizzo http(s). @param {unknown} u */
export function linkFotoSicuro(u) {
  if (typeof u !== "string") return null;
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

/**
 * La firma di una correzione: cliente, timbri, verso e motivo (senza spazi ai bordi). Due tocchi con la stessa firma sono
 * la stessa correzione. @param {string} clienteId @param {number} quanti @param {number} verso @param {string} motivo
 */
export function firmaCorrezione(clienteId, quanti, verso, motivo) {
  return JSON.stringify([String(clienteId), quanti, verso > 0 ? 1 : -1, String(motivo ?? "").trim()]);
}

/**
 * La chiave da mandare con la correzione: quella di prima solo se la firma è la stessa (ripetizione dopo un errore di
 * rete), altrimenti una nuova. Così una chiave non passa mai a un altro cliente o ad altri timbri.
 * @param {{ chiave: string, firma: string } | null | undefined} prec @param {string} firma @param {() => string} nuova
 */
export function chiaveCorrezione(prec, firma, nuova) {
  return prec && prec.firma === firma ? prec : { chiave: nuova(), firma };
}

/** Quanti timbri aggiungere o togliere: un intero da 1 a 50 (il verso lo dà il tasto). @param {unknown} t */
export function quantiCorrezione(t) {
  const s = String(t ?? "").trim();
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= 50 ? n : null;
}

/** Compleanno salvato: «23 dicembre»; senza, «Non indicato». @param {{ giorno: number; mese: number } | null | undefined} c */
export function compleannoTesto(c) {
  return c ? `${c.giorno} ${MESI_TESTO[c.mese - 1]}` : "Non indicato";
}

// ---- «Vendere» al banco: calcoli puri (blocco 5)

/** Il codice sconto come lo scrive il titolare: come normalizzaCodiceSconto di supabase/app/_shared/vendere.ts (parità nei test). @param {unknown} t */
export function normalizzaCodiceSconto(t) {
  if (typeof t !== "string") return null;
  const c = t.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z0-9]{3,12}$/.test(c) ? c : null;
}

/** Limiti di rotte_banco.ts (LIMITI_CODICE, MAX_PREZZO_PREVENTIVO, PORZIONE). */
const LIMITI_CODICE = { valore: 10000, minimo: 100000, usi: 10000 };
const MAX_PREZZO_PREVENTIVO = 1_000_000;
const PORZIONE = { min: 20, max: 2000 };
const MAX_RISPOSTA = 500;

/** Euro scritti a mano in centesimi, da 1 centesimo a `max`; null se non validi. @param {unknown} testo @param {number} max */
function centFino(testo, max) {
  const t = String(testo ?? "").replace("€", "").trim().replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(t)) return null;
  const cent = Math.round(Number(t) * 100);
  return cent >= 1 && cent <= max ? cent : null;
}

/** AAAA-MM-GG di un giorno vero. @param {unknown} t */
const dataVera = (t) => typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t) && spostaGiorni(t, 0) === t;

/**
 * Il codice sconto riga per riga: «NATALE · 5 € · spesa minima 25 €» (senza minimo se è 0) e «usato 12 volte su 50 · scade
 * il 31/12». La data è `scadeIl` del server (ultimo giorno valido), mai `scade`; passato quel giorno, «scaduto il».
 * @param {{ codice: string; valoreCent: number; minimoCent: number; usi: number; usiMax: number; scadeIl?: string | null }} c
 * @param {Date} adesso
 */
export function testoCodice(c, adesso) {
  const titolo = [c.codice, euroBuono(c.valoreCent), c.minimoCent > 0 ? `spesa minima ${euroBuono(c.minimoCent)}` : null]
    .filter(Boolean).join(" · ");
  const usi = `usato ${c.usi} ${c.usi === 1 ? "volta" : "volte"} su ${c.usiMax}`;
  if (!dataVera(c.scadeIl)) return { titolo, riga: usi };
  const scade = /** @type {string} */ (c.scadeIl);
  return { titolo, riga: `${usi} · ${partiRoma(adesso).data > scade ? "scaduto" : "scade"} il ${giornoMese(scade)}` };
}

/**
 * I campi di «Crea codice» nel corpo di POST /t/codici: codice normalizzato, sconto e spesa minima in centesimi (vuota = 0),
 * `scade` com'è nel campo data (AAAA-MM-GG, da oggi in poi), usi da 1 a 10000. Il server ricontrolla tutto.
 * @param {{ codice: string; sconto: string; minimo: string; scade: string; usi: string }} f @param {string} oggi AAAA-MM-GG
 * @returns {{ corpo: { codice: string; valoreCent: number; minimoCent: number; scade: string; usiMax: number } } | { errore: string }}
 */
export function corpoCodice(f, oggi) {
  const codice = normalizzaCodiceSconto(f.codice);
  if (codice === null) return { errore: "Il codice è da 3 a 12 lettere o cifre, senza accenti." };
  const valoreCent = centFino(f.sconto, LIMITI_CODICE.valore);
  if (valoreCent === null) return { errore: "Scriva lo sconto in euro, fino a 100 €." };
  const m = String(f.minimo ?? "").trim();
  const minimoCent = m === "" ? 0 : centFino(m, LIMITI_CODICE.minimo);
  if (minimoCent === null) return { errore: "Scriva la spesa minima in euro, fino a 1000 €, o la lasci vuota." };
  const scade = String(f.scade ?? "");
  if (!dataVera(scade) || scade < oggi) return { errore: "Scelga l'ultimo giorno in cui vale, da oggi in poi." };
  const u = String(f.usi ?? "").trim();
  const usiMax = /^\d{1,5}$/.test(u) ? Number(u) : 0;
  if (usiMax < 1 || usiMax > LIMITI_CODICE.usi) return { errore: "Scriva quante volte si può usare, da 1 a 10000." };
  return { corpo: { codice, valoreCent, minimoCent, scade, usiMax } };
}

/** «martedì 22» da AAAA-MM-GG. @param {string} data */
function giornoSettimana(data) {
  const [a, m, g] = data.split("-").map(Number);
  return `${GIORNI_SETT[new Date(Date.UTC(a, m - 1, g)).getUTCDay()]} ${g}`;
}

/**
 * Il regalo da sbloccare: «Paolo R. regala a Nonna Lucia», «martedì 22 · cassetta da 30 € · con biglietto» e, se c'è,
 * «da pagare entro le 20 di lunedì 21» (ora di Roma).
 * @param {{ chiRegala: string; destinatario: string; data: string; riga?: string; biglietto?: string | null; pagaEntro?: string | null }} r
 */
export function testoRegalo(r) {
  const cosa = String(r.riga ?? "").trim();
  const riga = [
    dataVera(r.data) ? giornoSettimana(r.data) : null,
    cosa ? cosa.charAt(0).toLowerCase() + cosa.slice(1) : null,
    String(r.biglietto ?? "").trim() ? "con biglietto" : null,
  ].filter(Boolean).join(" · ");
  let entro = null;
  if (typeof r.pagaEntro === "string" && !Number.isNaN(Date.parse(r.pagaEntro))) {
    const t = partiRoma(r.pagaEntro);
    entro = `da pagare entro le ${Number(t.ora.slice(0, 2))} di ${GIORNI_SETT[t.sett]} ${t.g}`;
  }
  return { titolo: `${nomeCorto(r.chiRegala)} regala a ${r.destinatario}`, riga, entro };
}

/**
 * Il toast dopo «Pagato: sblocca»: un regalo per oggi va fra gli ordini da preparare, uno per un giorno dopo fra i
 * prenotati. @param {{ destinatario: string; data?: string }} r @param {string} oggi AAAA-MM-GG di Roma
 */
export function testoSbloccato(r, oggi) {
  const dopo = dataVera(r.data) && String(r.data) > oggi;
  return `Regalo per ${r.destinatario} sbloccato: ${dopo ? "è fra i prenotati." : "è fra gli ordini da preparare."}`;
}

const MAX_TESTO_BREVE = 40;
/** Il testo libero accorciato a una parola intera, con i puntini. @param {unknown} t */
function breve(t) {
  const s = String(t ?? "").replace(/\s+/g, " ").trim();
  if (s.length <= MAX_TESTO_BREVE) return s;
  const taglio = s.slice(0, MAX_TESTO_BREVE);
  const spazio = taglio.lastIndexOf(" ");
  return (spazio > 0 ? taglio.slice(0, spazio) : taglio).replace(/[\s,;.]+$/, "") + "…";
}

/**
 * Il preventivo nell'elenco: «Anna C. · Natale, 12 persone» e «centrotavola… · 24/12 · consegna 2,00 €» (o «ritiro in
 * negozio»). Il testo intero si legge aprendo «Rispondi».
 * @param {{ cliente?: { nome?: string }; occasione: string; persone: number; data: string; modalita: string; comune?: string | null; costoConsegnaCent?: number; testo?: string }} p
 */
export function testoPreventivo(p) {
  let consegna = "ritiro in negozio";
  if (p.modalita === "consegna") {
    const c = p.costoConsegnaCent;
    consegna = !p.comune ? "consegna" : Number.isInteger(c) && /** @type {number} */ (c) > 0 ? `consegna ${formatoPrezzo(/** @type {number} */ (c))}` : "consegna senza costo";
  }
  const riga = [breve(p.testo), dataVera(p.data) ? giornoMese(p.data) : null, consegna].filter(Boolean).join(" · ");
  return { titolo: `${nomeCorto(p.cliente?.nome)} · ${p.occasione}, ${p.persone} ${p.persone === 1 ? "persona" : "persone"}`, riga };
}

/** «Invia la risposta» si tocca solo con la descrizione (1-500 caratteri), un prezzo valido e nessun invio in corso. @param {unknown} risposta @param {unknown} prezzo @param {boolean} inCorso */
export function puoRispondere(risposta, prezzo, inCorso) {
  const t = typeof risposta === "string" ? risposta : "";
  return !inCorso && t.trim().length > 0 && t.length <= MAX_RISPOSTA && centFino(prezzo, MAX_PREZZO_PREVENTIVO) !== null;
}

/** Il prezzo del preventivo in centesimi (fino a 10.000 €), o null. @param {unknown} prezzo */
export const centPreventivo = (prezzo) => centFino(prezzo, MAX_PREZZO_PREVENTIVO);

/**
 * I campi di un kit, formato convenienza o cassetta nel corpo di POST /t/kit (la foto si aggiunge a parte). Nuovo: nome e
 * prezzo obbligatori. Esistente: `id` e `tipo` del kit; il prezzo vuoto non si manda (un kit arrivato dall'altro negozio
 * resta senza, spento).
 * @param {{ tipo: string; nome: string; descrizione: string; prezzo: string }} f
 * @param {{ id: string; tipo: string; prezzoCent: number | null } | null} gia
 * @returns {{ corpo: Record<string, unknown> } | { errore: string }}
 */
export function corpoKit(f, gia) {
  const nome = String(f.nome ?? "").trim();
  if (nome.length < 2 || nome.length > 60) return { errore: "Scriva il nome, da 2 a 60 caratteri." };
  const descrizione = String(f.descrizione ?? "").trim();
  if (descrizione.length > 300) return { errore: "La descrizione sta in 300 caratteri." };
  const p = String(f.prezzo ?? "").trim();
  const prezzoCent = p === "" ? null : centDaTesto(p);
  if (p !== "" && prezzoCent === null) return { errore: "Scriva il prezzo in euro, per esempio 9,00." };
  if (prezzoCent === null && (!gia || gia.prezzoCent !== null)) return { errore: "Scriva il prezzo in euro, per esempio 9,00." };
  /** @type {Record<string, unknown>} */
  const corpo = gia ? { id: gia.id, tipo: gia.tipo, nome, descrizione } : { tipo: f.tipo, nome, descrizione };
  if (prezzoCent !== null) corpo.prezzoCent = prezzoCent;
  return { corpo };
}

/**
 * «Porzione per persona (g)»: vuota = quella della categoria (null); da 20 a 2000 g, anche con la «g» in fondo; altro non
 * vale (undefined).
 * @param {unknown} testo @returns {number | null | undefined}
 */
export function porzioneDaTesto(testo) {
  // «250 g» e «250g» valgono come 250
  const t = String(testo ?? "").trim().replace(/(\d)\s*g$/i, "$1");
  if (t === "") return null;
  if (!/^\d{1,4}$/.test(t)) return undefined;
  const g = Number(t);
  return g >= PORZIONE.min && g <= PORZIONE.max ? g : undefined;
}

// ---- scheda cliente, «Non ordinano da un po'», prenotati: calcoli puri (blocco 5)

/** Come rotte_banco.ts (`notaCliente`): la nota del banco sta in 500 caratteri. */
export const MAX_NOTA_BANCO = 500;

/** «ordina ogni 7 giorni»; con meno di due ordini (giorni null) «primo ordine». @param {number | null | undefined} giorni */
export function testoOgni(giorni) {
  if (typeof giorni !== "number") return "primo ordine";
  return giorni <= 1 ? "ordina ogni giorno" : `ordina ogni ${giorni} giorni`;
}

/** «non ordina da 22 giorni (di solito ogni 7)». @param {{ giorni: number; ogniGiorni: number | null }} c */
export function testoSparito(c) {
  const base = `non ordina da ${c.giorni} giorni`;
  if (typeof c.ogniGiorni !== "number") return base;
  return `${base} (di solito ogni ${c.ogniGiorni <= 1 ? "giorno" : c.ogniGiorni})`;
}

/**
 * La nota del banco da salvare all'uscita dal campo: null se è uguale a quella salvata (niente invio), un errore se supera
 * i 500 caratteri (non parte), altrimenti la nota da mandare (vuota = la toglie). Spazi in testa e in coda non contano.
 * @param {unknown} testo @param {string} salvata
 * @returns {{ nota: string } | { errore: string } | null}
 */
export function notaDaSalvare(testo, salvata) {
  if (typeof testo !== "string") return null;
  const nota = testo.trim();
  if (nota === String(salvata ?? "").trim()) return null;
  if (nota.length > MAX_NOTA_BANCO) return { errore: `La nota sta in ${MAX_NOTA_BANCO} caratteri: ne tolga ${nota.length - MAX_NOTA_BANCO}.` };
  return { nota };
}

const GIORNI_ISO = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
/**
 * La spesa fissa in breve: «Giovedì, ogni settimana · consegna», «ogni due settimane», «ritiro in negozio», «sospesa» se
 * spenta; null senza spesa fissa. `giorno` è ISO (1 lunedì … 7 domenica).
 * @param {{ giorno: number; ogni: number; modalita: string; attiva: boolean } | null | undefined} s
 */
export function testoSpesaFissa(s) {
  if (!s) return null;
  return [
    `${GIORNI_ISO[s.giorno - 1] ?? "Ogni"}, ${s.ogni === 2 ? "ogni due settimane" : "ogni settimana"}`,
    s.modalita === "ritiro" ? "ritiro in negozio" : "consegna",
    s.attiva ? null : "sospesa",
  ].filter(Boolean).join(" · ");
}

/** Perché l'ordine è prenotato: «Regalo», «Preventivo» o «Spesa fissa». @param {{ regalo?: unknown; preventivoId?: string | null; spesaFissaId?: string | null }} o */
export function testoPrenotato(o) {
  if (o.regalo) return "Regalo";
  if (o.preventivoId) return "Preventivo";
  if (o.spesaFissaId) return "Spesa fissa";
  return "Prenotato";
}

// ------------------------------------------------------------------ magazzino, eccedenze, prima fila (blocco 6)
const mezzeCasseTesto = (/** @type {number} */ n) => (n === 1 ? "1 mezza cassa" : `${n} mezze casse`);
const casseTesto = (/** @type {number} */ n) => (n === 1 ? "1 cassa" : `${n} casse`);
const ORA_ROMA = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/**
 * La riga sotto «Dal magazzino»: `null` con il magazzino spento (nessun riquadro), altrimenti il testo dello stato. Le
 * quantità sono sempre mezze casse o casse, mai kg.
 * @param {{ stato: string; conta?: { chiusaAlle: string | null; quando: string } | null; ultima?: string | null } | null | undefined} m
 * @returns {string | null}
 */
export function testoStatoMagazzino(m) {
  if (!m || m.stato === "spento") return null;
  if (m.stato === "non_leggibile") return "Il magazzino non si legge in questo momento.";
  if (m.stato === "pronto" && m.conta) {
    const quando = String(m.conta.quando).toLowerCase();
    const chiusa = m.conta.chiusaAlle ? new Date(m.conta.chiusaAlle) : null;
    // senza orario (o con un orario illeggibile) la riga resta, senza «chiusa alle»
    if (!chiusa || Number.isNaN(chiusa.getTime())) return `Conta di ${quando}`;
    return `Conta di ${quando}, chiusa alle ${ORA_ROMA.format(chiusa)}`;
  }
  const d = /^\d{4}-(\d{2})-(\d{2})$/.exec(m.ultima ?? "");
  return `Il magazzino non ha una conta chiusa recente: nessun suggerimento. ${d ? `L'ultima è del ${d[2]}/${d[1]}.` : "Non ci sono conte chiuse."}`;
}

/**
 * Il testo al posto dell'elenco dei prodotti da collegare quando il server non l'ha dato: il magazzino che non si legge lo
 * dice (mai «Tutti i prodotti sono collegati»), spento non dice nulla; con l'elenco vero → null.
 * @param {{ stato?: string } | null | undefined} elenco @returns {string | null}
 */
export function testoElencoNonLetto(elenco) {
  if (elenco?.stato === "non_leggibile") return "Il magazzino non si legge in questo momento.";
  return null;
}

/**
 * Una riga di «Dal magazzino»: «Ieri sera: 3 mezze casse · in arrivo oggi: 2 casse». Le parti vuote si omettono.
 * @param {{ rimaste: number | null; arrivateMezze?: number; inConsegnaCasse?: number }} r
 * @param {string} quando l'etichetta della conta come la manda il server («Ieri sera»)
 */
export function testoRigaMagazzino(r, quando) {
  const parti = [];
  if (r.rimaste !== null && r.rimaste !== undefined) parti.push(mezzeCasseTesto(r.rimaste));
  if ((r.arrivateMezze ?? 0) > 0) parti.push(`${r.arrivateMezze === 1 ? "arrivata" : "arrivate"} oggi: ${mezzeCasseTesto(r.arrivateMezze ?? 0)}`);
  if ((r.inConsegnaCasse ?? 0) > 0) parti.push(`in arrivo oggi: ${casseTesto(r.inConsegnaCasse ?? 0)}`);
  return `${quando}: ${parti.length ? parti.join(" · ") : "quantità non letta"}`;
}

/** Il tasto della proposta del magazzino; la decisione resta del titolare. @param {string | null | undefined} p */
export function testoProposta(p) {
  if (p === "finito") return "Segnare finito?";
  if (p === "disponibile") return "Rimettere disponibile?";
  return null;
}

/** «12 prodotti dell'app non sono collegati al magazzino»; nessuno (o dato mancante) → null. @param {number | null | undefined} n */
export function testoNonCollegati(n) {
  if (!n || n < 1) return null;
  return n === 1 ? "1 prodotto dell'app non è collegato al magazzino" : `${n} prodotti dell'app non sono collegati al magazzino`;
}

/** «3 di 6» @param {number} accesi @param {number} massimo */
export const contoPrimaFila = (accesi, massimo) => `${accesi} di ${massimo}`;

/** «Cachi · 3 mezze casse oltre il livello pieno» @param {{ magNome: string; motivo: string; mezze?: number; prodotti?: unknown[] }} e */
export const testoEccedenza = (e) => `${e.magNome} · ${e.motivo}`;

/**
 * Il valore di un `<select>` del magazzino (sempre testo) come lo vuole il server: l'id intero positivo del prodotto del
 * magazzino, oppure null per «Nessuno» (vuoto o non valido).
 * @param {unknown} v
 * @returns {number | null}
 */
export function idMagazzinoDaSelect(v) {
  const t = String(v ?? "").trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// ------------------------------------------------------------------ clienti spariti, scheda e Numeri (blocco 6)

/** La riga di «Oggi»: «4 clienti abituali non ordinano da un po'»; nessuno (o dato mancante) → null. @param {number | null | undefined} n */
export function testoSpariti(n) {
  if (!n || n < 1) return null;
  return n === 1 ? "1 cliente abituale non ordina da un po'" : `${n} clienti abituali non ordinano da un po'`;
}

/** Il messaggio pronto da rivedere (Lei, nessuna offerta né prezzo): lo manda Raffaele dal suo telefono. @param {string} nome */
export function testoWhatsAppSparito(nome) {
  const saluto = String(nome ?? "").trim().split(/\s+/)[0] || String(nome ?? "").trim(); // il nome di battesimo; senza, quello che c'è
  return `Buongiorno ${saluto}, è da un po' che non ci sentiamo. Se Le serve qualcosa, può ordinare dall'app o rispondere qui.\nLa Baronessa, Galatina`;
}

/** Apre la chat con il testo già scritto (mai un invio); senza cifre nel telefono → null. @param {string | null | undefined} telefono @param {string} testo */
export function linkWhatsApp(telefono, testo) {
  const cifre = String(telefono ?? "").replace(/\D/g, "");
  return cifre ? `https://wa.me/${cifre}?text=${encodeURIComponent(testo)}` : null;
}

/** «Contattato il 12/12» da una data AAAA-MM-GG; senza data → null. @param {string | null | undefined} data */
export function testoContattato(data) {
  const d = /^\d{4}-(\d{2})-(\d{2})$/.exec(data ?? "");
  return d ? `Contattato il ${d[2]}/${d[1]}` : null;
}

/**
 * Le abitudini del cliente nella scheda: «Di solito consegna, la mattina · offerte spente».
 * @param {{ modalita: "consegna" | "ritiro" | null; fascia: "mattina" | "pomeriggio" | null; offerte: boolean } | null | undefined} p
 */
export function testoPreferenze(p) {
  if (!p) return null;
  const fascia = p.fascia === "mattina" ? "la mattina" : p.fascia === "pomeriggio" ? "il pomeriggio" : null;
  const abitudine = p.modalita || fascia ? `Di solito ${[p.modalita, fascia].filter(Boolean).join(", ")}` : "Ancora nessuna abitudine";
  return `${abitudine} · offerte ${p.offerte ? "accese" : "spente"}`;
}

/**
 * Il confronto con il periodo prima: «+3», «−2» (segno meno vero), «=» se uguale, «nuovo» se prima non c'era nulla, «—» se
 * ora manca il dato. `formato` scrive l'ammontare (soldi).
 * @param {number | null | undefined} attuale @param {number | null | undefined} prima @param {(n: number) => string} [formato]
 * @returns {{ testo: string; verso: "su" | "giu" | "pari" }}
 */
export function differenza(attuale, prima, formato = String) {
  if (typeof attuale !== "number") return { testo: "\u2014", verso: "pari" };
  if (typeof prima !== "number" || (prima === 0 && attuale > 0)) return { testo: "nuovo", verso: "su" };
  const d = attuale - prima;
  if (d === 0) return { testo: "=", verso: "pari" };
  return d > 0 ? { testo: `+${formato(d)}`, verso: "su" } : { testo: `\u2212${formato(-d)}`, verso: "giu" };
}

/** @typedef {{ da: string; a: string; ordini: number; incassatoCent: number; spesaMediaCent: number | null; stimati: number; clienti: number; clientiNuovi: number; consegne: number; ritiri: number; annullati: number; scontiCent: number }} TrattoNumeri */

const spesaMediaTesto = (/** @type {TrattoNumeri} */ n) =>
  typeof n.spesaMediaCent !== "number" ? "\u2014" : n.stimati > 0 ? `${formatoPrezzo(n.spesaMediaCent)} (stimata su ${n.stimati})` : formatoPrezzo(n.spesaMediaCent);

/** Le voci di «Numeri» di un tratto, nell'ordine della pagina. @param {TrattoNumeri} n @returns {[string, string][]} */
export function righeNumeri(n) {
  return [
    ["Ordini", String(n.ordini)],
    ["Incassato", formatoPrezzo(n.incassatoCent)],
    ["Spesa media", spesaMediaTesto(n)],
    ["Clienti che hanno ordinato", String(n.clienti)],
    ["Clienti nuovi", String(n.clientiNuovi)],
    ["Consegne / ritiri", `${n.consegne} / ${n.ritiri}`],
    ["Annullati", String(n.annullati)],
    ["Sconti concessi", formatoPrezzo(n.scontiCent)],
  ];
}

/**
 * Il verso (colore) di una differenza secondo la voce: di norma «su» è bene; per «Annullati» è invertito; per «Sconti concessi» è neutro.
 * @param {string} etichetta @param {"su" | "giu" | "pari"} verso @returns {"su" | "giu" | "pari"}
 */
export function versoDellaVoce(etichetta, verso) {
  if (etichetta === "Sconti concessi") return "pari";
  if (etichetta === "Annullati") return verso === "su" ? "giu" : verso === "giu" ? "su" : "pari";
  return verso;
}

/**
 * Per ogni voce: il valore di ora, quello del periodo prima e la differenza (consegne e ritiri in una riga, con le due).
 * @param {TrattoNumeri} attuale @param {TrattoNumeri} prima
 * @returns {{ etichetta: string; attuale: string; prima: string; diff: { testo: string; verso: "su" | "giu" | "pari" } }[]}
 */
export function confrontoNumeri(attuale, prima) {
  const ora = righeNumeri(attuale);
  const pre = righeNumeri(prima);
  /** @type {Record<string, { testo: string; verso: "su" | "giu" | "pari" }>} */
  const diff = {
    "Ordini": differenza(attuale.ordini, prima.ordini),
    "Incassato": differenza(attuale.incassatoCent, prima.incassatoCent, formatoPrezzo),
    "Spesa media": differenza(attuale.spesaMediaCent, prima.spesaMediaCent, formatoPrezzo),
    "Clienti che hanno ordinato": differenza(attuale.clienti, prima.clienti),
    "Clienti nuovi": differenza(attuale.clientiNuovi, prima.clientiNuovi),
    "Annullati": differenza(attuale.annullati, prima.annullati),
    "Sconti concessi": differenza(attuale.scontiCent, prima.scontiCent, formatoPrezzo),
  };
  // il colore dice se è una buona notizia: più annullati è un male, gli sconti non sono né bene né male
  diff["Annullati"] = { ...diff["Annullati"], verso: versoDellaVoce("Annullati", diff["Annullati"].verso) };
  diff["Sconti concessi"] = { ...diff["Sconti concessi"], verso: versoDellaVoce("Sconti concessi", diff["Sconti concessi"].verso) };
  const dc = differenza(attuale.consegne, prima.consegne);
  const dr = differenza(attuale.ritiri, prima.ritiri);
  const somma = attuale.consegne + attuale.ritiri - (prima.consegne + prima.ritiri);
  diff["Consegne / ritiri"] = { testo: `${dc.testo} / ${dr.testo}`, verso: somma > 0 ? "su" : somma < 0 ? "giu" : "pari" };
  return ora.map(([etichetta, valore], i) => ({ etichetta, attuale: valore, prima: pre[i][1], diff: diff[etichetta] }));
}

/** Il tratto in date: «14/12 – 20/12», o solo «20/12» se è un giorno. @param {{ da: string; a: string }} t */
export function testoTratto(t) {
  const gm = (/** @type {string} */ d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  return t.da === t.a ? gm(t.da) : `${gm(t.da)} \u2013 ${gm(t.a)}`;
}
