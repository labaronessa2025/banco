// Banco La Baronessa: area del titolare (Oggi, Ordini, Prodotti, Clienti) e, con il codice del dipendente,
// la sola preparazione (prepara.js). Il codice arriva nel frammento #k=, si conserva sul telefono (localStorage) e si toglie
// subito dall'indirizzo; «Esci da questo telefono» lo cancella. I testi del server e dei clienti entrano solo come testo (textContent), mai come HTML.
// Ogni codice apre un negozio solo; il supervisore sceglie il negozio dalla barra in alto (ricordato sul telefono) e dentro
// un negozio usa le pagine del titolare. Cambiando negozio si ricarica tutto, e le risposte partite prima si scartano.
// Proposte di prezzo fra negozi (04/12/2026): in cima a «Oggi» quelle da decidere, il numero arancione sulla scheda, e in
// «Prodotti» l'etichetta arancione col prezzo dell'altro negozio quando i due prezzi sono diversi.
// Notifiche dei nuovi ordini (05/12/2026): sw.js mostra la notifica e al tocco apre `?ordine=<id>`; il riquadro per
// attivarle è in prepara.js. Senza `#k=` (banco aperto dall'icona della schermata Home) si può incollare il link intero.
// Offerte (05/12/2026): in «Prodotti» le etichette dell'offerta (o antispreco) e di «Arrivato oggi»; toccando il prezzo, sotto
// la modifica, il riquadro «Offerta» e l'interruttore «Arrivato oggi». Il prezzo d'offerta non cambia il listino.
// Sezione Negozio (14/12/2026): scheda «Negozio» (titolare; supervisore solo dentro Galatina) con le foto del banco e i loro
// cartellini, le storie di 24 ore e le richieste dei clienti; in «Prodotti» il campo «Da dove viene». Le foto si
// rimpiccioliscono col canvas, che toglie i dati del telefono (posizione compresa), e partono solo dopo la spunta.
import {
  altroPrezzoTesto,
  BASE_PRODUZIONE,
  centDaTesto,
  chiusiDelGiorno,
  codiceDaLink,
  codiceRifiutato,
  consegnaTesto,
  crea,
  creaDepositoCodice,
  dettaglioOrdine,
  esitoPropostaTesto,
  etichettaOfferta,
  formatoPrezzo,
  giorniOfferta,
  giornoStorico,
  grammiDaTesto,
  indirizzoOrdineDaMessaggio,
  kgCirca,
  altroNegozio,
  negozioIniziale,
  nomeBreve,
  numeroDaVerificareTesto,
  offertaToltaTesto,
  puoDareCodice,
  puoVerificare,
  testoConfermaVerifica,
  testoEsitoVerifica,
  testoDestinatari,
  testoConfermaAvviso,
  testoEsitoAvviso,
  puoAvvisare,
  ordineDaIndirizzo,
  paginaSenzaCodice,
  prezzoFinale,
  prezzoTesto,
  primoGiornoStorico,
  proposteInviateTesto,
  quandoPropostaTesto,
  risolviCodice,
  ruoloDaRisposta,
  UNITA_PREZZO,
  base64DaByte,
  bordiCartellino,
  fotoAccettabile,
  idsDaSegnare,
  LATO_BANCO,
  LATO_STORIA,
  MAX_BYTE_FOTO,
  MAX_CARTELLINI,
  MAX_STORIE,
  MAX_TESTO_STORIA,
  POSIZIONI_BANCO,
  appiattisciBanco,
  eAnta,
  nomeFoto,
  anteLibere,
  prossimaAnta,
  posizioneCartellino,
  prodottiDaPosare,
  prossimaCompressione,
  senzaExif,
  provenienzaDaTesto,
  puoPubblicare,
  puoScrivereContenuti,
  QUALITA_FOTO,
  ridimensiona,
  scadenzaStoria,
  testoScadenza,
  unaAllaVolta,
  vistaCartellino,
} from "./api.js";
import {
  apriPreparazione,
  avviaDipendente,
  azzeraNotifiche,
  disiscriviTelefono,
  h,
  icona,
  impostaNegozio,
  modalitaTesto,
  occupato,
  oggiRoma,
  quandoTesto,
  riquadroNotifiche,
  riquadroOra,
  SVG,
  targa,
  testa,
  toast,
} from "./prepara.js";

// ------------------------------------------------------------------ ambiente
const qs = new URLSearchParams(location.search);
const LOCALE = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const API_LOCALE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// ?api= vale solo con la pagina servita in locale e verso un server locale: il codice non esce mai altrove
const apiParam = LOCALE ? qs.get("api") : null;
const BASE = apiParam && API_LOCALE.test(apiParam) ? apiParam : BASE_PRODUZIONE;
const CODICE_SESSIONE = "baronessa.banco"; // chiave del codice nel deposito del telefono
const NEGOZIO_SESSIONE = "baronessa.banco.negozio"; // negozio scelto dal supervisore
const SEMPLICE = "baronessa.semplice";

function leggiLocale(k) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function scriviLocale(k, v) {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    // memoria vietata: vale per questa visita
  }
}
if (qs.get("semplice") === "1") scriviLocale(SEMPLICE, "1");
if (qs.get("semplice") === "0") scriviLocale(SEMPLICE, null);
document.body.classList.toggle("semplice", leggiLocale(SEMPLICE) === "1" || qs.get("semplice") === "1");

function depositoLocale() {
  try {
    return localStorage;
  } catch {
    return undefined; // accesso vietato: il codice vale finché la pagina resta aperta
  }
}
const deposito = creaDepositoCodice(depositoLocale(), CODICE_SESSIONE);
const depositoNegozio = creaDepositoCodice(depositoLocale(), NEGOZIO_SESSIONE);
/** Codice dal frammento #k= (poi tolto dall'indirizzo, e sovrascrive quello salvato) oppure quello salvato sul telefono. */
function leggiCodice() {
  const hash = location.hash;
  if (/[#&]k=/.test(hash)) history.replaceState(null, "", location.pathname + location.search);
  return risolviCodice(hash, deposito);
}
function dimenticaCodice() {
  deposito.cancella();
  depositoNegozio.cancella();
}

const main = document.getElementById("schermo");
const basso = document.getElementById("basso");
const hashIniziale = location.hash; // prima che leggiCodice lo tolga: dice se il link portava un codice
const codice = leggiCodice();
// l'ordine della notifica toccata: si legge una volta e si toglie subito dall'indirizzo, così ricaricando la pagina non
// si torna lì; resta in memoria finché il banco non è partito (anche dopo «Non c'è rete» e «Riprovi»)
let ordineDaAprire = ordineDaIndirizzo(location.search);
if (qs.has("ordine")) {
  const resto = new URLSearchParams(location.search);
  resto.delete("ordine");
  const s = resto.toString();
  history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
}
// solo per le notifiche: niente cache, e il file del service worker si rilegge sempre dalla rete
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js", { scope: "./", updateViaCache: "none" }).catch(() => {});
  // notifica toccata con il banco già aperto: sw.js manda l'indirizzo dell'ordine e la pagina ci va da sola
  navigator.serviceWorker.addEventListener("message", (e) => {
    const url = indirizzoOrdineDaMessaggio(e.data, location.href);
    if (url) location.assign(url);
  });
  navigator.serviceWorker.startMessages?.();
}
// cresce a ogni cambio di negozio: una risposta partita prima del cambio non arriva più alla pagina (resta in sospeso),
// così nessun dato o messaggio di un negozio finisce sotto il nome dell'altro
let epoca = 0;
const api = custodita(crea({ base: BASE, chiave: codice ?? "", fetch: (u, i) => fetch(u, i) }));
function custodita(grezza) {
  const fuori = {};
  for (const [nome, fn] of Object.entries(grezza)) {
    fuori[nome] = nome === "scegliNegozio" ? fn : (...arg) => {
      const e = epoca;
      return fn(...arg).then((r) => (e === epoca ? r : new Promise(() => {})));
    };
  }
  return fuori;
}
let fermato = false; // dopo «Esci da questo telefono» nessun aggiornamento ridisegna la pagina
const ctx = { api, main, basso, esci: () => esciDaQuestoTelefono(), fermato: () => fermato };

// chi apre il banco (da /p/chi) e il negozio su cui lavora
let chi = null;
let ruolo = "nessuno";
let negozioId = null;
const nomeDi = (id) => nomeBreve((chi?.negozi ?? []).find((n) => n.id === id)?.nome ?? chi?.negozio?.nome ?? "");

// ------------------------------------------------------------------ pagine di sbarramento
function muro(...figli) {
  main.className = "senza-tab";
  basso.replaceChildren();
  togliBarraNegozi();
  main.replaceChildren(h("section", { class: "muro entra" }, targa(), ...figli));
}
/** Il server ha rifiutato il codice, o si esce da questo telefono: il codice salvato si cancella prima di avvisare. */
function linkNonValido() {
  dimenticaCodice();
  mostraLinkNonValido();
}
function mostraLinkNonValido() {
  fermato = true;
  if (giro) clearInterval(giro);
  document.title = "Link non valido";
  muro(
    h("h1", {}, "Link non valido"),
    h("p", {}, "Questo link non apre il banco. Chieda al titolare il link giusto."),
    moduloIncolla(),
  );
}
/** Nessun codice sul telefono e nessuno nell'indirizzo (prima apertura, anche dall'icona della schermata Home). */
function mostraPrimoAvvio() {
  fermato = true;
  document.title = "Entri nel banco";
  muro(
    h("h1", {}, "Entri nel banco"),
    h("p", {}, "Incolli qui il link del banco che ha ricevuto: serve una volta sola su questo telefono."),
    moduloIncolla(),
  );
}
/**
 * Campo per incollare il link intero del banco (dall'icona della schermata Home il banco si apre senza `#k=`). Il codice
 * si ricava con risolviCodice, si salva e si ricarica; il campo si svuota subito e il codice non va mai a schermo né nei log.
 */
function moduloIncolla() {
  const campo = h("input", {
    id: "link-banco",
    type: "text",
    autocomplete: "off",
    autocapitalize: "off",
    autocorrect: "off",
    spellcheck: "false",
    inputmode: "url",
    enterkeyhint: "go",
    placeholder: "Il link che inizia con https://",
  });
  const errore = h("p", { class: "errore-box", role: "alert", hidden: true });
  const entra = (e) => {
    e.preventDefault();
    const testo = campo.value;
    campo.value = "";
    if (!codiceDaLink(testo, deposito)) {
      errore.hidden = false;
      errore.textContent = "Questo non è il link del banco. Copi il link intero dal messaggio, con la parte finale #k=.";
      campo.focus();
      return;
    }
    location.reload();
  };
  return h("form", { class: "incolla", onsubmit: entra, autocomplete: "off" },
    h("label", { for: "link-banco" }, "Incolli qui il link del banco"),
    h("div", { class: "fila" }, campo, h("button", { class: "pill lime", type: "submit" }, "Entri")),
    h("p", { class: "spiega" }, "Lo trova nel messaggio con cui l'ha ricevuto."),
    errore,
  );
}
/** «Esci da questo telefono»: prima toglie le notifiche (senza mai bloccare l'uscita), poi dimentica il codice. */
let uscendo = false;
async function esciDaQuestoTelefono() {
  if (uscendo || fermato) return;
  uscendo = true;
  await disiscriviTelefono(api);
  linkNonValido();
}
function senzaRete(errore, riprova = avvia) {
  muro(
    h("h1", {}, "Non c'è rete"),
    h("p", {}, errore),
    h("button", { class: "pill lime", onclick: () => riprova() }, "Riprovi"),
  );
}
/** Risposta di errore all'avvio: rete o server giù → si riprova; codice rifiutato → si cancella; altro → muro. */
function erroreAvvio(r, riprova = avvia) {
  if (r.stato === 0 || r.stato >= 500) return senzaRete(r.errore, riprova);
  if (codiceRifiutato(r.stato)) return linkNonValido();
  return mostraLinkNonValido();
}

// ------------------------------------------------------------------ negozio del supervisore
const barraNegozi = h("nav", { class: "negozi", "aria-label": "Negozio su cui lavora" });

/** Barra in alto, solo per il supervisore dentro un negozio: il negozio attuale acceso, l'altro a un tocco. */
function disegnaBarraNegozi() {
  if (ruolo !== "supervisore" || !negozioId || fermato) return togliBarraNegozi();
  const voce = (n) => {
    const qui = n.id === negozioId;
    return h("button", {
      class: qui ? "on" : "",
      "aria-pressed": qui ? "true" : "false",
      // dentro «Prepara» non si cambia negozio: prima si torna indietro
      disabled: !qui && T.prep,
      onclick: () => cambiaNegozio(n.id),
    }, n.acceso ? nomeBreve(n.nome) : `${nomeBreve(n.nome)} · spento`);
  };
  barraNegozi.replaceChildren(
    h("small", {}, "Negozio"),
    h("div", { class: "seg", role: "group", "aria-label": "Scelga il negozio" }, (chi?.negozi ?? []).map(voce)),
  );
  if (!barraNegozi.isConnected) main.before(barraNegozi);
  document.body.classList.add("con-negozi");
}
function togliBarraNegozi() {
  barraNegozi.remove();
  document.body.classList.remove("con-negozi");
}

/** Supervisore senza negozio scelto (o con uno che non c'è più): la pagina «Scelga il negozio». */
function sceltaNegozio() {
  document.title = "Scelga il negozio";
  const negozi = chi?.negozi ?? [];
  muro(
    h("h1", {}, "Scelga il negozio"),
    h("p", {}, "Il banco lavora su un negozio alla volta. Potrà cambiarlo quando vuole dalla barra in alto."),
    h("div", { class: "scelta" },
      negozi.length
        ? negozi.map((n) =>
          h("button", { class: "pill lime", onclick: () => cambiaNegozio(n.id) },
            nomeBreve(n.nome), n.acceso ? null : h("small", {}, "spento: i clienti non lo vedono")))
        : h("p", {}, "Nessun negozio in archivio."),
    ),
    h("button", { class: "pill esci", onclick: () => esciDaQuestoTelefono() }, "Esci da questo telefono"),
  );
}

/** Il supervisore passa a un altro negozio: si ricorda sul telefono, si azzera tutto e si ricarica da capo. La barra in alto
 * (e il nome sotto ogni titolo) dice dove si è: nessun messaggio che la copra. */
function cambiaNegozio(id) {
  if (fermato || id === negozioId) return;
  epoca += 1;
  depositoNegozio.salva(id);
  azzera();
  azzeraNotifiche();
  // i messaggi dell'altro negozio non restano a schermo
  document.getElementById("sovra")?.replaceChildren();
  return entraNegozio(id);
}

/** Supervisore: apre le pagine del titolare sul negozio `id` (da qui ogni chiamata porta x-app-negozio). */
async function entraNegozio(id) {
  api.scegliNegozio(id);
  negozioId = id;
  const nome = nomeDi(id);
  impostaNegozio(nome);
  muro(h("p", {}, `Un momento... apro ${nome}.`));
  const t = await api.oggi();
  if (!t.ok && (t.stato === 400 || t.stato === 404)) {
    // il negozio salvato non vale più: si torna alla scelta
    depositoNegozio.cancella();
    negozioId = null;
    return sceltaNegozio();
  }
  if (!t.ok) return erroreAvvio(t, () => entraNegozio(id));
  T.oggi = t.dati;
  document.title = `Banco ${nome}`;
  avviaTitolare();
}

// ------------------------------------------------------------------ formati
const plurale = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
function giornoTesto(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data ?? "")) return "";
  const [a, m, g] = data.split("-").map(Number);
  return `${GIORNI[new Date(Date.UTC(a, m - 1, g)).getUTCDay()]} ${g} ${MESI[m - 1]}`;
}
function oraTesto(iso) {
  return new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}
const FOTO = { "cachi-vaniglia": "img/cachi.webp", castagne: "img/castagne.webp", melagrana: "img/melagrana.webp", zucca: "img/zucca.webp", basilico: "img/basilico.webp" };
const senzaAccenti = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function classeCategoria(c) {
  const x = senzaAccenti(c ?? "");
  if (x.startsWith("frutta")) return "c-frutta";
  if (x.startsWith("erbe")) return "c-erbe";
  return "";
}
function iniziali(nome) {
  const p = String(nome ?? "").split(/\s+/).map((x) => x.replace(/[^\p{L}]/gu, "")).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase() || "?";
}
const soloCifre = (t) => String(t ?? "").replace(/\D/g, "");

const ETICHETTA = { inviato: "Nuovo", in_preparazione: "In preparazione", pronto: "Pronto", in_consegna: "In consegna", annullato: "Annullato" };
const DA_PREPARARE = ["inviato", "in_preparazione"];
const GIRO = ["pronto", "in_consegna"];
const SEGMENTI = { prep: DA_PREPARARE, giro: GIRO, fatti: ["consegnato", "annullato"] };

// ------------------------------------------------------------------ stato del titolare
function statoIniziale() {
  return {
    tab: "oggi",
    oggi: null,
    ordini: [],
    prodotti: null,
    seg: "prep",
    segProd: "tutti",
    filtroProd: "",
    conferma: null, // { id, tipo: "annulla" | "riapri" } dell'ordine di cui si chiede conferma
    verifica: null, // { chiave, clienteId, nome, anteprima } riquadro «Numero verificato» aperto (chiave: id ordine o "cli:" + id cliente)
    inCorso: new Set(), // ordini o prodotti con una richiesta in corso
    mod: null, // { id, testo } prezzo in modifica
    pausaTesto: null,
    chiusureTesto: null, // date di chiusura in modifica (testo del campo)
    cli: { q: "", elenco: null, scelto: null, codice: null, errore: null, ordini: null, erroreOrdini: null },
    // «Fatti» di un giorno passato: giorno null = oggi (allora valgono gli ordini del giro dei 30 secondi)
    storico: { giorno: null, ordini: null, errore: null },
    aperto: null, // id dell'ordine chiuso di cui si guarda il dettaglio (Fatti o scheda del cliente)
    prep: false,
    evidenzia: null, // id dell'ordine aperto dalla notifica, evidenziato in «Ordini»
    // «Avvisa i clienti»: anteprima del server, conferma aperta, idInvio (creato alla conferma, riusato a ogni ripetizione)
    avviso: { anteprima: null, errore: null, conferma: false, idInvio: null, firma: null, esito: null },
    // proposte di prezzo ricevute: quelle in attesa dal server più quelle appena decise, che mostrano l'esito
    proposte: [],
    // tutti i prodotti del negozio come li manda il server (anche quelli tolti dalla vendita): i nomi dei cartellini
    prodottiTutti: null,
    neg: statoNegozio(),
  };
}
const T = statoIniziale();
/** Tutto da capo (cambio di negozio): niente di un negozio resta nella pagina dell'altro. */
function azzera() {
  Object.assign(T, statoIniziale());
  clearTimeout(attesaRicerca);
}

async function caricaOggi() {
  const r = await api.oggi();
  if (r.ok) T.oggi = r.dati;
  else toast(r.errore);
  if (r.ok) await caricaProposte();
  return r.ok;
}
/** Una proposta è in corso di decisione: il giro dei 30 secondi non tocca l'elenco finché non torna la risposta. */
const decidendo = () => [...T.inCorso].some((k) => k.startsWith("proposta-"));
/** Numero arancione: le proposte a schermo ancora da decidere. */
const contaProposte = () => {
  if (T.oggi) T.oggi.proposte = T.proposte.filter((p) => !p.esito).length;
};
/**
 * Le proposte si chiedono solo se «Oggi» ne conta; quelle appena decise restano a schermo con l'esito. Durante una
 * decisione non si legge nulla (e una risposta arrivata nel frattempo si scarta): l'esito va sull'elenco che si vede.
 */
async function caricaProposte() {
  if (decidendo()) return;
  if (!T.oggi?.proposte) {
    T.proposte = T.proposte.filter((p) => p.esito);
    return;
  }
  const r = await api.proposte();
  if (!r.ok || decidendo()) return;
  const decise = T.proposte.filter((p) => p.esito);
  T.proposte = [...decise, ...r.dati.proposte.filter((p) => !decise.some((x) => x.id === p.id))];
  contaProposte(); // l'elenco è più fresco del conteggio di /t/oggi letto prima
}
/**
 * L'anteprima di «Avvisa i clienti». Un'anteprima con un'altra notifica di quella per cui c'è un idInvio ne vuole uno nuovo;
 * con la stessa lo tiene, così una ripetizione dopo un errore di rete non rimanda.
 */
async function caricaAvviso() {
  const A = T.avviso;
  // il supervisore dentro l'altro negozio non vede «Avvisa i clienti» (il server risponderebbe 403)
  if (altroNegozio(ruolo, negozioId)) {
    A.anteprima = null;
    A.errore = null;
    return true;
  }
  const r = await api.anteprimaAvviso();
  if (r.ok) {
    A.anteprima = r.dati;
    A.errore = null;
    if (A.idInvio && A.firma !== (r.dati.firma ?? null)) A.idInvio = null;
  } else {
    A.anteprima = null;
    A.errore = r.errore;
  }
  return r.ok;
}
async function caricaOrdini() {
  const r = await api.ordini();
  if (r.ok) T.ordini = r.dati.ordini;
  else toast(r.errore);
  return r.ok;
}
/** Prodotti in vendita più quelli ancora senza prezzo (in cima: un negozio nuovo parte così e il titolare li prezza). */
function ordinaProdotti(v) {
  const visibili = v.filter((p) => p.attivo || p.prezzoCent === null);
  return [...visibili.filter((p) => p.prezzoCent === null), ...visibili.filter((p) => p.prezzoCent !== null)];
}
async function caricaProdotti() {
  const r = await api.prodotti();
  if (r.ok) {
    T.prodottiTutti = r.dati.prodotti;
    T.prodotti = ordinaProdotti(r.dati.prodotti);
  } else toast(r.errore);
}

// ------------------------------------------------------------------ disegno
function disegna() {
  if (T.prep || fermato) return;
  main.className = "";
  const viste = { oggi, ordini, prodotti, clienti, negozio };
  main.replaceChildren(...viste[T.tab]().filter(Boolean)); // un null diventerebbe la scritta «null»
  basso.replaceChildren(barra());
  disegnaBarraNegozi();
}

const ICONE = {
  oggi: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
  ordini: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  prodotti: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19l8-8"/></svg>',
  clienti: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  negozio: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6c0 1.7-1.3 3-3 3s-3-1.3-3-3c0 1.7-1.3 3-3 3s-3-1.3-3-3c0 1.7-1.3 3-3 3s-3-1.3-3-3z"/><path d="M10 20v-5h4v5"/></svg>',
};

function barra() {
  const daFare = T.ordini.filter((o) => DA_PREPARARE.includes(o.stato)).length;
  const voce = (id, nome, badge) =>
    h("button", { class: T.tab === id ? "on" : "", "aria-current": T.tab === id ? "page" : null, onclick: () => cambiaTab(id) },
      h("i", {}, icona(ICONE[id])), nome, badge ? h("em", {}, String(badge)) : null);
  return h("nav", { class: "tab", "aria-label": "Sezioni" },
    voce("oggi", "Oggi", T.oggi?.proposte), voce("ordini", "Ordini", daFare), voce("prodotti", "Prodotti"), voce("clienti", "Clienti"),
    puoScrivereContenuti(ruolo, negozioId) ? voce("negozio", "Negozio", T.neg.dati?.richiesteNuove) : null);
}

async function cambiaTab(id) {
  T.tab = id;
  T.conferma = null;
  T.verifica = null;
  T.mod = null;
  T.aperto = null;
  T.evidenzia = null;
  T.proposte = T.proposte.filter((p) => !p.esito); // l'esito si vede finché non si cambia pagina
  T.neg.posa = null;
  T.neg.scelto = null;
  T.neg.conferma = null;
  disegna();
  window.scrollTo(0, 0);
  if (id === "oggi") {
    T.avviso.esito = null;
    T.avviso.conferma = false;
    await Promise.all([caricaOggi(), caricaOrdini(), caricaAvviso()]);
  }
  if (id === "ordini") await Promise.all([caricaOrdini(), caricaStorico()]);
  if (id === "prodotti" && !T.prodotti) await caricaProdotti();
  if (id === "negozio") {
    await Promise.all([caricaNegozio(), T.prodottiTutti ? null : caricaProdotti()]);
    if (T.neg.parte === "richieste") await caricaRichieste();
  }
  if (T.tab === id && !occupato(main)) disegna();
}

// ------------------------------------------------------------------ Oggi
function oggi() {
  const g = T.oggi;
  if (!g) return [h("p", { class: "muro" }, "Un momento...")];
  const testoPausa = T.pausaTesto ?? g.pausaMessaggio ?? "";
  const campo = h("input", {
    id: "pausa-msg",
    type: "text",
    maxlength: "200",
    value: testoPausa,
    placeholder: "Torniamo alle 16:30",
    autocomplete: "off",
    oninput: (e) => (T.pausaTesto = e.target.value),
  });
  const campoChiusure = h("input", {
    id: "chiusure",
    type: "text",
    maxlength: "2000",
    value: T.chiusureTesto ?? (g.chiusure ?? []).join(", "),
    placeholder: "2026-12-25, 2026-12-26",
    autocomplete: "off",
    oninput: (e) => (T.chiusureTesto = e.target.value),
  });
  return [
    h("header", { class: "testa" },
      targa(),
      h("div", { class: "destra" },
        h("div", { class: "ruolo" }, ruolo === "supervisore" ? "Supervisore" : "Area titolare"),
        h("div", { class: "negozio" }, nomeDi(negozioId)),
        h("div", { class: "giorno" }, giornoTesto(g.data))),
    ),
    h("img", { class: "frutto sfoc", src: "img/melagrana.webp", alt: "", style: "width:140px;right:-60px;top:330px;transform:rotate(18deg)" }),
    h("section", { class: "corpo entra" },
      riquadroProposte(),
      h("div", { class: "incasso" },
        h("small", {}, "Da incassare"),
        h("b", {}, formatoPrezzo(g.daIncassareCent)),
        h("span", {}, `${plurale(g.consegne, "consegna", "consegne")} · già incassati ${formatoPrezzo(g.incassatoCent)}`),
      ),
      h("div", { class: "tre" },
        h("div", { class: "vetro" }, h("b", {}, String(g.daPreparare)), h("span", {}, "ordini da preparare")),
        h("div", { class: "vetro" }, h("b", {}, String(g.pronti)), h("span", {}, "pronti per il giro")),
        h("div", { class: "vetro" }, h("b", { style: "color:var(--lime2)" }, String(g.ordiniSettimana)), h("span", {}, "ordini questa settimana")),
      ),
      g.avvisiNonInviati > 0
        ? h("div", { class: "sugg", role: "alert" },
          h("small", {}, "Avviso Telegram"),
          h("h4", {}, g.avvisiNonInviati === 1 ? "1 ordine senza avviso" : `${g.avvisiNonInviati} ordini senza avviso`),
          h("p", {}, "Il messaggio su Telegram non è partito. Gli ordini sono comunque arrivati: li trova in Ordini."),
          h("div", { class: "bt" }, h("button", { class: "pill", style: "background:#fff;color:#c2470f", onclick: () => cambiaTab("ordini") }, "Apra gli ordini")),
        )
        : null,
      riquadroAvvisa(),
      riquadroNotifiche(api, { altroNegozio: altroNegozio(ruolo, negozioId) }),
      h("button", {
        class: g.pausa ? "rigav in-pausa" : "rigav vetro",
        role: "switch",
        "aria-checked": g.pausa ? "false" : "true",
        disabled: T.inCorso.has("pausa"),
        onclick: () => salvaPausa(!g.pausa, campo.value),
      },
        h("span", { class: "txt" },
          h("strong", {}, g.pausa ? "Ordini in pausa" : "Ordini aperti"),
          h("span", {}, g.pausa ? "I clienti vedono il messaggio e non possono ordinare. Tocchi per riaprire." : "Metta in pausa quando il negozio è pieno"),
        ),
        h("span", { class: g.pausa ? "leva no" : "leva", "aria-hidden": "true" }),
      ),
      h("div", { class: "pausa vetro" },
        h("label", { for: "pausa-msg" }, "Messaggio della pausa"),
        h("div", { class: "fila" },
          campo,
          h("button", { class: "pill lime", disabled: T.inCorso.has("pausa"), onclick: () => salvaPausa(g.pausa, campo.value) }, "Salvi"),
        ),
      ),
      h("div", { class: "pausa vetro" },
        h("label", { for: "chiusure" }, "Giorni di chiusura"),
        h("div", { class: "fila" },
          campoChiusure,
          h("button", { class: "pill lime", disabled: T.inCorso.has("chiusure"), onclick: () => salvaChiusure(campoChiusure.value) }, "Salvi"),
        ),
        h("p", { class: "spiega" }, "Date anno-mese-giorno separate da virgola. In quei giorni i clienti non possono scegliere consegna o ritiro."),
      ),
      h("button", { class: "pill esci", onclick: () => esciDaQuestoTelefono() }, "Esci da questo telefono"),
    ),
  ];
}

/** In cima a «Oggi», solo se ce ne sono: le proposte degli altri negozi, con Accetta e Rifiuta. */
function riquadroProposte() {
  if (T.proposte.length === 0) return null;
  const daDecidere = T.proposte.filter((p) => !p.esito).length;
  return h("div", { class: "proposte vetro", role: "region", "aria-label": "Proposte di prezzo" },
    h("div", { class: "kicker" }, "Proposte di prezzo", daDecidere ? h("span", { class: "conta" }, String(daDecidere)) : null),
    ...T.proposte.map(schedaProposta));
}

/** Riquadro «Avvisa i clienti» di «Oggi» (solo titolare): la notifica come la vedrà il cliente, quanti la ricevono, il tasto. */
function riquadroAvvisa() {
  if (altroNegozio(ruolo, negozioId)) return null;
  const A = T.avviso;
  const inInvio = T.inCorso.has("avviso");
  const n = A.anteprima?.destinatari ?? 0;
  const corpo = [];
  if (A.errore) {
    corpo.push(h("p", { class: "riga", role: "status" }, A.errore));
  } else if (!A.anteprima) {
    corpo.push(h("p", { class: "riga" }, "Un momento..."));
  } else if (!A.anteprima.notifica) {
    corpo.push(h("p", { class: "riga" }, "Oggi non ci sono offerte né arrivi da segnalare."));
  } else {
    corpo.push(
      h("div", { class: "prop" },
        h("strong", { class: "nome" }, A.anteprima.notifica.titolo),
        h("p", { class: "riga" }, A.anteprima.notifica.testo)),
      h("p", { class: "riga" }, testoDestinatari(A.anteprima)),
    );
  }
  if (A.esito) corpo.push(h("p", { class: A.esito.ok ? "esito" : "esito no", role: "status" }, A.esito.testo));
  if (A.conferma && puoAvvisare(A.anteprima)) {
    const t = testoConfermaAvviso(n);
    corpo.push(h("div", { class: "conferma", role: "alertdialog", "aria-label": "Conferma avviso ai clienti" },
      h("p", {}, t.testo),
      h("div", { class: "bt" },
        h("button", { class: "pill scura", disabled: inInvio, onclick: () => mandaAvviso() }, t.si),
        h("button", { class: "pill chiara", disabled: inInvio, onclick: () => { T.avviso.conferma = false; disegna(); } }, t.no),
      ),
    ));
  } else {
    corpo.push(h("div", { class: "bt" },
      h("button", { class: "pill lime", disabled: !puoAvvisare(A.anteprima) || inInvio, onclick: () => chiediAvviso() }, n > 0 ? `Avvisa ${plurale(n, "cliente", "clienti")}` : "Avvisa i clienti"),
    ));
  }
  return h("div", { class: "proposte vetro", role: "region", "aria-label": "Avvisa i clienti" },
    h("div", { class: "kicker" }, "Avvisa i clienti"), ...corpo);
}

/** Tocco su «Avvisa N clienti»: apre la conferma e crea l'idInvio (una volta per notifica: i tocchi dopo lo riusano). */
function chiediAvviso() {
  const A = T.avviso;
  if (!puoAvvisare(A.anteprima) || T.inCorso.has("avviso")) return;
  A.idInvio ??= crypto.randomUUID();
  A.firma = A.anteprima.firma ?? null; // la firma del server: col «Sì, manda» parte solo questa notifica
  A.conferma = true;
  A.esito = null;
  disegna();
}

/** «Sì, manda»: un solo invio alla volta, sempre con lo stesso idInvio finché l'invio non riesce. */
async function mandaAvviso() {
  const A = T.avviso;
  if (T.inCorso.has("avviso")) return;
  if (!A.idInvio) return;
  T.inCorso.add("avviso");
  disegna();
  const r = await api.avvisaClienti(A.idInvio, A.firma);
  T.inCorso.delete("avviso");
  if (r.ok) {
    A.esito = { ok: true, testo: testoEsitoAvviso(r.dati) };
    A.conferma = false;
    A.idInvio = null;
    A.firma = null;
  } else if (r.stato === 0 || r.stato >= 500) {
    // rete o server: la conferma resta aperta e un nuovo tocco riusa lo stesso idInvio
    A.esito = { ok: false, testo: r.errore };
  } else {
    // rifiutato (per esempio 409: nel frattempo non c'è più nulla da segnalare, o le offerte sono cambiate): il
    // messaggio del server resta e l'anteprima si ricarica qui sotto, da riconfermare con un nuovo idInvio
    A.esito = { ok: false, testo: r.errore };
    A.conferma = false;
    A.idInvio = null;
    A.firma = null;
  }
  await caricaAvviso();
  disegna();
}

function schedaProposta(p) {
  if (p.esito) return h("div", { class: "prop" }, h("p", { class: p.esito.ok ? "esito" : "esito no", role: "status" }, p.esito.testo));
  const loro = nomeBreve(p.daNegozio);
  const occupata = T.inCorso.has(`proposta-${p.id}`);
  return h("div", { class: "prop" },
    h("strong", { class: "nome" }, p.nome),
    h("p", { class: "riga" }, `${loro} ha cambiato il prezzo ${quandoPropostaTesto(p.creata, T.oggi?.data ?? oggiRoma())}`),
    h("div", { class: "prezzi" },
      h("div", { class: "pz" }, h("small", {}, "Qui ora"), h("b", {}, p.prezzoQuiCent === null ? "senza" : formatoPrezzo(p.prezzoQuiCent))),
      h("span", { class: "freccia", "aria-hidden": "true" }, "→"),
      h("div", { class: "pz nuovo" }, h("small", {}, loro), h("b", {}, formatoPrezzo(p.prezzoCent))),
    ),
    h("div", { class: "bt" },
      h("button", { class: "pill lime", disabled: occupata, onclick: () => decidiProposta(p, true) }, `Accetta ${formatoPrezzo(p.prezzoCent)}`),
      h("button", { class: "pill chiara", disabled: occupata, onclick: () => decidiProposta(p, false) }, "Rifiuta"),
    ),
  );
}

async function decidiProposta(p, accetta) {
  const k = `proposta-${p.id}`;
  if (T.inCorso.has(k)) return;
  T.inCorso.add(k);
  disegna();
  const r = await api.proposta(p.id, accetta);
  T.inCorso.delete(k);
  if (r.ok) {
    // sull'elenco di adesso, per id: quello che si è toccato può essere stato sostituito nel frattempo
    const esito = { ok: accetta, testo: esitoPropostaTesto(p, accetta, nomeDi(negozioId)) };
    const ora = T.proposte.find((x) => x.id === p.id);
    if (ora) ora.esito = esito;
    else T.proposte = [{ ...p, esito }, ...T.proposte];
    contaProposte();
    // prezzi ed etichette dei prodotti sono cambiati: l'elenco si ricarica alla prossima apertura
    T.prodotti = null;
  } else {
    toast(r.errore);
    // decisa da un altro telefono o non più valida: si rilegge
    if (r.stato === 404 || r.stato === 409) await caricaOggi();
  }
  disegna();
}

async function salvaChiusure(testo) {
  if (T.inCorso.has("chiusure")) return;
  T.inCorso.add("chiusure");
  disegna();
  const r = await api.chiusure(testo.trim());
  T.inCorso.delete("chiusure");
  if (r.ok) {
    T.oggi = { ...T.oggi, chiusure: r.dati.chiusure };
    T.chiusureTesto = null;
    toast(r.dati.chiusure.length ? "Giorni di chiusura salvati." : "Nessun giorno di chiusura.", "ok");
  } else {
    toast(r.errore);
  }
  disegna();
}

async function salvaPausa(pausa, messaggio) {
  if (T.inCorso.has("pausa")) return;
  T.inCorso.add("pausa");
  disegna();
  const r = await api.pausa(pausa, messaggio.trim());
  T.inCorso.delete("pausa");
  if (r.ok) {
    T.oggi = { ...T.oggi, ...r.dati };
    T.pausaTesto = null;
    toast(r.dati.pausa ? "Ordini in pausa." : "Ordini aperti.", "ok");
  } else {
    toast(r.errore);
  }
  disegna();
}

// ------------------------------------------------------------------ Ordini
function ordini() {
  const oggiData = T.oggi?.data ?? oggiRoma();
  const giorno = T.storico.giorno ?? oggiData;
  const passato = giorno !== oggiData;
  const fatti = () => chiusiDelGiorno(passato ? T.storico.ordini ?? [] : T.ordini, giorno, oggiData);
  const conta = (id) => id === "fatti" ? fatti().length : T.ordini.filter((o) => SEGMENTI[id].includes(o.stato)).length;
  const seg = (id, nome) =>
    h("button", { class: T.seg === id ? "on" : "", "aria-pressed": T.seg === id ? "true" : "false", onclick: () => { T.seg = id; T.conferma = null; T.verifica = null; T.aperto = null; T.evidenzia = null; disegna(); } },
      `${nome} · ${conta(id)}`);
  const elenco = T.seg === "fatti" ? fatti() : T.ordini.filter((o) => SEGMENTI[T.seg].includes(o.stato));
  const vuoto = { prep: "Nessun ordine da preparare.", giro: "Nessun ordine pronto o in giro.", fatti: "Nessun ordine chiuso oggi." };
  let corpo;
  if (T.seg === "fatti" && passato && T.storico.errore) corpo = h("p", { class: "errore-box" }, T.storico.errore);
  else if (T.seg === "fatti" && passato && !T.storico.ordini) corpo = h("p", { class: "vuoto-msg" }, "Un momento...");
  else if (elenco.length) corpo = elenco.map(schedaOrdine);
  else if (T.seg === "fatti" && passato) corpo = h("p", { class: "vuoto-msg" }, `Nessun ordine chiuso ${giornoTesto(giorno)}.`);
  else corpo = h("p", { class: "vuoto-msg" }, `${vuoto[T.seg]} L'elenco si aggiorna da solo.`);
  return [
    testa("Ordini", () => cambiaTab("oggi")),
    h("div", { class: "seg", role: "group", "aria-label": "Gruppi di ordini" }, seg("prep", "Da preparare"), seg("giro", "Giro"), seg("fatti", "Fatti")),
    h("section", { class: "foglio" },
      h("div", { class: "dentro" },
        T.seg === "fatti" ? sceltaGiorno(giorno, oggiData) : null,
        corpo,
      ),
    ),
  ];
}

/** Selettore del giorno del segmento «Fatti»: oggi di default, al massimo 365 giorni indietro. */
function sceltaGiorno(giorno, oggiData) {
  return h("div", { class: "giorno-storico" },
    h("label", { for: "giorno-fatti" }, "Giorno"),
    h("input", {
      id: "giorno-fatti",
      type: "date",
      value: giorno,
      min: primoGiornoStorico(oggiData),
      max: oggiData,
      onchange: (e) => scegliGiorno(e.target.value, oggiData),
    }),
    giorno !== oggiData ? h("button", { class: "pill chiara", onclick: () => scegliGiorno(oggiData, oggiData) }, "Oggi") : null,
  );
}

async function scegliGiorno(testo, oggiData) {
  const g = giornoStorico(testo, oggiData);
  if (!g) {
    toast("Scelga un giorno fra oggi e un anno fa.");
    disegna();
    return;
  }
  T.aperto = null;
  T.conferma = null;
  T.storico = { giorno: g === oggiData ? null : g, ordini: null, errore: null };
  disegna();
  if (g !== oggiData) await caricaStorico();
}

/** Ordini del giorno passato scelto in «Fatti» (la rotta del giro, con la data). */
async function caricaStorico() {
  const g = T.storico.giorno;
  if (!g) return;
  const r = await api.ordini(g);
  if (T.storico.giorno !== g) return; // nel frattempo ha scelto un altro giorno
  T.storico = r.ok ? { giorno: g, ordini: r.dati.ordini, errore: null } : { giorno: g, ordini: null, errore: r.errore };
  if (T.tab === "ordini" && !T.prep && !occupato(main)) disegna();
}

/** Etichetta «numero da verificare» (ordini e clienti provvisori); null se il profilo è vero. */
function etichettaDaVerificare(x) {
  const t = numeroDaVerificareTesto(x);
  return t ? h("span", { class: "stato-et giallo da-verificare" }, t) : null;
}

/** Etichetta dello stato di un ordine, come la vede il titolare. */
function etichettaStato(o) {
  if (o.stato === "consegnato") return o.modalita === "ritiro" ? "Ritirato" : "Consegnato";
  return ETICHETTA[o.stato] ?? o.stato;
}
const classeStato = (o) => o.stato === "annullato" ? "stato-et grigio" : DA_PREPARARE.includes(o.stato) ? "stato-et giallo" : "stato-et";

/**
 * Dettaglio di un ordine chiuso (solo titolare e supervisore): righe con chiesto, reale, esito e importo; consegna, totale
 * finale e incasso. Solo testo: nomi di prodotti e sostituti entrano con textContent.
 */
function dettaglio(o) {
  const det = dettaglioOrdine(o);
  const soldi = (c) => c === null ? "—" : formatoPrezzo(c);
  return h("div", { class: "dett", role: "region", "aria-label": `Dettaglio dell'ordine n. ${o.numero}` },
    etichettaDaVerificare(o),
    h("ul", {},
      det.righe.map((r) =>
        h("li", { class: r.esito === "Mancante" || r.esito === "Non preparata" ? "manca" : "" },
          h("div", { class: "r1" }, h("strong", {}, r.nome), h("b", {}, soldi(r.importoCent))),
          h("span", {}, [`chiesto ${r.chiesto}`, r.reale ? `vero ${r.reale}` : null].filter(Boolean).join(" · ")),
          h("em", {}, r.esito),
        )
      ),
    ),
    o.modalita === "consegna" ? h("div", { class: "fila-dett" }, h("span", {}, "Consegna"), h("b", {}, soldi(det.consegnaCent))) : null,
    h("div", { class: "fila-dett tot-dett" }, h("span", {}, "Totale finale"), h("b", {}, soldi(det.totaleFinaleCent))),
    h("p", { class: "inc-dett" }, det.incasso),
  );
}

/** Pulsante che apre o chiude il dettaglio di un ordine chiuso. */
function tastoDettaglio(o) {
  const aperto = T.aperto === o.id;
  return h("button", {
    class: "pill chiara",
    "aria-expanded": aperto ? "true" : "false",
    onclick: () => { T.aperto = aperto ? null : o.id; disegna(); },
  }, aperto ? "Chiuda il dettaglio" : "Dettaglio");
}

function puoIncassare(o) {
  const ammessi = o.modalita === "ritiro" ? ["pronto", "consegnato"] : ["in_consegna", "consegnato"];
  return !o.incassatoAlle && o.totaleFinaleCent !== null && ammessi.includes(o.stato);
}

function schedaOrdine(o) {
  const finale = o.totaleFinaleCent !== null && o.totaleFinaleCent !== undefined;
  const occupatoQui = T.inCorso.has(o.id);
  const info = [quandoTesto(o, T.oggi?.data ?? oggiRoma())];
  if (o.modalita === "consegna" && (o.indirizzo || o.comune)) info.push([o.indirizzo, o.comune].filter(Boolean).join(", "));
  info.push(o.pagamento === "pos" ? "paga con POS" : "paga in contanti");

  const etichetta = etichettaStato(o);
  const classeEt = classeStato(o);

  const az = [];
  const tasto = (testo, cls, fn) => h("button", { class: `pill ${cls}`, disabled: occupatoQui, onclick: fn }, testo);
  if (DA_PREPARARE.includes(o.stato)) az.push(tasto("Prepara", "scura", () => prepara(o)));
  if (o.stato === "pronto" && o.modalita === "consegna") az.push(tasto("Parte", "scura", () => azione(o, () => api.stato(o.id, "in_consegna"), `Ordine n. ${o.numero} in consegna.`)));
  if (o.stato === "pronto" && o.modalita === "ritiro") az.push(tasto("Ritirato", "scura", () => azione(o, () => api.stato(o.id, "consegnato"), `Ordine n. ${o.numero} ritirato.`)));
  if (o.stato === "in_consegna") az.push(tasto("Consegnato", "scura", () => azione(o, () => api.stato(o.id, "consegnato"), `Ordine n. ${o.numero} consegnato.`)));
  if (puoIncassare(o)) {
    az.push(tasto("Incassato contanti", "lime", () => azione(o, () => api.incasso(o.id, "contanti"), `Ordine n. ${o.numero} incassato in contanti.`)));
    az.push(tasto("Incassato POS", "lime", () => azione(o, () => api.incasso(o.id, "pos"), `Ordine n. ${o.numero} incassato con POS.`)));
  }
  // pesata sbagliata dopo «Ordine pronto»: si riapre finché non è incassato (il totale si ricalcola)
  if (o.stato === "pronto" && !o.incassatoAlle) az.push(tasto("Riapri la preparazione", "chiara", () => { T.conferma = { id: o.id, tipo: "riapri" }; T.verifica = null; disegna(); }));
  if (puoVerificare(o) && o.clienteId) az.push(tasto("Numero verificato", "chiara", () => chiediVerifica(o.id, o.clienteId, o.nome)));
  const tel = soloCifre(o.telefono);
  if (tel) az.push(h("a", { class: "pill chiara", href: `https://wa.me/${tel}`, target: "_blank", rel: "noopener noreferrer" }, "WhatsApp"));
  if (o.stato !== "consegnato" && o.stato !== "annullato") az.push(tasto("Annulla", "chiara", () => { T.conferma = { id: o.id, tipo: "annulla" }; T.verifica = null; disegna(); }));
  else az.push(tastoDettaglio(o));
  const chiede = T.conferma?.id === o.id ? T.conferma.tipo : null;

  let classe = o.stato === "annullato" ? "ord annullato" : "ord";
  if (T.evidenzia === o.id) classe += " evidenziato";
  return h("article", { class: classe, "aria-current": T.evidenzia === o.id ? "true" : null },
    h("div", { class: "su" },
      riquadroOra(o),
      h("div", { class: "chi" }, h("strong", {}, o.nome), h("span", {}, modalitaTesto(o))),
      h("div", { class: "tot" }, formatoPrezzo(finale ? o.totaleFinaleCent : o.totaleStimatoCent), h("small", {}, finale ? "finale" : "stimato")),
    ),
    h("p", { class: "info" }, info.join(" · ")),
    consegnaTesto(o) ? h("p", { class: "info" }, consegnaTesto(o)) : null,
    o.note ? h("p", { class: "nota" }, o.note) : null,
    h("span", { class: classeEt }, etichetta),
    etichettaDaVerificare(o),
    o.incassatoAlle
      ? h("span", { class: "stato-et", style: "margin-left:6px" }, `Incassato ${o.incassoMetodo === "pos" ? "con POS" : "in contanti"} alle ${oraTesto(o.incassatoAlle)}`)
      : null,
    az.length ? h("div", { class: "az" }, az) : null,
    T.aperto === o.id && (o.stato === "consegnato" || o.stato === "annullato") ? dettaglio(o) : null,
    chiede === "annulla"
      ? h("div", { class: "conferma", role: "alertdialog", "aria-label": "Conferma annullamento" },
        h("p", {}, `Vuole annullare l'ordine n. ${o.numero} di ${o.nome}? Il cliente lo vedrà annullato.`),
        h("div", { class: "bt" },
          h("button", { class: "pill arancio", disabled: occupatoQui, onclick: () => azione(o, () => api.stato(o.id, "annullato"), `Ordine n. ${o.numero} annullato.`) }, "Sì, annulli"),
          h("button", { class: "pill chiara", onclick: () => { T.conferma = null; disegna(); } }, "No, lo tenga"),
        ),
      )
      : null,
    riquadroVerifica(o.id, occupatoQui),
    chiede === "riapri"
      ? h("div", { class: "conferma", role: "alertdialog", "aria-label": "Conferma riapertura" },
        h("p", {}, `Riaprire la preparazione dell'ordine n. ${o.numero}? Il totale finale si ricalcola quando torna pronto.`),
        h("div", { class: "bt" },
          h("button", { class: "pill scura", disabled: occupatoQui, onclick: () => azione(o, () => api.stato(o.id, "in_preparazione"), `Ordine n. ${o.numero} di nuovo in preparazione.`) }, "Sì, riapra"),
          h("button", { class: "pill chiara", onclick: () => { T.conferma = null; disegna(); } }, "No, lo lasci"),
        ),
      )
      : null,
  );
}

/** Esegue un'azione su un ordine; dopo, si rileggono ordini e numeri di Oggi (anche dopo un 409). */
async function azione(o, chiamata, fatto) {
  if (T.inCorso.has(o.id)) return;
  T.inCorso.add(o.id);
  disegna();
  const r = await chiamata();
  T.inCorso.delete(o.id);
  T.conferma = null;
  if (r.ok) toast(fatto, "ok");
  else toast(r.errore);
  await Promise.all([caricaOrdini(), caricaOggi(), caricaStorico()]);
  disegna();
}

/** Il riquadro di conferma di «Numero verificato», se è aperto per questa chiave (ordine o scheda cliente). */
function riquadroVerifica(chiave, occupato) {
  const V = T.verifica;
  if (!V || V.chiave !== chiave) return null;
  const t = testoConfermaVerifica(V.anteprima, V.nome);
  return h("div", { class: "conferma", role: "alertdialog", "aria-label": "Conferma numero verificato" },
    h("p", {}, t.testo),
    h("div", { class: "bt" },
      h("button", { class: "pill scura", disabled: occupato, onclick: () => verifica(V) }, t.si),
      h("button", { class: "pill chiara", onclick: () => { T.verifica = null; disegna(); } }, t.no),
    ),
  );
}

/** Tocco su «Numero verificato»: prima l'anteprima dal server (solo qui compare il nome del profilo vero), poi il riquadro. */
async function chiediVerifica(chiave, clienteId, nome) {
  if (T.inCorso.has(chiave)) return;
  T.inCorso.add(chiave);
  T.conferma = null; // un solo riquadro di conferma alla volta
  // dove si trovava il titolare al tocco: se nel frattempo ha cambiato scheda, la risposta tardiva non riapre nulla
  const tab = T.tab, seg = T.seg, scelto = T.cli.scelto?.id ?? null;
  disegna();
  const r = await api.anteprimaVerifica(clienteId);
  T.inCorso.delete(chiave);
  const stessoPosto = T.tab === tab && T.seg === seg && (T.cli.scelto?.id ?? null) === scelto;
  if (r.ok) {
    if (stessoPosto) T.verifica = { chiave, clienteId, nome, anteprima: r.dati };
  } else {
    T.verifica = null;
    toast(r.errore);
  }
  disegna();
}

/** «Sì, unisci» / «Sì, conferma»: verifica il numero, mostra l'esito (o il testo del server) e rilegge ordini e clienti. */
async function verifica(V) {
  if (T.inCorso.has(V.chiave)) return;
  T.inCorso.add(V.chiave);
  disegna();
  const r = await api.verificaNumero(V.clienteId);
  T.inCorso.delete(V.chiave);
  T.verifica = null;
  if (r.ok) toast(testoEsitoVerifica(r.dati), "ok");
  else toast(r.errore);
  // la scheda si chiude solo se il profilo è davvero cambiato (esito o 404/409); con rete o server in errore resta aperta
  const cambiato = r.ok || r.stato === 404 || r.stato === 409;
  const C = T.cli;
  if (cambiato && C.scelto?.id === V.clienteId) { // la scheda era di quel profilo: ora è cambiato, si torna all'elenco aggiornato
    C.scelto = null;
    C.codice = null;
    C.ordini = null;
    T.aperto = null;
  }
  await Promise.all([caricaOrdini(), caricaOggi(), caricaStorico(), cercaClienti()]);
  disegna();
}

function prepara(o) {
  T.prep = true;
  T.conferma = null;
  disegnaBarraNegozi();
  const torna = async () => {
    T.prep = false;
    await Promise.all([caricaOrdini(), caricaOggi()]);
    disegna();
    window.scrollTo(0, 0);
  };
  apriPreparazione(ctx, o, { indietro: torna, chiuso: torna });
}

// ------------------------------------------------------------------ Prodotti
function prodotti() {
  const tutti = T.prodotti;
  const finiti = tutti ? tutti.filter((p) => p.prezzoCent !== null && !p.disponibile).length : 0;
  const senza = tutti ? tutti.filter((p) => p.prezzoCent === null).length : 0;
  if (T.segProd === "senza" && senza === 0) T.segProd = "tutti";
  const seg = (id, nome, n) =>
    h("button", { class: T.segProd === id ? "on" : "", "aria-pressed": T.segProd === id ? "true" : "false", onclick: () => { T.segProd = id; T.mod = null; disegna(); } }, `${nome} · ${n}`);
  const lista = h("div", { class: "dentro", style: "gap:9px;padding-top:0" });
  const riempi = () => lista.replaceChildren(...elencoProdotti());
  const campo = h("input", {
    type: "search",
    placeholder: "Cerchi un prodotto",
    "aria-label": "Cerchi un prodotto",
    value: T.filtroProd,
    autocomplete: "off",
    oninput: (e) => { T.filtroProd = e.target.value; T.mod = null; riempi(); },
  });
  riempi();
  return [
    testa("Prodotti", () => cambiaTab("oggi")),
    h("div", { class: senza ? "seg largo" : "seg", role: "group", "aria-label": "Filtro prodotti" },
      seg("tutti", "Tutti", tutti?.length ?? 0), seg("finiti", "Finiti", finiti), senza ? seg("senza", "Senza prezzo", senza) : null),
    h("section", { class: "foglio" },
      h("div", { class: "dentro", style: "gap:9px" },
        h("label", { class: "cercaf" }, icona(SVG.cerca), campo),
        h("p", { class: "aiuto" }, "Tocchi il prezzo per cambiarlo, metterlo in offerta o segnarlo «Arrivato oggi» (e, per i prodotti al kg, il peso medio di un pezzo). L'interruttore dice se il prodotto è disponibile oggi."),
        senza
          ? h("p", { class: "aiuto" }, "I prodotti «Senza prezzo» i clienti non li vedono: col primo prezzo vanno in vendita.")
          : null,
      ),
      h("div", { style: "height:9px" }),
      lista,
    ),
  ];
}

function elencoProdotti() {
  if (!T.prodotti) return [h("p", { class: "vuoto-msg" }, "Un momento...")];
  const q = senzaAccenti(T.filtroProd.trim());
  const nelGruppo = {
    tutti: () => true,
    finiti: (p) => p.prezzoCent !== null && !p.disponibile,
    senza: (p) => p.prezzoCent === null,
  }[T.segProd] ?? (() => true);
  const v = T.prodotti.filter((p) => nelGruppo(p) && (q === "" || senzaAccenti(p.nome).includes(q)));
  if (v.length === 0) return [h("p", { class: "vuoto-msg" }, "Nessun prodotto con questo nome.")];
  return v.map(rigaProdotto);
}

function rigaProdotto(p) {
  const foto = FOTO[p.id];
  const inModifica = T.mod?.id === p.id;
  const occupatoQui = T.inCorso.has(p.id);
  const senza = p.prezzoCent === null;
  let unita = UNITA_PREZZO[p.unita] ?? p.unita;
  // un prodotto a pezzi pagato al kg lo dice sotto il nome
  if (p.pesoMedioG) unita += ` · a pezzi, circa ${kgCirca(p.pesoMedioG)} kg l'uno`;
  let sotto = p.disponibile ? `${p.categoria} · ${unita}` : `Finito per oggi · ${unita}`;
  if (senza) sotto = `Non in vendita · ${unita}`;
  const el = h("article", { class: senza ? "pr senza" : p.disponibile ? "pr" : "pr fin" },
    h("div", { class: "fila" },
      h("div", { class: `im ${classeCategoria(p.categoria)}`, "aria-hidden": "true" },
        foto ? h("img", { src: foto, alt: "", loading: "lazy" }) : h("span", { class: "lettera" }, (p.nome[0] ?? "?").toUpperCase())),
      h("div", { class: "nome" },
        h("strong", {}, p.nome),
        h("span", {}, sotto),
      ),
      h("button", {
        class: `px${senza ? " senza" : ""}${inModifica ? " on" : ""}`,
        "aria-label": `Prezzo di ${p.nome}: ${prezzoTesto(p)}. Tocchi per ${senza ? "metterlo" : "cambiarlo"}`,
        "aria-expanded": inModifica ? "true" : "false",
        onclick: () => {
          T.mod = inModifica ? null : {
            id: p.id,
            testo: senza ? "" : formatoPrezzo(p.prezzoCent).replace(" €", ""),
            peso: p.pesoMedioG ? String(p.pesoMedioG / 1000).replace(".", ",") : "",
            prov: p.provenienza ?? "",
            ...statoOfferta(p),
          };
          ridisegnaProdotti(p.id);
        },
      }, senza ? prezzoTesto(p) : formatoPrezzo(p.prezzoCent)),
      // senza prezzo non c'è niente da accendere: il prodotto va in vendita col primo prezzo
      senza ? null : h("button", {
        class: p.disponibile ? "leva" : "leva no",
        role: "switch",
        "aria-checked": p.disponibile ? "true" : "false",
        "aria-label": `${p.nome} disponibile`,
        disabled: occupatoQui,
        onclick: () => salvaProdotto(p, { disponibile: !p.disponibile }, p.disponibile ? `${p.nome}: finito per oggi.` : `${p.nome}: di nuovo disponibile.`),
      }),
    ),
    // offerta o antispreco, «Arrivato oggi» e i prezzi dell'altro negozio diversi da questo (proposta in attesa o
    // rifiutata): riga intera sotto il nome
    p.offerta || p.arrivatoOggi || p.altriPrezzi?.length || p.provenienza
      ? h("div", { class: "altri" },
        p.offerta ? h("span", { class: "in-offerta" }, testoOfferta(p)) : null,
        p.arrivatoOggi ? h("span", { class: "arrivato" }, "Arrivato oggi") : null,
        p.provenienza ? h("span", { class: "da-dove" }, `Da ${p.provenienza}`) : null,
        ...(p.altriPrezzi ?? []).map((a) => h("span", { class: "diverso" }, altroPrezzoTesto(a))))
      : null,
    inModifica ? modificaPrezzo(p) : null,
  );
  return el;
}

/** Ridisegna solo l'elenco, poi mette il cursore nel campo del prezzo aperto. */
function ridisegnaProdotti() {
  disegna();
  const campo = main.querySelector(".modifica input");
  if (campo) {
    campo.focus();
    campo.select();
  }
}

function modificaPrezzo(p) {
  const id = `prezzo-${p.id}`;
  const diventa = h("p", { class: "diventa", "aria-live": "polite" });
  const salva = h("button", { class: "pill lime", onclick: () => conferma() }, "Salvi");
  const aggiorna = () => {
    const c = centDaTesto(T.mod.testo);
    if (c === null) {
      diventa.replaceChildren("Scriva il prezzo in euro, per esempio 2,50");
      salva.disabled = true;
      return;
    }
    const finale = prezzoFinale(c, p.unita);
    diventa.replaceChildren(
      "diventa ",
      h("b", {}, formatoPrezzo(finale)),
      finale !== c ? " (regola del ,99)" : "",
      p.prezzoCent === null ? ", visibile ai clienti" : "",
    );
    salva.disabled = T.inCorso.has(p.id);
  };
  const conferma = () => {
    const c = centDaTesto(T.mod?.testo ?? "");
    if (c === null) return;
    // il server applica la stessa regola e resta l'autorità: si mostra il prezzo che restituisce.
    // Col primo prezzo il server mette in vendita il prodotto; qui lo si dà anche disponibile, così i clienti lo vedono.
    salvaProdotto(p, p.prezzoCent === null ? { prezzoCent: c, disponibile: true } : { prezzoCent: c }, null);
  };
  const campo = h("input", {
    id,
    type: "text",
    inputmode: "decimal",
    autocomplete: "off",
    enterkeyhint: "done",
    value: T.mod.testo,
    oninput: (e) => { T.mod.testo = e.target.value; aggiorna(); },
    onkeydown: (e) => { if (e.key === "Enter") conferma(); },
  });
  aggiorna();
  return h("div", { class: "modifica" },
    h("label", { for: id, class: "aiuto" }, `${p.prezzoCent === null ? "Prezzo" : "Nuovo prezzo"} ${UNITA_PREZZO[p.unita] ?? ""} (euro)`),
    h("div", { class: "fila" }, campo, diventa),
    h("div", { class: "bt" }, salva, h("button", { class: "pill chiara", onclick: () => { T.mod = null; disegna(); } }, "Annulli")),
    // offerta e «Arrivato oggi» solo per un prodotto in vendita: senza prezzo il server risponde che non lo è
    p.prezzoCent === null ? null : riquadroOfferta(p),
    p.prezzoCent === null ? null : levaArrivato(p),
    // solo i prodotti al kg si possono ordinare a pezzi (pagandoli al kg)
    p.unita === "kg" ? modificaPesoMedio(p) : null,
    modificaProvenienza(p),
  );
}

/**
 * «Da dove viene» (fino a 60 caratteri): lo scrive solo il titolare, mai ricavato dalle bolle; vuoto = non mostrato ai
 * clienti. Il supervisore fuori da Galatina non lo vede né lo manda (il server rifiuterebbe l'intera richiesta).
 */
function modificaProvenienza(p) {
  if (!puoScrivereContenuti(ruolo, negozioId)) return null;
  const id = `prov-${p.id}`;
  const conta = h("span", { class: "conta-car", "aria-live": "polite" });
  const salva = h("button", { class: "pill lime", onclick: () => conferma() }, "Salvi");
  const aggiorna = () => {
    const v = provenienzaDaTesto(T.mod.prov);
    conta.textContent = `${T.mod.prov.trim().length}/60`;
    salva.disabled = v === undefined || v === (p.provenienza ?? null) || T.inCorso.has(p.id);
  };
  const conferma = () => {
    const v = provenienzaDaTesto(T.mod?.prov ?? "");
    if (v === undefined || v === (p.provenienza ?? null)) return;
    salvaProdotto(p, { provenienza: v }, v ? `${p.nome}: da ${v}.` : `${p.nome}: «Da dove viene» tolto.`);
  };
  const campo = h("input", {
    id,
    type: "text",
    maxlength: "60",
    autocomplete: "off",
    enterkeyhint: "done",
    placeholder: "Per esempio: Salento, campi di Galatina",
    value: T.mod.prov ?? "",
    oninput: (e) => { T.mod.prov = e.target.value; aggiorna(); },
    onkeydown: (e) => { if (e.key === "Enter") conferma(); },
  });
  aggiorna();
  return h("div", { class: "provenienza" },
    h("label", { for: id, class: "aiuto" }, "Da dove viene ", conta),
    h("div", { class: "fila" }, campo),
    h("p", { class: "aiuto" }, "Vuoto = non mostrato ai clienti. Solo ciò che sa di persona, mai ricavato dalle bolle."),
    h("div", { class: "bt" }, salva),
  );
}

// ------------------------------------------------------------------ offerte, antispreco, arrivato oggi
/** L'ora del telefono: decide le etichette e i giorni fra cui scegliere (il server resta l'autorità sulle regole). */
const adesso = () => new Date();
const giornoRoma = (iso) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

/** Campi del riquadro «Offerta» all'apertura: quelli dell'offerta aperta, se c'è; altrimenti vuoti, fino a domani. */
function statoOfferta(p) {
  const o = p.offerta;
  const giorni = giorniOfferta(adesso());
  const fine = o && o.tipo === "offerta" ? giornoRoma(o.al) : null;
  return {
    offTesto: o ? formatoPrezzo(o.prezzoCent).replace(" €", "") : "",
    offAnti: o?.tipo === "antispreco",
    offFino: giorni.some((g) => g.valore === fine) ? fine : (giorni.find((g) => g.testo === "domani") ?? giorni[0]).valore,
  };
}

/** Etichetta dell'offerta nella riga; se il listino è sceso sotto il prezzo d'offerta, i clienti pagano il listino. */
function testoOfferta(p) {
  const t = etichettaOfferta(p.offerta, adesso());
  return p.prezzoCent !== null && p.offerta.prezzoCent >= p.prezzoCent ? `${t} · vale il listino, più basso` : t;
}

function riquadroOfferta(p) {
  const id = `offerta-${p.id}`;
  const occupatoQui = T.inCorso.has(p.id);
  const diventa = h("p", { class: "diventa", "aria-live": "polite" });
  const metti = h("button", { class: "pill lime", onclick: () => conferma() }, "Metti in offerta");
  const aggiorna = () => {
    const c = centDaTesto(T.mod.offTesto);
    if (c === null) {
      diventa.replaceChildren("Scriva il prezzo d'offerta, per esempio 1,49");
      metti.disabled = true;
      return;
    }
    const finale = prezzoFinale(c, p.unita);
    // un prezzo non più basso del listino lo rifiuta il server, col suo testo
    diventa.replaceChildren("diventa ", h("b", {}, formatoPrezzo(finale)), finale !== c ? " (regola del ,99)" : "");
    metti.disabled = occupatoQui;
  };
  const conferma = () => {
    const c = centDaTesto(T.mod?.offTesto ?? "");
    if (c === null) return;
    const campi = T.mod.offAnti
      ? { prodottoId: p.id, prezzoCent: c, tipo: "antispreco" }
      : { prodottoId: p.id, prezzoCent: c, tipo: "offerta", fino: T.mod.offFino };
    azioneProdotto(p, () => api.offerta(campi), (r) => {
      T.mod = null;
      return `${p.nome}: ${etichettaOfferta(r.dati.offerta, adesso())}.`;
    });
  };
  const campo = h("input", {
    id,
    type: "text",
    inputmode: "decimal",
    autocomplete: "off",
    enterkeyhint: "done",
    placeholder: "1,49",
    value: T.mod.offTesto,
    oninput: (e) => { T.mod.offTesto = e.target.value; aggiorna(); },
    onkeydown: (e) => { if (e.key === "Enter") conferma(); },
  });
  aggiorna();
  const fino = h("select", {
    id: `fino-${p.id}`,
    onchange: (e) => { T.mod.offFino = e.target.value; },
  }, ...giorniOfferta(adesso()).map((g) => h("option", { value: g.valore, selected: g.valore === T.mod.offFino }, g.testo)));
  const togli = p.offerta
    ? h("button", {
      class: "pill chiara",
      disabled: occupatoQui,
      onclick: () => azioneProdotto(p, () => api.offerta({ prodottoId: p.id, chiudi: true }), (r) => {
        T.mod = null;
        return offertaToltaTesto(p.nome, r.dati);
      }),
    }, "Togli offerta")
    : null;
  return h("div", { class: "offerta-box" },
    h("strong", {}, "Offerta"),
    p.offerta ? h("p", { class: "aiuto" }, `Adesso: ${testoOfferta(p)}. Il prezzo di listino non cambia.`) : h("p", { class: "aiuto" }, "Un prezzo più basso per qualche giorno; il prezzo di listino non cambia."),
    h("label", { for: id, class: "aiuto" }, `Prezzo d'offerta ${UNITA_PREZZO[p.unita] ?? ""} (euro)`),
    h("div", { class: "fila" }, campo, diventa),
    h("div", { class: "riga-leva" },
      h("span", { id: `anti-${p.id}` }, "Antispreco stasera, 17:00–20:30, solo ritiro"),
      h("button", {
        class: T.mod.offAnti ? "leva" : "leva no",
        role: "switch",
        "aria-checked": T.mod.offAnti ? "true" : "false",
        "aria-labelledby": `anti-${p.id}`,
        onclick: () => { T.mod.offAnti = !T.mod.offAnti; disegna(); },
      }),
    ),
    T.mod.offAnti ? null : h("label", { class: "fino" }, h("span", { class: "aiuto" }, "Fino a"), fino),
    h("div", { class: "bt" }, metti, togli),
  );
}

function levaArrivato(p) {
  return h("div", { class: "riga-leva arrivo" },
    h("span", { id: `arrivato-${p.id}` }, "Arrivato oggi"),
    h("button", {
      class: p.arrivatoOggi ? "leva" : "leva no",
      role: "switch",
      "aria-checked": p.arrivatoOggi ? "true" : "false",
      "aria-labelledby": `arrivato-${p.id}`,
      disabled: T.inCorso.has(p.id),
      onclick: () => azioneProdotto(p, () => api.arrivato(p.id, !p.arrivatoOggi), () =>
        p.arrivatoOggi ? `${p.nome}: tolto «Arrivato oggi».` : `${p.nome}: arrivato oggi.`),
    }),
  );
}

/**
 * Offerta, chiusura o «Arrivato oggi»: le risposte non portano il prodotto, si rilegge l'elenco. Il testo d'errore del
 * server (per esempio un prezzo non più basso del listino) va nel toast.
 */
async function azioneProdotto(p, chiamata, fatto) {
  if (T.inCorso.has(p.id)) return;
  T.inCorso.add(p.id);
  disegna();
  const r = await chiamata();
  T.inCorso.delete(p.id);
  if (r.ok) {
    toast(fatto(r), "ok");
    await caricaProdotti();
  } else {
    toast(r.errore);
  }
  disegna();
}

/**
 * Peso medio di un pezzo, in kg: pieno, il cliente ordina il prodotto a pezzi e lo paga al kg dopo la pesata; vuoto, si
 * vende a peso. Gli ordini già fatti non cambiano.
 */
function modificaPesoMedio(p) {
  const id = `peso-${p.id}`;
  const spiega = h("p", { class: "diventa", "aria-live": "polite" });
  const salva = h("button", { class: "pill lime", onclick: () => conferma() }, "Salvi il peso medio");
  const aggiorna = () => {
    const g = grammiDaTesto(T.mod.peso);
    if (g === undefined) spiega.replaceChildren("Scriva il peso in kg, da 0,05 a 20, per esempio 2,2");
    else if (g === null) spiega.replaceChildren("Vuoto: il prodotto si vende a peso");
    else spiega.replaceChildren("Il cliente lo ordina a pezzi, ", h("b", {}, `circa ${kgCirca(g)} kg l'uno`), ", e lo paga al kg");
    salva.disabled = g === undefined || g === (p.pesoMedioG ?? null) || T.inCorso.has(p.id);
  };
  const conferma = () => {
    const g = grammiDaTesto(T.mod?.peso ?? "");
    if (g === undefined || g === (p.pesoMedioG ?? null)) return;
    salvaProdotto(p, { pesoMedioG: g }, g === null
      ? `${p.nome}: di nuovo a peso.`
      : `${p.nome}: si ordina a pezzi, circa ${kgCirca(g)} kg l'uno.`);
  };
  const campo = h("input", {
    id,
    type: "text",
    inputmode: "decimal",
    autocomplete: "off",
    enterkeyhint: "done",
    placeholder: "vuoto",
    value: T.mod.peso ?? "",
    oninput: (e) => { T.mod.peso = e.target.value; aggiorna(); },
    onkeydown: (e) => { if (e.key === "Enter") conferma(); },
  });
  aggiorna();
  return h("div", { class: "peso-medio" },
    h("label", { for: id, class: "aiuto" }, "Peso medio di un pezzo (kg)"),
    h("div", { class: "fila" }, campo, spiega),
    h("p", { class: "aiuto" }, "Vuoto = si vende a peso. Gli ordini già fatti non cambiano."),
    h("div", { class: "bt" }, salva),
  );
}

async function salvaProdotto(p, campi, fatto) {
  if (T.inCorso.has(p.id)) return;
  T.inCorso.add(p.id);
  disegna();
  const r = await api.prodotto({ id: p.id, ...campi });
  T.inCorso.delete(p.id);
  if (r.ok) {
    const nuovo = r.dati.prodotto;
    // la risposta porta il solo prodotto: offerta, arrivo e prezzi dell'altro negozio restano quelli letti con l'elenco
    const unisci = (x) => x.id === nuovo.id ? { ...nuovo, altriPrezzi: x.altriPrezzi, offerta: x.offerta, arrivatoOggi: x.arrivatoOggi } : x;
    T.prodotti = ordinaProdotti(T.prodotti.map((x) => unisci(x)));
    if (T.prodottiTutti) T.prodottiTutti = T.prodottiTutti.map((x) => unisci(x));
    if (campi.prezzoCent !== undefined || campi.pesoMedioG !== undefined) T.mod = null;
    const inVendita = p.prezzoCent === null && nuovo.attivo ? ", visibile ai clienti" : "";
    const inviate = proposteInviateTesto(nuovo.nome, nuovo.prezzoCent, r.dati.proposteInviate);
    if (inviate) toast(inviate, "ok", 6000);
    else toast(fatto ?? `${nuovo.nome}: ${prezzoTesto(nuovo)}${inVendita}.`, "ok");
    // un prezzo nuovo cambia le etichette col prezzo dell'altro negozio, e può chiudere una proposta ricevuta (il numero di
    // «Oggi»): si rileggono entrambi
    if (nuovo.prezzoCent !== p.prezzoCent) await Promise.all([caricaProdotti(), caricaOggi()]);
  } else {
    toast(r.errore);
  }
  disegna();
}

// ------------------------------------------------------------------ Clienti
let attesaRicerca = null;

function clienti() {
  const C = T.cli;
  if (C.scelto) return schedaCliente(C.scelto);
  const risultati = h("div", { class: "dentro" });
  const riempi = () => risultati.replaceChildren(...elencoClienti());
  const campo = h("input", {
    type: "search",
    placeholder: "Nome o telefono",
    "aria-label": "Cerchi un cliente per nome o telefono",
    value: C.q,
    autocomplete: "off",
    oninput: (e) => {
      C.q = e.target.value;
      clearTimeout(attesaRicerca);
      attesaRicerca = setTimeout(async () => { await cercaClienti(); riempi(); }, 350);
    },
  });
  riempi();
  return [
    testa("Clienti", () => cambiaTab("oggi")),
    h("label", { class: "cerca vetro" }, icona(SVG.cerca), campo),
    h("section", { class: "foglio" }, risultati),
  ];
}

async function cercaClienti() {
  const C = T.cli;
  const q = C.q.trim();
  if (q.length < 2) {
    C.elenco = null;
    C.errore = null;
    return;
  }
  const r = await api.clienti(q);
  if (C.q.trim() !== q) return; // nel frattempo ha scritto altro
  if (r.ok) {
    C.elenco = r.dati.clienti;
    C.errore = null;
  } else {
    C.elenco = null;
    C.errore = r.errore;
  }
}

function elencoClienti() {
  const C = T.cli;
  if (C.errore) return [h("p", { class: "errore-box" }, C.errore)];
  if (C.q.trim().length < 2 || !C.elenco) return [h("p", { class: "vuoto-msg" }, "Scriva almeno 2 lettere del nome o 2 cifre del telefono.")];
  if (C.elenco.length === 0) return [h("p", { class: "vuoto-msg" }, "Nessun cliente trovato.")];
  return C.elenco.map((c) =>
    h("button", { class: "cl", onclick: () => apriCliente(c) },
      h("span", { class: "in", "aria-hidden": "true" }, iniziali(c.nome)),
      h("span", { style: "min-width:0" }, h("strong", {}, c.nome), h("span", {}, c.telefono ?? "senza telefono"), etichettaDaVerificare(c)),
      h("span", { class: "freccia", "aria-hidden": "true" }, "›"),
    )
  );
}

function apriCliente(c) {
  const C = T.cli;
  C.scelto = c;
  C.codice = null;
  C.ordini = null;
  C.erroreOrdini = null;
  T.aperto = null;
  disegna();
  window.scrollTo(0, 0);
  caricaOrdiniCliente(c);
}

/** Ultimi 20 ordini del cliente scelto (solo titolare e supervisore). */
async function caricaOrdiniCliente(c) {
  const C = T.cli;
  const r = await api.ordiniCliente(c.id);
  if (C.scelto?.id !== c.id) return; // nel frattempo ha cambiato cliente
  if (r.ok) C.ordini = r.dati.ordini;
  else C.erroreOrdini = r.errore;
  if (T.tab === "clienti" && !occupato(main)) disegna();
}

function ordiniDelCliente() {
  const C = T.cli;
  let corpo;
  if (C.erroreOrdini) corpo = h("p", { class: "errore-box" }, C.erroreOrdini);
  else if (!C.ordini) corpo = h("p", { class: "vuoto-msg" }, "Un momento...");
  else if (C.ordini.length === 0) corpo = h("p", { class: "vuoto-msg" }, "Ancora nessun ordine.");
  else {
    corpo = C.ordini.map((o) => {
      const aperto = T.aperto === o.id;
      const finale = typeof o.totaleFinaleCent === "number";
      return h("article", { class: o.stato === "annullato" ? "ord oc annullato" : "ord oc" },
        h("button", {
          class: "oc-su",
          "aria-expanded": aperto ? "true" : "false",
          onclick: () => { T.aperto = aperto ? null : o.id; disegna(); },
        },
          h("span", { class: "chi" }, h("strong", {}, giornoTesto(o.data)), h("span", {}, `n. ${o.numero} · ${modalitaTesto(o)}`)),
          h("span", { class: "tot" }, formatoPrezzo(finale ? o.totaleFinaleCent : o.totaleStimatoCent), h("small", {}, finale ? "finale" : "stimato")),
        ),
        h("span", { class: classeStato(o) }, etichettaStato(o)),
        aperto ? dettaglio(o) : null,
      );
    });
  }
  return h("div", { class: "storico-cli" }, h("h4", {}, "Ultimi ordini"), corpo);
}

function schedaCliente(c) {
  const C = T.cli;
  const tel = soloCifre(c.telefono);
  const occupatoQui = T.inCorso.has(c.id);
  return [
    testa("Cliente", () => { C.scelto = null; C.codice = null; C.ordini = null; T.aperto = null; T.verifica = null; disegna(); }),
    h("section", { class: "cli entra" },
      h("div", { class: "in", "aria-hidden": "true" }, iniziali(c.nome)),
      h("div", {}, h("h3", {}, c.nome), h("p", {}, c.telefono ?? "senza telefono"), etichettaDaVerificare(c)),
    ),
    h("section", { class: "foglio" },
      h("div", { class: "dentro" },
        puoDareCodice(c) ? (C.codice
          ? h("div", { class: "box", role: "status" },
            h("h5", {}, "Codice per cambio telefono"),
            h("p", { class: "codice" }, `${C.codice.codice.slice(0, 3)} ${C.codice.codice.slice(3)}`),
            h("p", {}, `Valido fino alle ${oraTesto(C.codice.scade)}. Lo detti al cliente: lo scrive nell'app con il nuovo numero. Non resta salvato da nessuna parte.`),
          )
          : h("div", { class: "box" },
            h("h5", {}, "Ha cambiato telefono?"),
            h("p", {}, "Con il codice il cliente ritrova il suo profilo sul telefono nuovo. Vale 15 minuti e si usa una volta."),
          )) : null,
        h("div", { class: "bott" },
          puoDareCodice(c) ? h("button", { class: "p", disabled: occupatoQui, onclick: () => chiediCodice(c) }, C.codice ? "Nuovo codice" : "Codice per cambio telefono") : null,
          puoVerificare(c) ? h("button", { class: "p", disabled: occupatoQui, onclick: () => chiediVerifica("cli:" + c.id, c.id, c.nome) }, "Numero verificato") : null,
          tel ? h("a", { href: `https://wa.me/${tel}`, target: "_blank", rel: "noopener noreferrer" }, "WhatsApp") : null,
          tel ? h("a", { href: `tel:+${tel}` }, "Chiama") : null,
        ),
        riquadroVerifica("cli:" + c.id, occupatoQui),
        ordiniDelCliente(),
      ),
    ),
  ];
}

async function chiediCodice(c) {
  if (T.inCorso.has(c.id)) return;
  T.inCorso.add(c.id);
  disegna();
  const r = await api.codice(c.id);
  T.inCorso.delete(c.id);
  if (r.ok) T.cli.codice = { codice: String(r.dati.codice), scade: r.dati.scade };
  else toast(r.errore);
  disegna();
}

// ------------------------------------------------------------------ Negozio: banco in foto, storie, richieste
function statoNegozio() {
  return {
    dati: null, // risposta di GET /t/negozio
    errore: null,
    parte: "banco", // "banco" | "storie" | "richieste"
    bozze: {}, // id della foto → cartellini spostati, posati o tolti e non ancora salvati
    scelto: null, // { fotoId, prodottoId } cartellino toccato: sotto la foto compare «Togli»
    posa: null, // { fotoId, x, y } punto toccato: si sceglie il prodotto
    q: "",
    carica: null, // { posizione, url, b64, larghezza, altezza } foto pronta da pubblicare
    lotto: null, // { foto, elenco: [{ posizione, url, b64, larghezza, altezza }] } più ante pronte insieme
    spunta: false, // «In questa foto non ci sono persone riconoscibili»
    lavora: null, // posizione (o "storia") della foto che il telefono sta rimpicciolendo
    storia: null, // { categoria, testo, foto, spunta } nuova storia in preparazione
    conferma: null, // id della foto o della storia di cui si chiede «Togli»
    richieste: null,
    erroreRichieste: null,
    nuove: new Set(), // richieste non lette all'apertura: restano in evidenza finché si resta qui
  };
}

/** Banco in foto, storie e conteggio delle richieste nuove; le bozze di foto che non ci sono più si lasciano. */
async function caricaNegozio() {
  if (!puoScrivereContenuti(ruolo, negozioId)) return;
  const N = T.neg;
  const r = await api.negozio();
  if (!r.ok) {
    N.errore = r.errore;
    return;
  }
  // le ante arrivano dentro la loro foto intera: qui diventano foto come le altre
  N.dati = { ...r.dati, banco: appiattisciBanco(r.dati.banco) };
  N.errore = null;
  const ids = new Set(N.dati.banco.map((f) => f.id));
  for (const id of Object.keys(N.bozze)) if (!ids.has(id)) delete N.bozze[id];
}

/** Le richieste dei clienti; aprendo la parte le non lette si segnano lette sul server, qui restano in evidenza. */
async function caricaRichieste() {
  const N = T.neg;
  const r = await api.richieste();
  if (!r.ok) {
    N.erroreRichieste = r.errore;
    if (T.tab === "negozio") disegna();
    return;
  }
  N.richieste = r.dati.richieste;
  N.erroreRichieste = null;
  const ids = idsDaSegnare(N.richieste);
  for (const id of ids) N.nuove.add(id);
  if (ids.length) {
    const l = await api.richiesteLette(ids);
    if (l.ok && N.dati) N.dati.richiesteNuove = Math.max(0, (N.dati.richiesteNuove ?? 0) - ids.length);
  }
  if (T.tab === "negozio" && !occupato(main)) disegna();
}

const prodottoDi = (id) => (T.prodottiTutti ?? []).find((p) => p.id === id);

/**
 * Foto scelta dal telefono → JPEG rimpicciolito col canvas (lato lungo `lato`, qualità 0,82), sotto 1 MB e senza i dati
 * del telefono: il canvas non li copia. Se pesa troppo cala la qualità, poi il lato.
 */
async function preparaFoto(file, lato) {
  if (!file) throw new Error("Nessuna foto scelta.");
  const sorgente = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error("Questa foto non si apre. Ne scelga un'altra."));
      i.src = sorgente;
    });
    let t = { lato, qualita: QUALITA_FOTO };
    while (t) {
      const m = ridimensiona(img.naturalWidth, img.naturalHeight, t.lato);
      if (!fotoAccettabile(m)) throw new Error("Foto troppo piccola o troppo stretta: servono almeno 200 pixel per lato.");
      const tela = document.createElement("canvas");
      tela.width = m.larghezza;
      tela.height = m.altezza;
      tela.getContext("2d").drawImage(img, 0, 0, m.larghezza, m.altezza);
      const blob = await new Promise((ok) => tela.toBlob((b) => ok(b), "image/jpeg", t.qualita));
      if (!blob) throw new Error("Il telefono non è riuscito a preparare la foto. Riprovi.");
      if (blob.size <= MAX_BYTE_FOTO) {
        const byte = senzaExif(new Uint8Array(await blob.arrayBuffer()));
        if (byte[0] !== 0xff || byte[1] !== 0xd8 || byte[2] !== 0xff) throw new Error("Il telefono non è riuscito a preparare la foto. Riprovi.");
        return { url: URL.createObjectURL(blob), b64: base64DaByte(byte), larghezza: m.larghezza, altezza: m.altezza };
      }
      t = prossimaCompressione(t);
    }
    throw new Error("La foto resta troppo pesante anche rimpicciolita. Ne scelga un'altra.");
  } finally {
    URL.revokeObjectURL(sorgente);
  }
}

/** Campo file nascosto dentro un tasto: apre fotocamera o galleria (niente `capture`, così il telefono chiede quale). */
function tastoFoto(testo, classe, scelta) {
  return h("label", { class: `pill ${classe} tasto-foto` },
    icona(SVG_FOTO),
    testo,
    h("input", { type: "file", accept: "image/*", class: "nascosto", onchange: (e) => { const f = e.target.files?.[0]; e.target.value = ""; scelta(f); } }),
  );
}
const SVG_FOTO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

async function sceltaFotoBanco(posizione, file) {
  const N = T.neg;
  if (!file) return;
  N.lavora = posizione;
  disegna();
  try {
    const f = await preparaFoto(file, LATO_BANCO);
    if (N.carica) URL.revokeObjectURL(N.carica.url);
    annullaLotto();
    N.carica = { posizione, ...f };
    N.spunta = false;
  } catch (e) {
    toast(e.message);
  }
  N.lavora = null;
  disegna();
}

/** Campo file a scelta multipla: dalla galleria si prendono più foto insieme, nell'ordine in cui le si tocca. */
function tastoFotoMulti(testo, classe, scelta) {
  return h("label", { class: `pill ${classe} tasto-foto` },
    icona(SVG_FOTO),
    testo,
    h("input", { type: "file", accept: "image/*", multiple: true, class: "nascosto", onchange: (e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; scelta(f); } }),
  );
}

function annullaLotto() {
  const N = T.neg;
  for (const c of N.lotto?.elenco ?? []) URL.revokeObjectURL(c.url);
  N.lotto = null;
}

/** Più ante scelte insieme: vanno nelle ante libere della foto intera, da sinistra a destra nell'ordine scelto. */
async function sceltaAnte(foto, files) {
  const N = T.neg;
  if (!files?.length) return;
  const libere = anteLibere(N.dati?.banco ?? [], foto);
  if (!libere.length) return toast("Questa foto ha già 8 ante.");
  if (files.length > libere.length) toast(`Posso aggiungere ancora ${libere.length} ante: prendo le prime ${libere.length}.`);
  N.lavora = libere[0];
  disegna();
  const pronte = [];
  try {
    for (const [i, file] of files.slice(0, libere.length).entries()) pronte.push({ posizione: libere[i], ...(await preparaFoto(file, LATO_BANCO)) });
  } catch (e) {
    for (const c of pronte) URL.revokeObjectURL(c.url);
    toast(e.message);
    N.lavora = null;
    return disegna();
  }
  annullaLotto();
  if (N.carica) { URL.revokeObjectURL(N.carica.url); N.carica = null; }
  N.lotto = { foto, elenco: pronte };
  N.spunta = false;
  N.lavora = null;
  disegna();
}

/** Pubblica le ante del lotto una dopo l'altra; al primo errore si ferma e tiene da parte quelle non partite. */
const pubblicaLotto = unaAllaVolta(async () => {
  const N = T.neg;
  const l = N.lotto;
  if (!l || !puoPubblicare({ foto: true, spunta: N.spunta, inCorso: T.inCorso.has("neg-foto") })) return;
  T.inCorso.add("neg-foto");
  N.lottoFatte = 0;
  disegna();
  let errore = null;
  while (l.elenco.length) {
    const c = l.elenco[0];
    const r = await api.pubblicaFotoBanco({ posizione: c.posizione, jpeg: c.b64, larghezza: c.larghezza, altezza: c.altezza });
    if (!r.ok) { errore = r.errore; break; }
    URL.revokeObjectURL(c.url);
    l.elenco.shift();
    N.lottoFatte++;
    disegna();
  }
  T.inCorso.delete("neg-foto");
  const fatte = N.lottoFatte;
  N.lottoFatte = 0;
  if (errore) toast(`${fatte ? `Pubblicate ${fatte} ante. ` : ""}${errore}`);
  else {
    N.lotto = null;
    N.spunta = false;
    toast(`${fatte === 1 ? "Anta pubblicata" : `${fatte} ante pubblicate`}.`, "ok");
  }
  await caricaNegozio();
  // le ante rimaste vanno nei posti ancora liberi (se nel frattempo è cambiato qualcosa)
  if (N.lotto) {
    const libere = anteLibere(N.dati?.banco ?? [], N.lotto.foto);
    N.lotto.elenco = N.lotto.elenco.slice(0, libere.length).map((c, i) => ({ ...c, posizione: libere[i] }));
    if (!N.lotto.elenco.length) annullaLotto();
  }
  disegna();
});

function schedaLotto() {
  const N = T.neg;
  const l = N.lotto;
  const inCorso = T.inCorso.has("neg-foto");
  const quante = l.elenco.length;
  return h("article", { class: "bcard nuova" },
    h("div", { class: "bcard-su" },
      h("strong", {}, quante === 1 ? nomeFoto(l.elenco[0].posizione) : `Foto ${l.foto} · ${quante} ante`),
      h("span", {}, "anteprima · non ancora pubblicate"),
    ),
    h("p", { class: "aiuto" }, "Controlli l'ordine: la prima è l'anta più a sinistra. Se è sbagliato, Annulli e le riscelga da sinistra a destra."),
    h("div", { class: "lotto-ante" },
      ...l.elenco.map((c) => h("figure", {},
        h("img", { src: c.url, alt: nomeFoto(c.posizione) }),
        h("figcaption", {}, `anta ${c.posizione % 10}`),
      )),
    ),
    spunta(N.spunta, (v) => { N.spunta = v; disegna(); }),
    h("div", { class: "bt" },
      h("button", { class: "pill lime grande", disabled: !puoPubblicare({ foto: true, spunta: N.spunta, inCorso }), onclick: () => pubblicaLotto() },
        inCorso ? `Pubblico... ${N.lottoFatte ?? 0}/${N.lottoFatte + quante}` : quante === 1 ? "Pubblica" : `Pubblica ${quante} ante`),
      h("button", { class: "pill chiara", disabled: inCorso, onclick: () => { annullaLotto(); N.spunta = false; disegna(); } }, "Annulli"),
    ),
  );
}

/** Sostituendo una foto i cartellini restano (passano alla nuova): il titolare controlla che siano al posto giusto. */
const TESTO_SOSTITUISCE = "I cartellini restano: controlli che siano al posto giusto.";

const pubblicaFoto = unaAllaVolta(async () => {
  const N = T.neg;
  const c = N.carica;
  if (!c || !puoPubblicare({ foto: true, spunta: N.spunta, inCorso: T.inCorso.has("neg-foto") })) return;
  const sostituisce = (N.dati?.banco ?? []).some((f) => f.posizione === c.posizione);
  T.inCorso.add("neg-foto");
  disegna();
  const r = await api.pubblicaFotoBanco({ posizione: c.posizione, jpeg: c.b64, larghezza: c.larghezza, altezza: c.altezza });
  T.inCorso.delete("neg-foto");
  if (r.ok) {
    URL.revokeObjectURL(c.url);
    N.carica = null;
    N.spunta = false;
    toast(sostituisce ? `Foto sostituita. ${TESTO_SOSTITUISCE}` : "Foto pubblicata: ora posi i cartellini toccando la foto.", "ok");
  } else {
    // anche dopo un errore di rete si rilegge: la foto può essere arrivata lo stesso
    toast(r.errore);
  }
  await caricaNegozio();
  disegna();
});

async function togliFoto(f) {
  const k = `foto-${f.id}`;
  if (T.inCorso.has(k)) return;
  T.inCorso.add(k);
  disegna();
  const r = await api.togliFotoBanco(f.id);
  T.inCorso.delete(k);
  T.neg.conferma = null;
  if (r.ok) toast(`${nomeFoto(f.posizione)} tolta dal banco.`, "ok");
  else toast(r.errore);
  await caricaNegozio();
  disegna();
}

async function salvaCartelliniFoto(f) {
  const N = T.neg;
  const k = `cart-${f.id}`;
  const bozza = N.bozze[f.id];
  if (!bozza || T.inCorso.has(k)) return;
  T.inCorso.add(k);
  disegna();
  // i cartellini «Prodotto tolto» non si mandano: il server rifiuterebbe l'insieme intero
  const noti = Array.isArray(T.prodottiTutti) ? new Set(T.prodottiTutti.map((p) => p.id)) : null;
  const r = await api.salvaCartellini(f.id, bozza, noti);
  T.inCorso.delete(k);
  if (r.ok) {
    delete N.bozze[f.id];
    N.scelto = null;
    toast("Cartellini salvati: i clienti li vedono già.", "ok");
    await caricaNegozio();
  } else {
    toast(r.errore);
    if (r.stato === 404) await caricaNegozio();
  }
  disegna();
}

/** I cartellini come si vedono adesso: la bozza, se c'è, altrimenti quelli salvati. */
const cartelliniDi = (f) => T.neg.bozze[f.id] ?? f.cartellini ?? [];

function cambiaBozza(f, cartellini) {
  T.neg.bozze[f.id] = cartellini;
}

/** Trascinare sposta il cartellino (dopo 6 pixel di movimento); un tocco fermo lo sceglie e sotto compare «Togli». */
function trascina(e, f, c, el) {
  e.preventDefault();
  e.stopPropagation();
  const N = T.neg;
  const quadro = el.parentElement;
  const x0 = e.clientX;
  const y0 = e.clientY;
  const base = el.className.replace(/ (a-sx|a-dx|in-alto|in-basso)/g, "");
  let punto = null;
  el.setPointerCapture?.(e.pointerId);
  const muovi = (ev) => {
    if (!punto && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
    punto = posizioneCartellino({ x: ev.clientX, y: ev.clientY }, quadro.getBoundingClientRect());
    el.style.left = `${punto.x}%`;
    el.style.top = `${punto.y}%`;
    el.className = `${base} trascina${bordiCartellino(punto)}`;
  };
  const fine = () => {
    el.removeEventListener("pointermove", muovi);
    el.removeEventListener("pointerup", fine);
    el.removeEventListener("pointercancel", fine);
    if (punto) {
      const p = punto;
      cambiaBozza(f, cartelliniDi(f).map((x) => x.prodottoId === c.prodottoId ? { ...x, x: p.x, y: p.y } : x));
      N.scelto = null;
    } else {
      const gia = N.scelto?.fotoId === f.id && N.scelto.prodottoId === c.prodottoId;
      N.scelto = gia ? null : { fotoId: f.id, prodottoId: c.prodottoId };
    }
    N.posa = null;
    disegna();
  };
  el.addEventListener("pointermove", muovi);
  el.addEventListener("pointerup", fine);
  el.addEventListener("pointercancel", fine);
}

function cartellinoBanco(f, c) {
  const N = T.neg;
  const v = vistaCartellino(c, prodottoDi(c.prodottoId), adesso());
  const scelto = N.scelto?.fotoId === f.id && N.scelto.prodottoId === c.prodottoId;
  const el = h("button", {
    type: "button",
    class: `cartellino ${v.stato}${scelto ? " scelto" : ""}${bordiCartellino(c)}`,
    style: `left:${c.x}%;top:${c.y}%`,
    "aria-label": `${v.nome}: ${v.testo}. Trascini per spostarlo, tocchi per toglierlo.`,
  }, h("b", {}, v.testo), h("small", {}, v.nome));
  el.addEventListener("pointerdown", (e) => trascina(e, f, c, el));
  return el;
}

/** Una foto del banco con i suoi cartellini: tocco in un punto vuoto → si sceglie il prodotto da posare lì. */
function schedaFotoBanco(f) {
  const N = T.neg;
  const cart = cartelliniDi(f);
  const sporca = !!N.bozze[f.id];
  const salvando = T.inCorso.has(`cart-${f.id}`);
  const img = h("img", { src: f.url, alt: `${nomeFoto(f.posizione)} del banco`, width: f.larghezza, height: f.altezza, draggable: "false" });
  const quadro = h("div", {
    class: "bfoto",
    style: `aspect-ratio:${f.larghezza} / ${f.altezza}`,
    onclick: (e) => {
      if (e.target !== quadro && e.target !== img) return;
      if (N.scelto) {
        N.scelto = null;
        return disegna();
      }
      if (cart.length >= MAX_CARTELLINI) return toast(`Al massimo ${MAX_CARTELLINI} cartellini per foto.`);
      N.posa = { fotoId: f.id, ...posizioneCartellino({ x: e.clientX, y: e.clientY }, quadro.getBoundingClientRect()) };
      N.q = "";
      disegna();
    },
  }, img,
  N.posa?.fotoId === f.id ? h("i", { class: "punto-posa", style: `left:${N.posa.x}%;top:${N.posa.y}%`, "aria-hidden": "true" }) : null,
  ...cart.map((c) => cartellinoBanco(f, c)));
  const scelto = N.scelto?.fotoId === f.id ? cart.find((c) => c.prodottoId === N.scelto.prodottoId) : null;
  const fuori = cart.filter((c) => vistaCartellino(c, prodottoDi(c.prodottoId), adesso()).stato === "fuori").length;
  const tolti = Array.isArray(T.prodottiTutti) && T.prodottiTutti.length > 0 ? cart.filter((c) => !prodottoDi(c.prodottoId)).length : 0;
  const conferma = N.conferma === f.id;
  return h("article", { class: "bcard" },
    h("div", { class: "bcard-su" },
      h("strong", {}, nomeFoto(f.posizione)),
      h("span", {}, `${plurale(cart.length, "cartellino", "cartellini")}${fuori ? ` · ${fuori} non in vendita` : ""}${sporca ? " · da salvare" : ""}`),
    ),
    quadro,
    tolti
      ? h("p", { class: "aiuto" }, `${plurale(tolti, "cartellino", "cartellini")} di un prodotto tolto: ${tolti === 1 ? "lo tocchi e lo tolga" : "li tocchi e li tolga"}. Al salvataggio spariscono comunque.`)
      : null,
    scelto
      ? h("div", { class: "cart-scelto", role: "status" },
        h("span", {}, vistaCartellino(scelto, prodottoDi(scelto.prodottoId), adesso()).nome),
        h("button", {
          class: "pill arancio",
          onclick: () => { cambiaBozza(f, cart.filter((c) => c.prodottoId !== scelto.prodottoId)); N.scelto = null; disegna(); },
        }, "Togli"),
        h("button", { class: "pill chiara", onclick: () => { N.scelto = null; disegna(); } }, "Chiudi"))
      : null,
    h("div", { class: "bt" },
      h("button", { class: "pill lime", disabled: !sporca || salvando, onclick: () => salvaCartelliniFoto(f) }, salvando ? "Salvo..." : "Salva cartellini"),
      sporca ? h("button", { class: "pill chiara", disabled: salvando, onclick: () => { delete N.bozze[f.id]; N.scelto = null; disegna(); } }, "Annulli") : null,
    ),
    conferma
      ? h("div", { class: "conferma", role: "alertdialog", "aria-label": "Togliere la foto" },
        h("p", {}, eAnta(f.posizione)
          ? `Togliere ${nomeFoto(f.posizione).toLowerCase()} dal banco? Spariscono anche i suoi cartellini.`
          : `Togliere la foto ${f.posizione} dal banco? Spariscono anche i suoi cartellini e le sue ante.`),
        h("div", { class: "bt" },
          h("button", { class: "pill scura", disabled: T.inCorso.has(`foto-${f.id}`), onclick: () => togliFoto(f) }, "Sì, togli"),
          h("button", { class: "pill chiara", onclick: () => { N.conferma = null; disegna(); } }, "Annulla")))
      : h("div", { class: "bt piccoli" },
        tastoFoto("Sostituisci", "chiara", (file) => sceltaFotoBanco(f.posizione, file)),
        h("button", { class: "pill chiara", onclick: () => { N.conferma = f.id; disegna(); } }, "Togli foto")),
  );
}

/** Foto appena scelta: anteprima, spunta obbligatoria e «Pubblica». */
function schedaCarica() {
  const N = T.neg;
  const c = N.carica;
  const inCorso = T.inCorso.has("neg-foto");
  const sostituisce = (N.dati?.banco ?? []).some((f) => f.posizione === c.posizione);
  return h("article", { class: "bcard nuova" },
    h("div", { class: "bcard-su" },
      h("strong", {}, nomeFoto(c.posizione)),
      h("span", {}, sostituisce ? "anteprima · prende il posto di quella di adesso" : "anteprima · non ancora pubblicata"),
    ),
    sostituisce ? h("p", { class: "aiuto" }, TESTO_SOSTITUISCE) : null,
    h("div", { class: "bfoto", style: `aspect-ratio:${c.larghezza} / ${c.altezza}` }, h("img", { src: c.url, alt: "Anteprima della foto" })),
    spunta(N.spunta, (v) => { N.spunta = v; disegna(); }),
    h("div", { class: "bt" },
      h("button", { class: "pill lime grande", disabled: !puoPubblicare({ foto: true, spunta: N.spunta, inCorso }), onclick: () => pubblicaFoto() }, inCorso ? "Pubblico..." : "Pubblica"),
      h("button", { class: "pill chiara", disabled: inCorso, onclick: () => { URL.revokeObjectURL(c.url); N.carica = null; N.spunta = false; disegna(); } }, "Annulli"),
    ),
    h("p", { class: "consiglio" }, eAnta(c.posizione) ? "Scatti l'anta di fronte, da vicino e dritta" : "Scatti di fronte, dalla posizione della telecamera"),
  );
}

function spunta(acceso, cambia) {
  return h("label", { class: `spunta${acceso ? " on" : ""}` },
    h("input", { type: "checkbox", checked: acceso, onchange: (e) => cambia(e.target.checked) }),
    h("i", { "aria-hidden": "true" }),
    h("span", {}, "In questa foto non ci sono persone riconoscibili"),
  );
}

function slotVuoto(posizione) {
  const lavora = T.neg.lavora === posizione;
  return h("article", { class: "bcard vuota" },
    h("div", { class: "vuota-dentro" },
      h("strong", {}, `Foto ${posizione} del banco`),
      h("p", {}, "Una foto del banco com'è oggi: i clienti la scorrono e toccano i cartellini."),
      lavora ? h("p", { class: "lavora" }, "Preparo la foto...") : tastoFoto("Carica foto", "lime grande", (file) => sceltaFotoBanco(posizione, file)),
      h("p", { class: "consiglio" }, "Scatti di fronte, dalla posizione della telecamera"),
    ),
  );
}

/** Spazio per l'anta successiva della foto intera: i clienti la vedono a tutto schermo toccando la foto intera. */
function slotAnta(posizione) {
  const lavora = T.neg.lavora === posizione;
  return h("article", { class: "bcard vuota anta" },
    h("div", { class: "vuota-dentro" },
      h("strong", {}, `${nomeFoto(posizione)}`),
      h("p", {}, "La foto ravvicinata di un'anta: i clienti la aprono toccando la foto intera e ci vedono i pallini."),
      lavora ? h("p", { class: "lavora" }, "Preparo le foto...") : tastoFotoMulti("Aggiungi ante", "chiara grande", (files) => sceltaAnte(Math.floor(posizione / 10), files)),
      lavora ? null : h("p", { class: "consiglio" }, "Può sceglierle tutte insieme dalla galleria, toccandole da sinistra a destra"),
    ),
  );
}

function parteBanco() {
  const N = T.neg;
  const tutte = [...(N.dati.banco ?? [])].sort((a, b) => a.posizione - b.posizione);
  const intere = tutte.filter((f) => !eAnta(f.posizione));
  const libera = [1, 2, 3, 4].slice(0, POSIZIONI_BANCO).find((p) => !intere.some((f) => f.posizione === p));
  const scheda = (f) => (N.carica?.posizione === f.posizione ? schedaCarica() : schedaFotoBanco(f));
  const fuori = [];
  for (const f of intere) {
    fuori.push(scheda(f));
    // le sue ante, poi lo spazio per la prossima (fino a 8)
    for (const a of tutte) if (eAnta(a.posizione) && Math.floor(a.posizione / 10) === f.posizione) fuori.push(scheda(a));
    const prossima = prossimaAnta(tutte, f.posizione);
    if (N.lotto?.foto === f.posizione) fuori.push(schedaLotto());
    else if (prossima && N.carica?.posizione === prossima) fuori.push(schedaCarica());
    else if (prossima) fuori.push(slotAnta(prossima));
  }
  if (N.carica && !eAnta(N.carica.posizione) && !intere.some((f) => f.posizione === N.carica.posizione)) fuori.push(schedaCarica());
  else if (libera && N.carica?.posizione !== libera) fuori.push(slotVuoto(libera));
  return [
    h("p", { class: "aiuto" }, `Fino a ${POSIZIONI_BANCO} foto intere, ognuna con le sue ante (fino a 8). Tocchi un punto vuoto della foto per posare un cartellino, lo trascini per spostarlo, lo tocchi per toglierlo. Il prezzo lo prende sempre dai Prodotti.`),
    ...fuori,
  ];
}

/** Scelta del prodotto da posare nel punto toccato: ricerca, prima quelli in vendita. */
function foglioPosa() {
  const N = T.neg;
  const f = (N.dati?.banco ?? []).find((x) => x.id === N.posa.fotoId);
  if (!f) return null;
  const elenco = h("div", { class: "posa-elenco" });
  const riempi = () => {
    if (!T.prodottiTutti) return elenco.replaceChildren(h("p", { class: "vuoto-msg" }, "Un momento..."));
    const v = prodottiDaPosare(T.prodottiTutti, cartelliniDi(f), N.q).slice(0, 80);
    if (!v.length) return elenco.replaceChildren(h("p", { class: "vuoto-msg" }, "Nessun prodotto con questo nome."));
    elenco.replaceChildren(...v.map((p) => {
      const vc = vistaCartellino({ prodottoId: p.id, x: 0, y: 0 }, p, adesso());
      return h("button", {
        class: `posa-voce ${vc.stato}`,
        onclick: () => {
          cambiaBozza(f, [...cartelliniDi(f), { prodottoId: p.id, x: N.posa.x, y: N.posa.y }]);
          N.posa = null;
          disegna();
        },
      }, h("span", {}, p.nome), h("b", {}, vc.stato === "vendita" ? `${vc.testo} €` : vc.testo));
    }));
  };
  const campo = h("input", {
    type: "search",
    placeholder: "Cerchi un prodotto",
    "aria-label": "Cerchi il prodotto da posare",
    value: N.q,
    autocomplete: "off",
    oninput: (e) => { N.q = e.target.value; riempi(); },
  });
  riempi();
  return h("div", { class: "posa-velo", onclick: (e) => { if (e.target === e.currentTarget) { N.posa = null; disegna(); } } },
    h("section", { class: "posa", role: "dialog", "aria-label": "Prodotto da posare" },
      h("div", { class: "posa-su" },
        h("strong", {}, "Quale prodotto mette qui?"),
        h("button", { class: "pill chiara", onclick: () => { N.posa = null; disegna(); } }, "Annulli")),
      h("label", { class: "cercaf" }, icona(SVG.cerca), campo),
      elenco,
    ),
  );
}

// ---- storie
async function sceltaFotoStoria(file) {
  const S = T.neg.storia;
  if (!file || !S) return;
  T.neg.lavora = "storia";
  disegna();
  try {
    const f = await preparaFoto(file, LATO_STORIA);
    if (S.foto) URL.revokeObjectURL(S.foto.url);
    S.foto = f;
    S.spunta = false;
  } catch (e) {
    toast(e.message);
  }
  T.neg.lavora = null;
  disegna();
}

const pubblicaStoria = unaAllaVolta(async () => {
  const N = T.neg;
  const S = N.storia;
  const testo = (S?.testo ?? "").trim();
  if (!S || !testo || !puoPubblicare({ foto: !!S.foto, spunta: S.spunta, inCorso: T.inCorso.has("neg-storia") })) return;
  T.inCorso.add("neg-storia");
  disegna();
  const r = await api.nuovaStoria({ categoria: S.categoria, testo, jpeg: S.foto.b64, larghezza: S.foto.larghezza, altezza: S.foto.altezza });
  T.inCorso.delete("neg-storia");
  if (r.ok) {
    URL.revokeObjectURL(S.foto.url);
    N.storia = null;
    toast("Storia pubblicata: resta 24 ore.", "ok");
  } else {
    toast(r.errore);
  }
  // anche dopo un errore di rete: se la storia è arrivata si vede nell'elenco prima di riprovare
  await caricaNegozio();
  disegna();
});

async function togliStoria(s) {
  const k = `storia-${s.id}`;
  if (T.inCorso.has(k)) return;
  T.inCorso.add(k);
  disegna();
  const r = await api.togliStoria(s.id);
  T.inCorso.delete(k);
  T.neg.conferma = null;
  if (r.ok) toast("Storia tolta.", "ok");
  else toast(r.errore);
  await caricaNegozio();
  disegna();
}

function nomeCategoria(c) {
  return c === "laboratorio" ? "Laboratorio" : T.neg.dati?.negozio?.titolareNome || "Raffaele";
}

function formStoria() {
  const N = T.neg;
  const S = N.storia;
  const inCorso = T.inCorso.has("neg-storia");
  const conta = h("span", { class: "conta-car" }, `${S.testo.length}/${MAX_TESTO_STORIA}`);
  const pubblica = h("button", { class: "pill lime grande", onclick: () => pubblicaStoria() }, inCorso ? "Pubblico..." : "Pubblica");
  const aggiorna = () => {
    conta.textContent = `${S.testo.length}/${MAX_TESTO_STORIA}`;
    pubblica.disabled = !S.testo.trim() || !puoPubblicare({ foto: !!S.foto, spunta: S.spunta, inCorso });
  };
  aggiorna();
  const cat = (id) => h("button", {
    class: S.categoria === id ? "on" : "",
    "aria-pressed": S.categoria === id ? "true" : "false",
    onclick: () => { S.categoria = id; disegna(); },
  }, nomeCategoria(id));
  return h("article", { class: "bcard nuova storia-form" },
    h("div", { class: "bcard-su" }, h("strong", {}, "Nuova storia"), h("span", {}, "resta 24 ore")),
    h("div", { class: "storia-su" },
      S.foto
        ? h("div", { class: "storia-anteprima", style: `aspect-ratio:${S.foto.larghezza} / ${S.foto.altezza}` },
          h("img", { src: S.foto.url, alt: "Anteprima della storia" }),
          S.testo.trim() ? h("p", {}, S.testo.trim()) : null)
        : h("div", { class: "storia-anteprima vuota" }, N.lavora === "storia" ? "Preparo la foto..." : "La foto in verticale rende di più"),
      h("div", { class: "storia-campi" },
        tastoFoto(S.foto ? "Cambia foto" : "Scelga la foto", S.foto ? "chiara" : "lime", (file) => sceltaFotoStoria(file)),
        h("small", { class: "etich" }, "Di chi è"),
        h("div", { class: "seg chiaro", role: "group", "aria-label": "Categoria della storia" }, cat("raffaele"), cat("laboratorio")),
      ),
    ),
    h("label", { class: "etich", for: "testo-storia" }, "Testo ", conta),
    h("textarea", {
      id: "testo-storia",
      rows: "2",
      maxlength: String(MAX_TESTO_STORIA),
      placeholder: "Per esempio: arrivate stamattina le clementine del Metapontino",
      value: S.testo,
      oninput: (e) => { S.testo = e.target.value; aggiorna(); },
    }),
    spunta(S.spunta, (v) => { S.spunta = v; disegna(); }),
    h("div", { class: "bt" },
      pubblica,
      h("button", { class: "pill chiara", disabled: inCorso, onclick: () => { if (S.foto) URL.revokeObjectURL(S.foto.url); N.storia = null; disegna(); } }, "Annulli"),
    ),
  );
}

function parteStorie() {
  const N = T.neg;
  const adesso_ = adesso();
  const storie = [...(N.dati.storie ?? [])].sort((a, b) => Date.parse(b.creata) - Date.parse(a.creata));
  const piene = storie.length >= MAX_STORIE;
  return [
    N.storia
      ? formStoria()
      : h("div", { class: "bt" },
        h("button", {
          class: "pill lime grande",
          disabled: piene,
          onclick: () => { N.storia = { categoria: "raffaele", testo: "", foto: null, spunta: false }; disegna(); },
        }, "Nuova storia"),
        h("span", { class: "aiuto" }, piene ? "Ci sono già 10 storie: ne tolga una." : `${storie.length} di ${MAX_STORIE} · ognuna resta 24 ore`)),
    storie.length
      ? storie.map((s) => {
        const conferma = N.conferma === s.id;
        return h("article", { class: "storia-riga" },
          h("img", { src: s.url, alt: "", loading: "lazy" }),
          h("div", { class: "storia-testo" },
            h("small", { class: s.categoria === "laboratorio" ? "cat lab" : "cat" }, nomeCategoria(s.categoria)),
            h("p", {}, s.testo),
            h("span", { class: "scade" }, testoScadenza(scadenzaStoria(s), adesso_)),
            conferma
              ? h("div", { class: "bt" },
                h("button", { class: "pill scura", disabled: T.inCorso.has(`storia-${s.id}`), onclick: () => togliStoria(s) }, "Sì, togli"),
                h("button", { class: "pill chiara", onclick: () => { N.conferma = null; disegna(); } }, "Annulla"))
              : h("div", { class: "bt" }, h("button", { class: "pill chiara", onclick: () => { N.conferma = s.id; disegna(); } }, "Togli")),
          ),
        );
      })
      : h("p", { class: "vuoto-msg" }, "Nessuna storia in questo momento."),
  ];
}

// ---- richieste dei clienti
function parteRichieste() {
  const N = T.neg;
  if (N.erroreRichieste) return [h("p", { class: "errore-box" }, N.erroreRichieste)];
  if (!N.richieste) return [h("p", { class: "vuoto-msg" }, "Un momento...")];
  if (!N.richieste.length) return [h("p", { class: "vuoto-msg" }, "Ancora nessuna richiesta. I clienti la scrivono in «Cosa vorrebbe trovare?».")];
  return [
    h("p", { class: "aiuto" }, "Quello che i clienti vorrebbero trovare al banco. Le nuove sono in evidenza."),
    ...N.richieste.map((r) =>
      h("article", { class: N.nuove.has(r.id) ? "richiesta nuova" : "richiesta" },
        h("div", { class: "r-su" },
          h("span", { class: "in", "aria-hidden": "true" }, iniziali(r.nome)),
          h("span", { class: "chi" }, h("strong", {}, r.nome), h("span", {}, giornoTesto(r.giorno))),
          N.nuove.has(r.id) ? h("em", {}, "Nuova") : null),
        h("p", {}, r.testo))
    ),
  ];
}

function negozio() {
  const N = T.neg;
  const seg = (id, nome, n) =>
    h("button", {
      class: N.parte === id ? "on" : "",
      "aria-pressed": N.parte === id ? "true" : "false",
      onclick: () => {
        N.parte = id;
        N.posa = null;
        N.scelto = null;
        N.conferma = null;
        disegna();
        if (id === "richieste") caricaRichieste();
      },
    }, n === null ? nome : `${nome} · ${n}`);
  let corpo;
  if (!N.dati) corpo = [N.errore ? h("p", { class: "errore-box" }, N.errore) : h("p", { class: "vuoto-msg" }, "Un momento...")];
  else corpo = { banco: parteBanco, storie: parteStorie, richieste: parteRichieste }[N.parte]();
  const nuove = N.dati?.richiesteNuove ?? 0;
  return [
    testa("Negozio", () => cambiaTab("oggi")),
    h("div", { class: "seg", role: "group", "aria-label": "Parti della sezione Negozio" },
      seg("banco", "Banco", `${(N.dati?.banco ?? []).filter((f) => !eAnta(f.posizione)).length}/${POSIZIONI_BANCO}`),
      seg("storie", "Storie", N.dati?.storie?.length ?? 0),
      seg("richieste", "Richieste", nuove > 0 ? nuove : null)),
    h("section", { class: "foglio" }, h("div", { class: "dentro negozio-banco" }, ...corpo)),
    N.posa ? foglioPosa() : null,
  ];
}

// ------------------------------------------------------------------ avvio
let giro = null;

/** L'ordine della notifica: scheda «Ordini», nel gruppo giusto, evidenziato. */
function apriOrdineNotifica(id) {
  const o = T.ordini.find((x) => x.id === id);
  if (!o) return toast("Quell'ordine non è fra quelli in corso.", "ok");
  T.tab = "ordini";
  T.seg = DA_PREPARARE.includes(o.stato) ? "prep" : GIRO.includes(o.stato) ? "giro" : "fatti";
  T.evidenzia = id;
}
function scorriAllEvidenziato() {
  requestAnimationFrame(() => main.querySelector(".ord.evidenziato")?.scrollIntoView({ block: "center" }));
}

async function avviaTitolare() {
  if (ordineDaAprire) {
    const id = ordineDaAprire;
    ordineDaAprire = null;
    if (await caricaOrdini()) apriOrdineNotifica(id);
  }
  disegna();
  if (T.evidenzia) scorriAllEvidenziato();
  Promise.all([caricaOrdini(), caricaProposte(), caricaAvviso(), caricaNegozio()]).then(() => { if (!T.prep && !occupato(main)) disegna(); });
  // T.oggi c'è già (letto da avvia o entraNegozio prima di arrivare qui): caricaProposte sa se chiedere l'elenco
  giro ??= setInterval(async () => {
    if (T.prep || T.conferma || T.verifica || T.mod || T.avviso.conferma || occupato(main) || document.hidden || decidendo()) return;
    if (T.tab !== "oggi" && T.tab !== "ordini") return;
    await Promise.all([caricaOggi(), caricaOrdini(), ...(T.tab === "oggi" ? [caricaAvviso()] : [])]);
    if (!T.prep && !T.conferma && !T.verifica && !T.mod && !T.avviso.conferma && !occupato(main)) disegna();
  }, 30000);
}

async function avvia() {
  if (!codice) return paginaSenzaCodice(hashIniziale) === "primo-avvio" ? mostraPrimoAvvio() : linkNonValido();
  muro(h("p", {}, "Un momento..."));
  const c = await api.chi();
  const r = ruoloDaRisposta(c);
  // codice rifiutato dal server (401/403): si cancella quello salvato. Un errore di rete o del server non cancella nulla.
  if (r === "nessuno") return erroreAvvio(c);
  chi = c.dati;
  ruolo = r;
  // il supervisore che tocca una notifica entra in Galatina (le sue notifiche sono solo di lì), e lì resta
  const salvato = depositoNegozio.leggi();
  const n = negozioIniziale(chi, salvato, !!ordineDaAprire);
  if (r === "supervisore" && n && n !== salvato) depositoNegozio.salva(n);
  if (r === "supervisore") return n ? entraNegozio(n) : sceltaNegozio();
  if (!n) return mostraLinkNonValido();
  negozioId = n;
  const nome = nomeBreve(chi.negozio?.nome ?? "");
  impostaNegozio(nome);
  if (r === "titolare") {
    const t = await api.oggi();
    if (!t.ok) return erroreAvvio(t);
    T.oggi = t.dati;
    document.title = `Banco ${nome}`;
    return avviaTitolare();
  }
  const p = await api.daPreparare();
  if (!p.ok) return erroreAvvio(p);
  document.title = `Preparazione ${nome}`;
  const daAprire = ordineDaAprire;
  ordineDaAprire = null;
  return avviaDipendente(ctx, p.dati.ordini, daAprire);
}
avvia();
