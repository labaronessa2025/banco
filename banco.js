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
// Tessera (16/12/2026): scheda «Tessera» (titolare; supervisore solo dentro Galatina) con gli scontrini da controllare
// (foto, dati letti, motivo, «Approva» con i dati correggibili, «Rifiuta» con il motivo), «Usa un buono» e la tessera di
// un cliente (timbri in più o in meno con il motivo, buoni da annullare, compleanno). In «Oggi» il numero arancione.
// Vendere (19/12/2026): scheda «Vendere» (titolare; supervisore solo dentro Galatina) con i regali da sbloccare («Pagato:
// sblocca», contanti o POS), i preventivi da rispondere, i codici sconto e kit, formati convenienza e cassette; il numero
// arancione conta regali e preventivi da fare. In «Prodotti» «Glielo prepariamo noi» e «Porzione per persona (g)».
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
  righeTessera,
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
  provaAppleTesto,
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
  buonoBancoTesto,
  compleannoTesto,
  corpoApprova,
  lettoScontrinoTesto,
  linkFotoSicuro,
  mancanoDatiScontrino,
  motivoBancoTesto,
  dividiScontrini,
  nomeCorto,
  normalizzaCodiceBuono,
  puoRifiutare,
  puoUsareTessera,
  tesseraDelNegozio,
  quandoScontrinoTesto,
  chiaveCorrezione,
  firmaCorrezione,
  quantiCorrezione,
  timbriStimati,
  unaPerChiave,
  centPreventivo,
  corpoCodice,
  corpoKit,
  porzioneDaTesto,
  puoRispondere,
  testoCodice,
  testoPreventivo,
  testoRegalo,
  testoSbloccato,
  MAX_NOTA_BANCO,
  notaDaSalvare,
  quantitaRigaTesto,
  testoOgni,
  testoPrenotato,
  testoSparito,
  testoSpesaFissa,
  testoStatoMagazzino,
  testoRigaMagazzino,
  testoProposta,
  testoNonCollegati,
  contoPrimaFila,
  testoEccedenza,
  idMagazzinoDaSelect,
  testoSpariti,
  testoElencoNonLetto,
  testoWhatsAppSparito,
  linkWhatsApp,
  testoContattato,
  testoPreferenze,
  confrontoNumeri,
  testoTratto,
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
/** La scheda Tessera c'è: Tessera accesa nel negozio (Task 19) e negozio di chi guarda (il supervisore solo a Galatina). */
const tesseraQui = () => puoUsareTessera(ruolo, negozioId, tesseraDelNegozio(chi, negozioId));
/** «Vendere» è del titolare; il supervisore solo dentro Galatina (come il server). */
const vendereQui = () => !altroNegozio(ruolo, negozioId);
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
    cli: {
      q: "", elenco: null, scelto: null, codice: null, errore: null, ordini: null, erroreOrdini: null,
      // blocco 5, solo dove si può usare «Vendere»: scheda del cliente scelto, sua nota, «Non ordinano da un po'»
      scheda: null, erroreScheda: null, nota: null, spariti: null, erroreSpariti: null,
    },
    num: { periodo: "settimana", dati: { settimana: null, mese: null }, errore: null }, // «Numeri» (blocco 6): un tratto per periodo
    pren: { ordini: null, errore: null }, // «Prenotati» in Ordini (GET /t/prenotati)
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
    tes: statoTessera(),
    ven: statoVendere(),
    // blocco 6: magazzino come suggerimento (solo Galatina), «Da smaltire» e «In prima fila oggi»
    mag: { dati: null, elenco: null, aperto: false, scelte: {} },
    ecc: null, // GET /t/eccedenze, solo con almeno una proposta in «Oggi»
    eccScelta: null, // magProdottoId con più prodotti collegati: prima la scelta
    pf: null, // { accesi, massimo } da GET /t/prodotti
  };
}
const T = statoIniziale();
/** Tutto da capo (cambio di negozio): niente di un negozio resta nella pagina dell'altro. */
function azzera() {
  Object.assign(T, statoIniziale());
  clearTimeout(attesaRicerca);
  clearTimeout(attesaTessera);
}

async function caricaOggi() {
  const r = await api.oggi();
  if (r.ok) T.oggi = r.dati;
  else toast(r.errore);
  if (r.ok) await Promise.all([caricaProposte(), caricaEccedenze()]);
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
    T.pf = r.dati.primaFila ?? null;
  } else toast(r.errore);
}

// ------------------------------------------------------------------ disegno
function disegna() {
  if (T.prep || fermato) return;
  main.className = "";
  // la scheda Tessera non c'è dove la Tessera è spenta (Task 19): si torna a Oggi
  if (T.tab === "tessera" && !tesseraQui()) T.tab = "oggi";
  if (T.tab === "vendere" && !vendereQui()) T.tab = "oggi";
  if (T.seg === "pren" && !vendereQui()) T.seg = "prep";
  if (T.tab === "numeri" && !vendereQui()) T.tab = "oggi"; // come le rotte: 403 dove «Vendere» non c'è
  const viste = { oggi, ordini, prodotti, vendere, clienti, negozio, tessera, numeri };
  main.replaceChildren(...viste[T.tab]().filter(Boolean)); // un null diventerebbe la scritta «null»
  basso.replaceChildren(barra());
  disegnaBarraNegozi();
}

const ICONE = {
  oggi: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
  ordini: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  prodotti: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15"/><path d="M5 19l8-8"/></svg>',
  clienti: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  tessera: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><path d="M7 15h4"/></svg>',
  vendere: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v8H4v-8"/><path d="M2 7h20v5H2z"/><path d="M12 20V7"/><path d="M12 7c-1.5-3-5-3.5-5-1s3 1 5 1c2 0 5 1.5 5-1s-3.5-2-5 1"/></svg>',
  negozio: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6c0 1.7-1.3 3-3 3s-3-1.3-3-3c0 1.7-1.3 3-3 3s-3-1.3-3-3c0 1.7-1.3 3-3 3s-3-1.3-3-3z"/><path d="M10 20v-5h4v5"/></svg>',
};

function barra() {
  const daFare = T.ordini.filter((o) => DA_PREPARARE.includes(o.stato)).length;
  const voce = (id, nome, badge) =>
    h("button", { class: T.tab === id ? "on" : "", "aria-current": T.tab === id ? "page" : null, onclick: () => cambiaTab(id) },
      h("i", {}, icona(ICONE[id])), nome, badge ? h("em", {}, String(badge)) : null);
  return h("nav", { class: "tab", "aria-label": "Sezioni" },
    voce("oggi", "Oggi", T.oggi?.proposte), voce("ordini", "Ordini", daFare), voce("prodotti", "Prodotti"), vendereQui() ? voce("vendere", "Vendere", daFareVendere()) : null, voce("clienti", "Clienti"),
    puoScrivereContenuti(ruolo, negozioId) ? voce("negozio", "Negozio", T.neg.dati?.richiesteNuove) : null,
    tesseraQui() ? voce("tessera", "Tessera", T.oggi?.scontriniDaControllare) : null);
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
  if (id === "ordini") await Promise.all([caricaOrdini(), caricaStorico(), caricaPrenotati()]);
  if (id === "numeri") await caricaNumeri();
  if (id === "clienti") await Promise.all([caricaSpariti(), T.cli.scelto ? caricaScheda(T.cli.scelto) : null]);
  if (id === "prodotti") await Promise.all([T.prodotti ? null : caricaProdotti(), caricaMagazzino()]);
  if (id === "vendere") {
    T.ven.paga = null;
    T.ven.risponde = null;
    T.ven.kitAperto = null;
    await caricaVendere();
  }
  if (id === "tessera") {
    T.tes.foto = null;
    await caricaScontrini();
  }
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
      riquadroScontrini(),
      riquadroDaSmaltire(),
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
      ...(vendereQui() ? righeSpariti(g) : []),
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

/**
 * «Oggi», dove c'è «Vendere»: la riga «4 clienti abituali non ordinano da un po'» (apre l'elenco, solo se ce ne sono) e il
 * tasto «Numeri». Nessun messaggio parte da qui.
 */
function righeSpariti(g) {
  const sp = testoSpariti(g.spariti);
  return [
    sp
      ? h("button", { class: "rigav vetro", onclick: () => cambiaTab("clienti") },
        h("span", { class: "txt" }, h("strong", {}, sp), h("span", {}, "Apra l'elenco: decide lei se scrivere o chiamare")))
      : null,
    h("button", { class: "rigav vetro", onclick: () => cambiaTab("numeri") },
      h("span", { class: "txt" }, h("strong", {}, "Numeri"), h("span", {}, "Settimana e mese a confronto con il periodo prima"))),
  ];
}

// ------------------------------------------------------------------ Numeri (blocco 6): solo dove c'è «Vendere»
async function caricaNumeri() {
  const N = T.num;
  const periodo = N.periodo;
  const r = await api.numeri(periodo);
  if (r.ok) {
    N.dati[periodo] = r.dati;
    if (N.periodo === periodo) N.errore = null;
  } else if (N.periodo === periodo) {
    N.errore = r.errore;
  }
  if (T.tab === "numeri" && !occupato(main)) disegna();
}

function numeri() {
  return [
    testa("Numeri", () => cambiaTab("oggi")),
    h("section", { class: "foglio" }, h("div", { class: "dentro tes ven" }, panNumeri())),
  ];
}

function panNumeri() {
  const N = T.num;
  const d = N.dati[N.periodo];
  const scegli = (periodo, nome) =>
    h("button", {
      class: N.periodo === periodo ? "on" : "",
      "aria-pressed": N.periodo === periodo ? "true" : "false",
      onclick: () => { N.periodo = periodo; N.errore = null; disegna(); caricaNumeri(); },
    }, nome);
  const corpo = [];
  if (!d && N.errore) {
    corpo.push(
      h("p", { class: "errore-box" }, N.errore),
      h("div", { class: "az" }, h("button", { class: "cor", onclick: () => { N.errore = null; disegna(); caricaNumeri(); } }, "Riprovi")),
    );
  } else if (!d) {
    corpo.push(h("p", { class: "vuoto-msg" }, "Un momento..."));
  } else {
    corpo.push(
      h("p", { class: "avviso-num", role: "note" }, d.avviso),
      h("p", { class: "sotto" }, `${testoTratto(d.attuale)} contro ${testoTratto(d.prima)}`),
      h("div", { class: "num-righe" }, ...confrontoNumeri(d.attuale, d.prima).map((r) =>
        h("div", { class: "num-riga" },
          h("span", { class: "et" }, r.etichetta),
          h("b", {}, r.attuale),
          h("span", { class: `dif ${r.diff.verso}` }, r.diff.testo),
          h("small", {}, `prima: ${r.prima}`)))),
      h("h4", {}, "I più ordinati"),
      d.attuale.piuOrdinati.length === 0
        ? h("p", { class: "sotto" }, "Nessun ordine in questo periodo.")
        : h("ol", { class: "piu-ordinati" }, d.attuale.piuOrdinati.map((x) =>
          h("li", {}, h("span", {}, x.nome), h("b", {}, x.ordini === 1 ? "1 ordine" : `${x.ordini} ordini`)))),
    );
    if (N.errore) corpo.push(h("p", { class: "errore-box" }, N.errore));
  }
  return h("div", { class: "pan numeri-pan", role: "region", "aria-label": "Numeri" },
    h("div", { class: "seg", role: "group", "aria-label": "Periodo" }, scegli("settimana", "Questa settimana"), scegli("mese", "Questo mese")),
    ...corpo,
  );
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
  const conta = (id) => {
    if (id === "fatti") return fatti().length;
    if (id === "pren") return T.pren.ordini?.length ?? T.oggi?.prenotati ?? 0;
    return T.ordini.filter((o) => SEGMENTI[id].includes(o.stato)).length;
  };
  const seg = (id, nome) =>
    h("button", {
      class: T.seg === id ? "on" : "", "aria-pressed": T.seg === id ? "true" : "false",
      onclick: () => {
        T.seg = id; T.conferma = null; T.verifica = null; T.aperto = null; T.evidenzia = null;
        disegna();
        if (id === "pren") caricaPrenotati().then(ridisegnaOrdini);
      },
    }, `${nome} · ${conta(id)}`);
  const elenco = T.seg === "pren" ? [] : T.seg === "fatti" ? fatti() : T.ordini.filter((o) => SEGMENTI[T.seg].includes(o.stato));
  const vuoto = { prep: "Nessun ordine da preparare.", giro: "Nessun ordine pronto o in giro.", fatti: "Nessun ordine chiuso oggi." };
  let corpo;
  if (T.seg === "pren") corpo = elencoPrenotati();
  else if (T.seg === "fatti" && passato && T.storico.errore) corpo = h("p", { class: "errore-box" }, T.storico.errore);
  else if (T.seg === "fatti" && passato && !T.storico.ordini) corpo = h("p", { class: "vuoto-msg" }, "Un momento...");
  else if (elenco.length) corpo = elenco.map(schedaOrdine);
  else if (T.seg === "fatti" && passato) corpo = h("p", { class: "vuoto-msg" }, `Nessun ordine chiuso ${giornoTesto(giorno)}.`);
  else corpo = h("p", { class: "vuoto-msg" }, `${vuoto[T.seg]} L'elenco si aggiorna da solo.`);
  return [
    testa("Ordini", () => cambiaTab("oggi")),
    h("div", { class: vendereQui() ? "seg largo" : "seg", role: "group", "aria-label": "Gruppi di ordini" },
      seg("prep", "Da preparare"), seg("giro", "Giro"), seg("fatti", "Fatti"), vendereQui() ? seg("pren", "Prenotati") : null),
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

// ---- «Prenotati»: ordini per i giorni dopo oggi (regalo pagato, preventivo, spesa fissa), solo dove c'è «Vendere»
async function caricaPrenotati() {
  if (!vendereQui()) return;
  const r = await api.prenotati();
  if (r.ok) {
    T.pren = { ordini: r.dati.ordini, errore: null };
    if (T.oggi) T.oggi.prenotati = r.dati.ordini.length;
  } else {
    T.pren = { ordini: T.pren.ordini, errore: r.errore };
  }
}
function ridisegnaOrdini() {
  if (T.tab === "ordini" && !T.prep && !occupato(main)) disegna();
}

function elencoPrenotati() {
  const P = T.pren;
  if (!P.ordini && P.errore) {
    return [
      h("p", { class: "errore-box" }, P.errore),
      h("div", { class: "az" }, h("button", { class: "pill chiara", onclick: () => { T.pren.errore = null; disegna(); caricaPrenotati().then(ridisegnaOrdini); } }, "Riprovi")),
    ];
  }
  if (!P.ordini) return h("p", { class: "vuoto-msg" }, "Un momento...");
  if (P.ordini.length === 0) return h("p", { class: "vuoto-msg" }, "Nessun ordine prenotato per i prossimi giorni: regali pagati, preventivi accettati e spese fisse confermate arrivano qui.");
  return P.ordini.map(schedaPrenotato);
}

/** Un ordine prenotato: giorno e fascia, perché è prenotato, prodotti; arriva fra quelli da preparare nel suo giorno. */
function schedaPrenotato(o) {
  const aperto = T.aperto === o.id;
  const finale = typeof o.totaleFinaleCent === "number";
  const info = [`${giornoTesto(o.data)}, ${o.fascia}`, `n. ${o.numero}`];
  if (o.modalita === "consegna" && (o.indirizzo || o.comune)) info.push([o.indirizzo, o.comune].filter(Boolean).join(", "));
  const tel = soloCifre(o.telefono);
  return h("article", { class: "ord pren" },
    h("div", { class: "su" },
      riquadroOra(o),
      h("div", { class: "chi" }, h("strong", {}, o.nome), h("span", {}, modalitaTesto(o))),
      h("div", { class: "tot" }, formatoPrezzo(finale ? o.totaleFinaleCent : o.totaleStimatoCent), h("small", {}, finale ? "finale" : "stimato")),
    ),
    h("p", { class: "info" }, info.join(" · ")),
    o.note ? h("p", { class: "nota a-capo" }, o.note) : null,
    etichettaProva(o),
    h("span", { class: "stato-et giallo" }, testoPrenotato(o)),
    o.incassatoAlle ? h("span", { class: "stato-et", style: "margin-left:6px" }, `Pagato ${o.incassoMetodo === "pos" ? "con POS" : "in contanti"}`) : null,
    h("div", { class: "az" },
      h("button", { class: "pill chiara", "aria-expanded": aperto ? "true" : "false", onclick: () => { T.aperto = aperto ? null : o.id; disegna(); } },
        aperto ? "Chiuda i prodotti" : "Prodotti"),
      tel ? h("a", { class: "pill chiara", href: `https://wa.me/${tel}`, target: "_blank", rel: "noopener noreferrer" }, "WhatsApp") : null,
    ),
    aperto
      ? h("div", { class: "dett", role: "region", "aria-label": `Prodotti dell'ordine n. ${o.numero}` },
        h("ul", {},
          o.righe.map((r) =>
            h("li", {},
              h("div", { class: "r1" }, h("strong", {}, r.nome)),
              h("span", {}, quantitaRigaTesto(r.qtaMilli, r.unita, r.pezzi)),
              r.nota ? h("span", { class: "a-capo" }, r.nota) : null,
            )
          ),
        ),
      )
      : null,
  );
}

/**
 * Etichette del profilo: «PROVA APPLE: non preparare» (ordini e clienti di prova della revisione Apple, blocco 7) e «numero
 * da verificare» (ordini e clienti provvisori); niente per un profilo vero.
 */
function etichettaDaVerificare(x) {
  const t = numeroDaVerificareTesto(x);
  return [etichettaProva(x), t ? h("span", { class: "stato-et giallo da-verificare" }, t) : null];
}

/** «PROVA APPLE: non preparare» su ordini, clienti, regali e preventivi di prova; null altrimenti. */
function etichettaProva(x) {
  const t = provaAppleTesto(x);
  return t ? h("span", { class: "stato-et prova-apple" }, t) : null;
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
  const { omaggio } = righeTessera(o);
  return h("div", { class: "dett", role: "region", "aria-label": `Dettaglio dell'ordine n. ${o.numero}` },
    etichettaDaVerificare(o),
    omaggio ? h("p", { class: "nota omaggio" }, omaggio) : null,
    h("ul", {},
      det.righe.map((r) =>
        h("li", { class: r.esito === "Mancante" || r.esito === "Non preparata" ? "manca" : "" },
          h("div", { class: "r1" }, h("strong", {}, r.nome), h("b", {}, soldi(r.importoCent))),
          r.aggiunta ? h("em", { class: "aggiunta" }, "aggiunta") : null,
          h("span", {}, [`chiesto ${r.chiesto}`, r.reale ? `vero ${r.reale}` : null].filter(Boolean).join(" · ")),
          h("em", {}, r.esito),
        )
      ),
    ),
    o.modalita === "consegna" ? h("div", { class: "fila-dett" }, h("span", {}, "Consegna"), h("b", {}, soldi(det.consegnaCent))) : null,
    det.scontoCent !== null ? h("div", { class: "fila-dett" }, h("span", {}, "Buono della tessera"), h("b", {}, `− ${formatoPrezzo(det.scontoCent)}`)) : null,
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
  // l'ordine di prova della revisione Apple non si prepara (blocco 7): resta solo «Annulla»
  if (DA_PREPARARE.includes(o.stato) && o.prova !== true) az.push(tasto("Prepara", "scura", () => prepara(o)));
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
    righeTessera(o).buono ? h("p", { class: "info" }, `${righeTessera(o).buono}, già tolto dal totale`) : null,
    o.note ? h("p", { class: "nota" }, o.note) : null,
    righeTessera(o).omaggio ? h("p", { class: "nota omaggio" }, righeTessera(o).omaggio) : null,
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
        riquadroMagazzino(),
        h("label", { class: "cercaf" }, icona(SVG.cerca), campo),
        T.pf ? h("p", { class: "aiuto conto-pf" }, `In prima fila oggi: ${contoPrimaFila(T.pf.accesi, T.pf.massimo)}`) : null,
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

/** I campi del riquadro di modifica di un prodotto, all'apertura. */
function statoModifica(p) {
  return {
    id: p.id,
    testo: p.prezzoCent === null ? "" : formatoPrezzo(p.prezzoCent).replace(" €", ""),
    peso: p.pesoMedioG ? String(p.pesoMedioG / 1000).replace(".", ",") : "",
    prov: p.provenienza ?? "",
    porz: p.porzioneG ? String(p.porzioneG) : "",
    ...statoOfferta(p),
  };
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
          T.mod = inModifica ? null : statoModifica(p);
          ridisegnaProdotti(p.id);
          if (!inModifica && magazzinoAttivo() && !T.mag.elenco) caricaElencoMagazzino().then(() => { if (T.tab === "prodotti" && !occupato(main)) disegna(); });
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
    senza ? null : levaPrimaFila(p),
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
    campoMagazzino(p),
    vendereQui() ? modificaVendere(p) : null,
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
    const unisci = (x) => x.id === nuovo.id
      ? { ...nuovo, altriPrezzi: x.altriPrezzi, offerta: x.offerta, arrivatoOggi: x.arrivatoOggi, primaFila: x.primaFila, magProdottoId: x.magProdottoId }
      : x;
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

// ------------------------------------------------------------------ magazzino, «Da smaltire», prima fila (blocco 6)
// Il magazzino è solo un suggerimento: la disponibilità cambia solo con salvaProdotto, le offerte solo dal modulo di sempre.
const magazzinoAttivo = () => !!T.mag.dati && T.mag.dati.stato !== "spento";

async function caricaMagazzino() {
  const r = await api.magazzino();
  // rete o server in errore: il riquadro dice che non si legge, senza fermare i prodotti
  T.mag.dati = r.ok ? r.dati : { stato: "non_leggibile", conta: null, ultima: null, prodotti: [], nonCollegati: 0, legamiRotti: 0 };
  if (T.tab === "prodotti" && !occupato(main)) disegna();
}
/** Prodotti del magazzino (nome e reparto) e prodotti dell'app con il suggerito: serve ai collegamenti. */
async function caricaElencoMagazzino() {
  const r = await api.magazzinoProdotti();
  if (r.ok) T.mag.elenco = r.dati;
  else toast(r.errore);
}
async function caricaEccedenze() {
  if (!(T.oggi?.eccedenze > 0)) {
    T.ecc = null;
    return;
  }
  const r = await api.eccedenze();
  T.ecc = r.ok ? r.dati : null;
}

/** Il riquadro «Dal magazzino» in cima a Prodotti; assente con il magazzino spento. */
function riquadroMagazzino() {
  const m = T.mag.dati;
  const testo = testoStatoMagazzino(m);
  if (testo === null) return null;
  const righe = m.stato === "pronto" ? (m.prodotti ?? []).filter((r) => r.rimaste !== null || r.proposta) : [];
  const nonColl = testoNonCollegati(m.nonCollegati);
  return h("section", { class: "mag", "aria-label": "Dal magazzino" },
    h("strong", {}, "Dal magazzino"),
    h("p", { class: "aiuto" }, testo),
    ...righe.map((r) => {
      const p = prodottoDi(r.prodottoId);
      const occ = inVolo.occupata("mag-prop:" + r.prodottoId) || T.inCorso.has(r.prodottoId);
      return h("div", { class: "mag-riga" },
        h("div", { class: "nome" }, h("b", {}, r.nome), h("span", {}, testoRigaMagazzino(r, m.conta.quando))),
        r.proposta && p
          ? h("button", { class: "pill lime", disabled: occ, onclick: () => applicaProposta(r) }, testoProposta(r.proposta))
          : null);
    }),
    m.legamiRotti > 0 ? h("p", { class: "aiuto" }, `${plurale(m.legamiRotti, "collegamento non vale", "collegamenti non valgono")} più: il prodotto del magazzino è spento o non c'è.`) : null,
    nonColl
      ? h("button", {
        class: "pill chiara",
        "aria-expanded": T.mag.aperto ? "true" : "false",
        onclick: async () => {
          T.mag.aperto = !T.mag.aperto;
          disegna();
          if (T.mag.aperto && !T.mag.elenco) {
            await caricaElencoMagazzino();
            if (T.tab === "prodotti" && !occupato(main)) disegna();
          }
        },
      }, nonColl)
      : null,
    nonColl && T.mag.aperto ? elencoNonCollegati() : null,
  );
}

/** Il tocco su una proposta: si cambia la disponibilità come sempre (salvaProdotto), poi si rilegge il suggerimento. */
async function applicaProposta(r) {
  const p = prodottoDi(r.prodottoId);
  if (!p || !r.proposta) return;
  const x = inVolo("mag-prop:" + r.prodottoId, async () => {
    const disponibile = r.proposta === "disponibile";
    await salvaProdotto(p, { disponibile }, disponibile ? `${p.nome}: di nuovo disponibile.` : `${p.nome}: finito per oggi.`);
    await caricaMagazzino();
  });
  disegna();
  await x;
  if (T.tab === "prodotti" && !occupato(main)) disegna();
}

function elencoNonCollegati() {
  const E = T.mag.elenco;
  if (!E) return h("p", { class: "aiuto" }, "Un momento...");
  // elenco non letto (o magazzino spento): non si dice «tutti collegati» su un elenco vuoto per forza
  if (E.stato !== undefined && E.stato !== "pronto") {
    const nonLetto = testoElencoNonLetto(E);
    return nonLetto ? h("p", { class: "aiuto" }, nonLetto) : null;
  }
  const senzaLegame = E.prodotti.filter((u) => !u.magProdottoId);
  if (senzaLegame.length === 0) return h("p", { class: "aiuto" }, "Tutti i prodotti sono collegati.");
  return h("div", { class: "mag-nc" }, ...senzaLegame.map((u) => {
    const scelta = u.id in T.mag.scelte ? T.mag.scelte[u.id] : (u.suggerito ?? null);
    const occ = inVolo.occupata("mag-col:" + u.id);
    return h("div", { class: "mag-riga" },
      h("label", { class: "nome", for: `nc-${u.id}` }, h("b", {}, u.nome)),
      selezioneMagazzino(`nc-${u.id}`, scelta, (v) => { T.mag.scelte[u.id] = v; disegna(); }),
      h("button", { class: "pill lime", disabled: scelta === null || occ, onclick: () => collega(u.id, scelta) }, "Collega"));
  }));
}

/**
 * L'elenco dei prodotti accesi del magazzino (solo nome e reparto). I numeri del magazzino sono interi: `valore` e il
 * valore passato a `alCambio` sono numeri o null («Nessuno»), mai le stringhe del campo.
 */
function selezioneMagazzino(id, valore, alCambio) {
  return h("select", { id, "aria-label": "Prodotto del magazzino", onchange: (e) => alCambio(idMagazzinoDaSelect(e.target.value)) },
    h("option", { value: "", selected: valore === null }, "Nessuno"),
    ...T.mag.elenco.magazzino.map((m) => h("option", { value: String(m.id), selected: m.id === valore }, m.reparto ? `${m.nome} · ${m.reparto}` : m.nome)));
}

/** «Collega» (o «Nessuno»: null): una richiesta per prodotto. */
async function collega(prodottoId, magProdottoId) {
  const x = inVolo("mag-col:" + prodottoId, async () => {
    const r = await api.collegaMagazzino(prodottoId, magProdottoId ?? null);
    if (!r.ok) return toast(r.errore);
    toast(magProdottoId ? "Collegato al magazzino." : "Collegamento tolto.", "ok");
    delete T.mag.scelte[prodottoId];
    if (T.mod?.id === prodottoId) delete T.mod.mag;
    await Promise.all([caricaMagazzino(), caricaElencoMagazzino(), caricaProdotti()]);
  });
  disegna();
  await x;
  if (T.tab === "prodotti" && !occupato(main)) disegna();
}

/** Nella scheda del prodotto: «Prodotto del magazzino». Assente con il magazzino spento. */
function campoMagazzino(p) {
  if (!magazzinoAttivo()) return null;
  if (!T.mag.elenco) return h("div", { class: "mag-campo" }, h("p", { class: "aiuto" }, "Prodotto del magazzino: un momento..."));
  const attuale = p.magProdottoId ?? null;
  const valore = () => (T.mod.mag === undefined ? attuale : T.mod.mag);
  const salva = h("button", { class: "pill lime", onclick: () => collega(p.id, valore()) }, "Salvi il collegamento");
  const aggiorna = () => { salva.disabled = valore() === attuale || inVolo.occupata("mag-col:" + p.id); };
  const sel = selezioneMagazzino(`mag-${p.id}`, valore(), (v) => { T.mod.mag = v; aggiorna(); });
  aggiorna();
  return h("div", { class: "mag-campo" },
    h("label", { for: `mag-${p.id}`, class: "aiuto" }, "Prodotto del magazzino"),
    h("div", { class: "fila" }, sel),
    h("p", { class: "aiuto" }, "Serve solo a suggerire «finito» o «disponibile»: non cambia nulla da solo."),
    h("div", { class: "bt" }, salva),
  );
}

/** «In prima fila oggi» su ogni riquadro: una richiesta per prodotto; al 409 si vede il testo del server. */
function levaPrimaFila(p) {
  const occ = inVolo.occupata("mag-pf:" + p.id);
  return h("div", { class: "riga-leva prima-fila" },
    h("span", { id: `pf-${p.id}` }, "In prima fila oggi"),
    h("button", {
      class: p.primaFila ? "leva" : "leva no",
      role: "switch",
      "aria-checked": p.primaFila ? "true" : "false",
      "aria-labelledby": `pf-${p.id}`,
      disabled: occ,
      onclick: () => primaFila(p),
    }),
  );
}
async function primaFila(p) {
  const acceso = !p.primaFila;
  const x = inVolo("mag-pf:" + p.id, async () => {
    const r = await api.primaFila(p.id, acceso);
    if (r.ok) {
      const dentro = new Set(r.dati.primaFila);
      const metti = (x) => ({ ...x, primaFila: dentro.has(x.id) });
      T.prodotti = T.prodotti.map(metti);
      if (T.prodottiTutti) T.prodottiTutti = T.prodottiTutti.map(metti);
      T.pf = { accesi: dentro.size, massimo: T.pf?.massimo ?? 6 };
    } else {
      toast(r.errore);
      if (r.stato === 409) await caricaProdotti(); // un altro banco ne ha già accesi 6: si rilegge
    }
  });
  disegna();
  await x;
  if (T.tab === "prodotti" && !occupato(main)) disegna();
}

/** «Da smaltire» in Oggi: solo con almeno una proposta; il tocco prepara l'offerta, non la fa. */
function riquadroDaSmaltire() {
  const E = T.ecc;
  if (!E || E.stato !== "pronto" || !(E.eccedenze?.length > 0)) return null;
  return h("section", { class: "smaltire", "aria-label": "Da smaltire" },
    h("strong", {}, "Da smaltire"),
    ...E.eccedenze.map((e) => {
      const scelta = T.eccScelta === e.magProdottoId && e.prodotti.length > 1;
      return h("div", { class: "mag-riga" },
        h("div", { class: "nome" }, h("b", {}, testoEccedenza(e))),
        h("button", { class: "pill lime", onclick: () => preparaOfferta(e) }, "Prepara offerta"),
        scelta
          ? h("div", { class: "bt" }, ...e.prodotti.map((q) => h("button", { class: "pill chiara", onclick: () => apriOfferta(q.id) }, q.nome)))
          : null);
    }),
  );
}

/** Con un solo prodotto collegato si apre il modulo dell'offerta; con più, prima la scelta. Nessuna offerta parte da qui. */
function preparaOfferta(e) {
  if (e.prodotti.length === 1) return apriOfferta(e.prodotti[0].id);
  T.eccScelta = T.eccScelta === e.magProdottoId ? null : e.magProdottoId;
  disegna();
}
/** Apre Prodotti con il modulo dell'offerta del prodotto, il prezzo vuoto: il prezzo lo scrive sempre Raffaele. */
async function apriOfferta(prodottoId) {
  T.eccScelta = null;
  T.segProd = "tutti";
  T.filtroProd = "";
  await cambiaTab("prodotti");
  const p = T.prodotti?.find((x) => x.id === prodottoId);
  if (!p || p.prezzoCent === null) return;
  T.mod = { ...statoModifica(p), offTesto: "" };
  ridisegnaProdotti();
  if (magazzinoAttivo() && !T.mag.elenco) caricaElencoMagazzino().then(() => { if (T.tab === "prodotti" && !occupato(main)) disegna(); });
  main.querySelector(".offerta-box")?.scrollIntoView?.({ block: "center" });
}

// ------------------------------------------------------------------ Vendere
const CATEGORIA_LABORATORIO = "Laboratorio (pronti)"; // come rotte_banco.ts
const TIPI_KIT = { kit: "Kit", convenienza: "Formato convenienza", cassetta: "Cassetta" };
const DA_RISPONDERE = ["richiesto", "modifica"];
// funzione dichiarata (non const): statoIniziale la chiama prima che il modulo arrivi qui
function formaKitVuota(tipo = "kit") {
  return { tipo, nome: "", descrizione: "", prezzo: "", foto: null, anteprima: null, errore: null };
}

function statoVendere() {
  return {
    regali: null, // GET /t/regali
    preventivi: null, // GET /t/preventivi (da rispondere e risposti)
    codici: null, // GET /t/codici
    kit: null, // GET /t/kit
    errore: null,
    paga: null, // id del regalo con la scelta contanti/POS aperta
    risponde: null, // id del preventivo con la risposta aperta
    bozze: {}, // id del preventivo → { risposta, prezzo }: la bozza resta se si apre un altro preventivo
    codice: { codice: "", sconto: "", minimo: "", scade: "", usi: "" }, // «Crea codice»
    erroreCodice: null,
    kitAperto: null, // "nuovo" o l'id del kit in modifica
    forma: formaKitVuota(),
  };
}

/** Il numero arancione di «Vendere»: regali da sbloccare più preventivi da rispondere (da /t/oggi o dagli elenchi letti). */
const daFareVendere = () => (T.oggi?.regaliDaSbloccare ?? 0) + (T.oggi?.preventiviDaFare ?? 0);
/** Gli elenchi appena letti (o cambiati) sono più freschi del conteggio di /t/oggi. */
function contaVendere() {
  const V = T.ven;
  if (!T.oggi) return;
  if (V.regali) T.oggi.regaliDaSbloccare = V.regali.length;
  if (V.preventivi) T.oggi.preventiviDaFare = V.preventivi.filter((p) => DA_RISPONDERE.includes(p.stato)).length;
}

async function caricaRegali() {
  const r = await api.regali();
  if (r.ok) T.ven.regali = r.dati.regali;
  else T.ven.errore = r.errore;
  contaVendere();
}
async function caricaPreventivi() {
  const r = await api.preventivi();
  if (r.ok) T.ven.preventivi = r.dati.preventivi;
  else T.ven.errore = r.errore;
  contaVendere();
}
async function caricaVendere() {
  const V = T.ven;
  V.errore = null;
  const [c, k] = await Promise.all([api.codici(), api.kit(), caricaRegali(), caricaPreventivi()]);
  if (c.ok) V.codici = c.dati.codici;
  else V.errore = c.errore;
  if (k.ok) V.kit = k.dati.prodotti;
  else V.errore = k.errore;
}

/** Una richiesta per volta per regalo, preventivo, codice o kit: il secondo tocco non parte (e il tasto è spento). */
const inCorsoVendere = (chiave) => inVolo.occupata(chiave);
async function azioneVendere(chiave, chiamata, fatto) {
  if (inCorsoVendere(chiave)) return;
  const p = inVolo(chiave, chiamata);
  disegna();
  const r = await p;
  await fatto(r);
  if (T.tab === "vendere" && !occupato(main)) disegna();
}

async function riprovaVendere() {
  T.ven.errore = null;
  disegna();
  await caricaVendere();
  if (T.tab === "vendere" && !occupato(main)) disegna();
}

function vendere() {
  return [
    testa("Vendere", () => cambiaTab("oggi")),
    h("section", { class: "foglio" },
      h("div", { class: "dentro tes ven" },
        panRegali(), panPreventivi(), panCodici(), panKit()),
    ),
  ];
}

/** Il corpo di un riquadro: «Un momento...» (o l'errore con «Riprovi»), l'elenco vuoto o le schede. */
function elencoVendere(v, vuoto, scheda) {
  if (!v && T.ven.errore) {
    return [
      h("p", { class: "errore-box" }, T.ven.errore),
      h("div", { class: "az" }, h("button", { class: "cor", onclick: () => riprovaVendere() }, "Riprovi")),
    ];
  }
  if (!v) return h("p", { class: "vuoto-msg" }, "Un momento...");
  if (v.length === 0) return h("p", { class: "vuoto-msg" }, vuoto);
  return v.map(scheda);
}
const titoloPan = (testo, n) => h("h3", {}, testo, n > 0 ? h("span", { class: "conta" }, String(n)) : null);

// ---- regali da sbloccare
function panRegali() {
  const v = T.ven.regali;
  return h("div", { class: "pan", role: "region", "aria-label": "Regali da sbloccare" },
    titoloPan("Regali da sbloccare", v?.length ?? 0),
    elencoVendere(v, "Nessun regalo da sbloccare.", schedaRegalo),
    h("p", { class: "spiega" }, "Il regalo si paga in negozio: solo dopo «Pagato: sblocca» va fra gli ordini da preparare."),
  );
}

function schedaRegalo(r) {
  const V = T.ven;
  const t = testoRegalo(r);
  const occ = inCorsoVendere("regalo:" + r.id);
  const metodo = (m, testo) => h("button", { class: "si", disabled: occ, onclick: () => sblocca(r, m) }, testo);
  return h("article", { class: "vr" },
    h("div", { class: "dati" },
      h("p", {}, h("b", {}, t.titolo)),
      etichettaProva(r),
      h("p", { class: "sotto" }, t.riga),
      h("p", { class: "sotto" }, `Da incassare ${formatoPrezzo(r.totaleCent)}${t.entro ? ` · ${t.entro}` : ""}`),
      V.paga === r.id
        ? h("div", { class: "az" },
          h("span", { class: "aiuto" }, "Come ha pagato?"),
          metodo("contanti", "Contanti"), metodo("pos", "POS"),
          h("button", { class: "cor", disabled: occ, onclick: () => { V.paga = null; disegna(); } }, "Annulli"))
        // il regalo di prova della revisione Apple non si sblocca (il server risponde 409): nessun pulsante
        : r.prova === true ? null : h("div", { class: "az" },
          h("button", { class: "si", disabled: occ, onclick: () => { V.paga = r.id; disegna(); } }, "Pagato: sblocca")),
    ),
  );
}

function sblocca(r, metodo) {
  const V = T.ven;
  azioneVendere("regalo:" + r.id, () => api.regaloPagato(r.id, metodo), async (x) => {
    V.paga = null;
    if (x.ok) {
      V.regali = (V.regali ?? []).filter((g) => g.id !== r.id);
      contaVendere();
      // per oggi fra gli ordini da preparare, per un giorno dopo fra i prenotati
      toast(testoSbloccato(r, T.oggi?.data ?? oggiRoma()), "ok");
      // i prenotati prima: l'elenco degli ordini, riletto dopo, ridisegna con entrambi
      await caricaPrenotati();
      await caricaOrdini();
    } else {
      toast(x.errore);
      if (x.stato === 404 || x.stato === 409) await caricaRegali();
    }
  });
}

// ---- preventivi da fare
function panPreventivi() {
  const v = T.ven.preventivi;
  const daFare = v ? v.filter((p) => DA_RISPONDERE.includes(p.stato)) : null;
  const risposti = v ? v.filter((p) => p.stato === "risposto") : [];
  return h("div", { class: "pan", role: "region", "aria-label": "Preventivi da fare" },
    titoloPan("Preventivi da fare", daFare?.length ?? 0),
    elencoVendere(daFare, "Nessun preventivo da fare.", schedaPreventivo),
    risposti.length === 0 ? null : h("details", { class: "in-attesa" },
      h("summary", {}, `Risposti, in attesa del cliente (${risposti.length})`),
      risposti.map(schedaPreventivo)),
  );
}

function schedaPreventivo(p) {
  const V = T.ven;
  const t = testoPreventivo(p);
  const occ = inCorsoVendere("preventivo:" + p.id);
  const aperto = V.risponde === p.id;
  const daFare = DA_RISPONDERE.includes(p.stato);
  return h("article", { class: "vr" },
    h("div", { class: "dati" },
      h("p", {}, h("b", {}, t.titolo)),
      etichettaProva(p),
      h("p", { class: "sotto" }, t.riga),
      p.stato === "modifica" ? h("p", { class: "chips" }, h("span", { class: "mot" }, "Chiede una modifica")) : null,
      p.stato === "risposto" && p.prezzoCent !== null ? h("p", { class: "sotto" }, `Risposto: ${formatoPrezzo(p.prezzoCent)}`) : null,
      aperto ? formaRisposta(p, occ) : null,
      daFare && !aperto
        ? h("div", { class: "az" },
          h("button", { class: "si", onclick: () => { V.risponde = p.id; V.bozze[p.id] ??= { risposta: "", prezzo: "" }; disegna(); } }, "Rispondi"))
        : null,
    ),
  );
}

/** Descrizione e prezzo: il testo intero del cliente (con la modifica chiesta in coda) e la risposta di prima, se c'è. */
function formaRisposta(p, occ) {
  const V = T.ven;
  const B = (V.bozze[p.id] ??= { risposta: "", prezzo: "" });
  const invia = h("button", { class: "si", disabled: !puoRispondere(B.risposta, B.prezzo, occ), onclick: () => rispondi(p) }, "Invia la risposta");
  const perche = h("p", { class: "aiuto", "aria-live": "polite" });
  const aggiorna = () => {
    invia.disabled = !puoRispondere(B.risposta, B.prezzo, inCorsoVendere("preventivo:" + p.id));
    // perché «Invia la risposta» è spento: prima la descrizione, poi il prezzo
    let motivo = "";
    if (B.risposta.trim() === "") motivo = "Scriva cosa prepara.";
    else if (B.risposta.length > 500) motivo = "La descrizione sta in 500 caratteri.";
    else if (centPreventivo(B.prezzo) === null) motivo = B.prezzo.trim() === "" ? "Scriva il prezzo in euro." : "Prezzo non valido: in euro, fino a 10000, per esempio 120 o 85,50 (senza punto delle migliaia).";
    perche.textContent = motivo;
  };
  aggiorna();
  const consegna = p.modalita === "consegna" && p.costoConsegnaCent > 0
    ? `La consegna a ${p.comune} (${formatoPrezzo(p.costoConsegnaCent)}) si aggiunge al prezzo.`
    : null;
  return h("div", { class: "correggi" },
    p.testo ? h("p", { class: "testo-intero" }, p.testo) : null,
    p.risposta ? h("p", { class: "aiuto a-capo" }, `Risposta di prima: ${p.risposta}${p.prezzoCent !== null ? ` · ${formatoPrezzo(p.prezzoCent)}` : ""}`) : null,
    h("label", { class: "campo-t" }, "Cosa prepara (lo legge il cliente)",
      h("textarea", {
        rows: "3", maxlength: "500", placeholder: "Per esempio: centrotavola di frutta, due insalate, macedonia per 12",
        oninput: (e) => { B.risposta = e.target.value; aggiorna(); },
      }, B.risposta)),
    h("label", { class: "campo-t corto" }, "Prezzo (euro)",
      h("input", {
        type: "text", inputmode: "decimal", autocomplete: "off", value: B.prezzo, placeholder: "120",
        oninput: (e) => { B.prezzo = e.target.value; aggiorna(); },
      })),
    perche,
    consegna ? h("p", { class: "aiuto" }, consegna) : null,
    h("div", { class: "az" }, invia,
      h("button", { class: "cor", disabled: occ, onclick: () => { V.risponde = null; disegna(); } }, "Annulli")),
  );
}

function rispondi(p) {
  const V = T.ven;
  const B = V.bozze[p.id] ?? { risposta: "", prezzo: "" };
  const prezzoCent = centPreventivo(B.prezzo);
  if (!puoRispondere(B.risposta, B.prezzo, inCorsoVendere("preventivo:" + p.id)) || prezzoCent === null) return;
  azioneVendere("preventivo:" + p.id, () => api.rispondiPreventivo(p.id, B.risposta.trim(), prezzoCent), async (x) => {
    if (x.ok) {
      V.risponde = null;
      delete V.bozze[p.id];
      toast("Risposta inviata al cliente.", "ok");
      await caricaPreventivi();
    } else {
      toast(x.errore);
      if (x.stato === 404 || x.stato === 409) await caricaPreventivi();
    }
  });
}

// ---- codici sconto
function panCodici() {
  const V = T.ven;
  const F = V.codice;
  const campo = (chiave, etichetta, extra, classe = "campo-t") =>
    h("label", { class: classe }, etichetta,
      h("input", { autocomplete: "off", value: F[chiave], ...extra, oninput: (e) => { F[chiave] = e.target.value; } }));
  const occ = inCorsoVendere("codice:nuovo");
  return h("div", { class: "pan", role: "region", "aria-label": "Codici sconto" },
    titoloPan("Codici sconto", 0),
    h("div", { class: "griglia-codice" },
      campo("codice", "Codice", { type: "text", maxlength: "12", placeholder: "NATALE", autocapitalize: "characters", class: "maiuscolo" }),
      campo("sconto", "Sconto (euro)", { type: "text", inputmode: "decimal", placeholder: "5" }),
      campo("minimo", "Spesa minima (euro)", { type: "text", inputmode: "decimal", placeholder: "nessuna" }),
      campo("scade", "Vale fino al", { type: "date", min: oggiRoma() }),
      campo("usi", "Usi", { type: "text", inputmode: "numeric", placeholder: "50" }),
    ),
    V.erroreCodice ? h("p", { class: "errore-box" }, V.erroreCodice) : null,
    h("div", { class: "az" }, h("button", { class: "si", disabled: occ, onclick: () => creaCodice() }, "Crea codice")),
    elencoVendere(V.codici, "Nessun codice sconto.", rigaCodice),
  );
}

function creaCodice() {
  const V = T.ven;
  const c = corpoCodice(V.codice, oggiRoma());
  if ("errore" in c) {
    V.erroreCodice = c.errore;
    return disegna();
  }
  V.erroreCodice = null;
  azioneVendere("codice:nuovo", () => api.creaCodice(c.corpo), async (x) => {
    if (x.ok) {
      V.codici = [x.dati.codice, ...(V.codici ?? []).filter((k) => k.id !== x.dati.codice.id)];
      V.codice = { codice: "", sconto: "", minimo: "", scade: "", usi: "" };
      toast(`Codice ${x.dati.codice.codice} creato.`, "ok");
    } else {
      V.erroreCodice = x.errore;
    }
  });
}

function rigaCodice(c) {
  const t = testoCodice(c, new Date());
  const occ = inCorsoVendere("codice:" + c.id);
  const id = `codice-${c.id}`;
  return h("article", { class: "vr riga-leva" },
    h("div", { class: "dati", id }, h("p", {}, h("b", {}, t.titolo)), h("p", { class: "sotto" }, t.riga)),
    h("button", {
      class: c.attivo ? "leva" : "leva no", role: "switch", "aria-checked": c.attivo ? "true" : "false", "aria-labelledby": id,
      disabled: occ,
      onclick: () => azioneVendere("codice:" + c.id, () => api.statoCodice(c.id, !c.attivo), (x) => {
        if (!x.ok) return toast(x.errore);
        T.ven.codici = (T.ven.codici ?? []).map((k) => (k.id === c.id ? { ...k, attivo: !c.attivo } : k));
        toast(c.attivo ? `${c.codice}: spento.` : `${c.codice}: acceso.`, "ok");
      }),
    }),
  );
}

// ---- kit, formati convenienza e cassette
function panKit() {
  const V = T.ven;
  return h("div", { class: "pan", role: "region", "aria-label": "Kit, formati convenienza e cassette" },
    titoloPan("Kit, formati convenienza e cassette", 0),
    elencoVendere(V.kit, "Nessun kit, formato convenienza o cassetta.", rigaKit),
    V.kitAperto === "nuovo"
      ? formaKit(null)
      : h("div", { class: "az" },
        h("button", { class: "cor", onclick: () => { V.kitAperto = "nuovo"; V.forma = formaKitVuota(); disegna(); } }, "+ Nuovo")),
    h("p", { class: "spiega" }, "Il prezzo lo decide lei: è fisso, senza la regola del ,99."),
  );
}

function rigaKit(p) {
  const V = T.ven;
  const occ = inCorsoVendere("kit:" + p.id);
  const foto = linkFotoSicuro(p.fotoUrl);
  const senza = p.prezzoCent === null;
  const id = `kit-${p.id}`;
  const sotto = [TIPI_KIT[p.tipo] ?? "", senza ? "senza prezzo, non in vendita" : formatoPrezzo(p.prezzoCent), p.descrizione || null]
    .filter(Boolean).join(" · ");
  return h("article", { class: "vr kit" },
    h("div", { class: "riga-leva" },
      foto ? h("img", { class: "kit-foto", src: foto, alt: "", loading: "lazy" }) : null,
      h("button", {
        class: "dati", id, "aria-expanded": V.kitAperto === p.id ? "true" : "false",
        onclick: () => {
          V.kitAperto = V.kitAperto === p.id ? null : p.id;
          V.forma = { ...formaKitVuota(p.tipo), nome: p.nome, descrizione: p.descrizione ?? "", prezzo: senza ? "" : formatoPrezzo(p.prezzoCent).replace(" €", "") };
          disegna();
        },
      }, h("b", {}, p.nome), h("span", { class: "sotto" }, sotto)),
      h("button", {
        class: p.attivo ? "leva" : "leva no", role: "switch", "aria-checked": p.attivo ? "true" : "false", "aria-labelledby": id,
        // senza prezzo non si accende: il server risponderebbe «Prima metta il prezzo.»
        disabled: occ || (senza && !p.attivo),
        onclick: () => azioneVendere("kit:" + p.id, () => api.salvaKit({ id: p.id, tipo: p.tipo, attivo: !p.attivo }), (x) => {
          if (!x.ok) return toast(x.errore);
          aggiornaKit(x.dati.prodotto);
          toast(p.attivo ? `${p.nome}: tolto dalla vendita.` : `${p.nome}: in vendita.`, "ok");
        }),
      }),
    ),
    V.kitAperto === p.id ? formaKit(p) : null,
  );
}

function aggiornaKit(nuovo) {
  const V = T.ven;
  const v = V.kit ?? [];
  V.kit = v.some((k) => k.id === nuovo.id) ? v.map((k) => (k.id === nuovo.id ? nuovo : k)) : [...v, nuovo];
}

/** Nome, descrizione, prezzo e foto; il tipo si sceglie solo per uno nuovo. @param {any} p il kit, o null se nuovo */
function formaKit(p) {
  const V = T.ven;
  const F = V.forma;
  const chiave = "kit:" + (p?.id ?? "nuovo");
  const occ = inCorsoVendere(chiave);
  const campo = (k, etichetta, extra) =>
    h("label", { class: "campo-t" }, etichetta, h("input", { type: "text", autocomplete: "off", value: F[k], ...extra, oninput: (e) => { F[k] = e.target.value; } }));
  const anteprima = F.anteprima ?? (p ? linkFotoSicuro(p.fotoUrl) : null);
  return h("div", { class: "correggi" },
    p ? null : h("label", { class: "campo-t" }, "Tipo",
      h("select", { onchange: (e) => { F.tipo = e.target.value; } },
        ...Object.entries(TIPI_KIT).map(([v, t]) => h("option", { value: v, selected: F.tipo === v }, t)))),
    campo("nome", "Nome", { maxlength: "60", placeholder: "Kit minestrone" }),
    h("label", { class: "campo-t" }, "Descrizione",
      h("textarea", { rows: "2", maxlength: "300", placeholder: "Per esempio: per 4 persone", oninput: (e) => { F.descrizione = e.target.value; } }, F.descrizione)),
    campo("prezzo", "Prezzo (euro)", { inputmode: "decimal", placeholder: "9,00" }),
    h("div", { class: "az" },
      anteprima ? h("img", { class: "kit-foto", src: anteprima, alt: "" }) : null,
      tastoFoto(anteprima ? "Cambia foto" : "Foto (facoltativa)", "chiara", async (file) => {
        try {
          const f = await preparaFoto(file, LATO_STORIA);
          F.foto = f.b64;
          F.anteprima = f.url;
          F.errore = null;
        } catch (e) {
          F.errore = e instanceof Error ? e.message : String(e);
        }
        disegna();
      })),
    F.errore ? h("p", { class: "errore-box" }, F.errore) : null,
    h("div", { class: "az" },
      h("button", { class: "si", disabled: occ, onclick: () => salvaKit(p) }, "Salvi"),
      h("button", { class: "cor", disabled: occ, onclick: () => { V.kitAperto = null; disegna(); } }, "Annulli")),
  );
}

function salvaKit(p) {
  const V = T.ven;
  const F = V.forma;
  const c = corpoKit(F, p);
  if ("errore" in c) {
    F.errore = c.errore;
    return disegna();
  }
  const corpo = F.foto ? { ...c.corpo, foto: F.foto } : c.corpo;
  azioneVendere("kit:" + (p?.id ?? "nuovo"), () => api.salvaKit(corpo), (x) => {
    if (!x.ok) {
      F.errore = x.errore;
      return;
    }
    const nuovo = x.dati.prodotto;
    aggiornaKit(nuovo);
    V.kitAperto = null;
    V.forma = formaKitVuota();
    const inviate = proposteInviateTesto(nuovo.nome, nuovo.prezzoCent, x.dati.proposteInviate);
    toast(inviate ?? `${nuovo.nome}: salvato.`, "ok", inviate ? 6000 : undefined);
  });
}

// ---- nella scheda del prodotto: «Glielo prepariamo noi» e porzione per persona
function modificaVendere(p) {
  const occ = T.inCorso.has(p.id);
  const laboratorio = (T.prodottiTutti ?? []).filter((x) => x.categoria === CATEGORIA_LABORATORIO && x.id !== p.id);
  const idPrep = `prep-${p.id}`;
  const idPorz = `porz-${p.id}`;
  const spiega = h("p", { class: "diventa", "aria-live": "polite" });
  const salva = h("button", { class: "pill lime", onclick: () => conferma() }, "Salvi la porzione");
  const aggiorna = () => {
    const g = porzioneDaTesto(T.mod.porz);
    if (g === undefined) spiega.replaceChildren("Scriva i grammi, da 20 a 2000");
    else if (g === null) spiega.replaceChildren("Vuota: quella della categoria (frutta 200 g, verdura 250 g)");
    else spiega.replaceChildren("A persona ", h("b", {}, `${g} g`));
    salva.disabled = g === undefined || g === (p.porzioneG ?? null) || T.inCorso.has(p.id);
  };
  const conferma = () => {
    const g = porzioneDaTesto(T.mod?.porz ?? "");
    if (g === undefined || g === (p.porzioneG ?? null)) return;
    salvaProdotto(p, { porzioneG: g }, g === null ? `${p.nome}: porzione della categoria.` : `${p.nome}: ${g} g a persona.`);
  };
  const campo = h("input", {
    id: idPorz, type: "text", inputmode: "numeric", autocomplete: "off", enterkeyhint: "done", placeholder: "vuota",
    value: T.mod.porz ?? "",
    oninput: (e) => { T.mod.porz = e.target.value; aggiorna(); },
    onkeydown: (e) => { if (e.key === "Enter") conferma(); },
  });
  aggiorna();
  const prepara = p.categoria === CATEGORIA_LABORATORIO ? null : laboratorio.length === 0
    ? h("p", { class: "aiuto" }, "Glielo prepariamo noi: nessun prodotto nella categoria «Laboratorio (pronti)».")
    : h("label", { class: "fino" }, h("span", { class: "aiuto", id: idPrep }, "Glielo prepariamo noi"),
      h("select", {
        "aria-labelledby": idPrep, disabled: occ,
        onchange: (e) => {
          const v = e.target.value || null;
          const x = laboratorio.find((l) => l.id === v);
          salvaProdotto(p, { preparatoId: v }, x ? `${p.nome}: glielo prepariamo noi, ${x.nome}.` : `${p.nome}: senza versione pronta.`);
        },
      },
      h("option", { value: "", selected: !p.preparatoId }, "Nessuno"),
      ...laboratorio.map((l) => h("option", { value: l.id, selected: p.preparatoId === l.id }, l.nome))));
  return h("div", { class: "peso-medio" },
    prepara,
    h("label", { for: idPorz, class: "aiuto" }, "Porzione per persona (g)"),
    h("div", { class: "fila" }, campo, spiega),
    h("p", { class: "aiuto" }, "La usa «per quante persone» dell'app per suggerire le quantità."),
    h("div", { class: "bt" }, salva),
  );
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
    h("section", { class: "foglio" }, risultati, vendereQui() ? h("div", { class: "dentro tes ven" }, panSpariti()) : null),
  ];
}

// ---- «Non ordinano da un po'» (blocco 5, solo dove c'è «Vendere»)
async function caricaSpariti() {
  const C = T.cli;
  if (!vendereQui()) return;
  const r = await api.spariti();
  if (r.ok) {
    C.spariti = r.dati.clienti;
    C.erroreSpariti = null;
  } else {
    C.erroreSpariti = r.errore;
  }
}
function ridisegnaClienti() {
  if (T.tab === "clienti" && !occupato(main)) disegna();
}

/** Apre la chat col messaggio pronto: lo rilegge e lo manda Raffaele dal suo telefono, nulla parte da qui. */
function tastoWhatsAppSparito(nome, telefono) {
  const link = linkWhatsApp(telefono, testoWhatsAppSparito(nome));
  return link ? h("a", { class: "cor", href: link, target: "_blank", rel: "noopener noreferrer" }, "Scrivi su WhatsApp") : null;
}

/** «Segna contattato»: il cliente va in fondo all'elenco, grigio, e non conta per 30 giorni. */
function tastoContattato(id) {
  return h("button", { class: "cor", disabled: inVolo.occupata("contatto:" + id), onclick: () => segnaContattato(id) }, "Segna contattato");
}

async function segnaContattato(id) {
  const C = T.cli;
  if (inVolo.occupata("contatto:" + id)) return;
  const x = inVolo("contatto:" + id, () => api.segnaContattato(id));
  ridisegnaClienti();
  const r = await x;
  if (!r.ok) {
    toast(r.errore);
    return ridisegnaClienti();
  }
  const era = C.spariti?.find((c) => c.id === id);
  // «Oggi» conta solo i non contattati: il numero scende subito, senza aspettare la rilettura
  if (era && !era.contattatoDiRecente && typeof T.oggi?.spariti === "number" && T.oggi.spariti > 0) T.oggi.spariti -= 1;
  if (C.scheda && C.scelto?.id === id) C.scheda = { ...C.scheda, contattatoIl: r.dati.contattatoIl };
  toast("Segnato come contattato.", "ok");
  await caricaSpariti();
  ridisegnaClienti();
}

function panSpariti() {
  const C = T.cli;
  const v = C.spariti;
  let corpo;
  if (!v && C.erroreSpariti) {
    corpo = [
      h("p", { class: "errore-box" }, C.erroreSpariti),
      h("div", { class: "az" }, h("button", { class: "cor", onclick: () => { C.erroreSpariti = null; disegna(); caricaSpariti().then(ridisegnaClienti); } }, "Riprovi")),
    ];
  } else if (!v) corpo = h("p", { class: "vuoto-msg" }, "Un momento...");
  else if (v.length === 0) corpo = h("p", { class: "vuoto-msg" }, "Nessun cliente abituale manca da troppo.");
  else {
    corpo = v.map((c) =>
      h("article", { class: c.contattatoDiRecente ? "vr sparito contattato" : "vr sparito" },
        h("div", { class: "dati" },
          h("p", {}, h("b", {}, c.nome)),
          h("p", { class: "sotto" }, testoSparito(c)),
          c.contattatoDiRecente ? h("p", { class: "sotto" }, testoContattato(c.contattatoIl)) : null),
        h("div", { class: "az" },
          h("button", { class: "cor", onclick: () => apriCliente(c) }, "Scheda"),
          tastoWhatsAppSparito(c.nome, c.telefono),
          c.contattatoDiRecente ? null : tastoContattato(c.id)),
      )
    );
  }
  return h("div", { class: "pan", role: "region", "aria-label": "Non ordinano da un po'" },
    titoloPan("Non ordinano da un po'", v ? v.filter((c) => !c.contattatoDiRecente).length : 0),
    corpo,
    h("p", { class: "spiega" }, "Clienti abituali spariti: decide lei se scrivere, chiamare o mandare un codice sconto. Il messaggio di WhatsApp lo rilegge e lo manda lei."),
  );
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
  C.scheda = null;
  C.erroreScheda = null;
  C.nota = null;
  T.aperto = null;
  disegna();
  window.scrollTo(0, 0);
  caricaOrdiniCliente(c);
  caricaScheda(c);
}

// ---- scheda del cliente (blocco 5, anteprima 11): solo dove c'è «Vendere» (le rotte rispondono 403 altrove)
async function caricaScheda(c) {
  const C = T.cli;
  if (!vendereQui()) return;
  const r = await api.schedaCliente(c.id);
  if (C.scelto?.id !== c.id) return; // nel frattempo ha cambiato cliente
  if (r.ok) {
    C.scheda = r.dati;
    C.erroreScheda = null;
    // dalla riga di «Non ordinano da un po'» arrivano solo nome e telefono: il resto (numero da verificare) è della scheda
    C.scelto = { ...C.scelto, ...r.dati.cliente };
    // la nota già in scrittura resta (una scheda riletta non cancella ciò che il titolare sta scrivendo)
    if (!C.nota) C.nota = { testo: r.dati.cliente.notaBanco ?? "", salvata: r.dati.cliente.notaBanco ?? "", errore: null, riprova: false, ancora: false };
  } else {
    C.erroreScheda = r.errore;
  }
  ridisegnaClienti();
}

/** Statistiche, livello, «compra sempre», preferiti, spesa fissa e nota del banco del cliente scelto. */
function panScheda(c) {
  const C = T.cli;
  const s = C.scheda;
  const pan = (...figli) => h("div", { class: "pan scheda-cli", role: "region", "aria-label": `Scheda di ${c.nome}` }, ...figli);
  if (!s && C.erroreScheda) {
    return pan(
      h("p", { class: "errore-box" }, C.erroreScheda),
      h("div", { class: "az" }, h("button", { class: "cor", onclick: () => { C.erroreScheda = null; disegna(); caricaScheda(c); } }, "Riprovi")),
    );
  }
  if (!s || !C.nota) return pan(h("p", { class: "vuoto-msg" }, "Un momento..."));
  const st = s.statistiche;
  const numero = (etichetta, valore) => h("div", { class: "num" }, h("span", {}, etichetta), h("b", {}, valore));
  const chips = (v, vuoto) => v.length ? h("div", { class: "chips" }, v.map((x) => h("span", { class: "chip" }, x.nome))) : h("p", { class: "sotto" }, vuoto);
  const N = C.nota;
  const conta = h("p", { class: N.testo.trim().length > MAX_NOTA_BANCO ? "aiuto troppo" : "aiuto" }, `${N.testo.trim().length}/${MAX_NOTA_BANCO}`);
  return pan(
    h("h3", {}, "Scheda del cliente", h("span", { class: "livello" }, st.ordini === 0 ? "nessun ordine" : testoOgni(st.ogniGiorni))),
    h("div", { class: "numeri" },
      numero("Ordini", String(st.ordini)),
      numero("Ogni", typeof st.ogniGiorni === "number" ? `${Math.max(1, st.ogniGiorni)} gg` : "—"),
      numero("Spesa media", typeof st.spesaMediaCent === "number" ? formatoPrezzo(st.spesaMediaCent) : "—"),
      s.livello ? numero("Livello", s.livello.nome) : null,
    ),
    testoPreferenze(s.preferenze) ? h("p", { class: "sotto preferenze" }, testoPreferenze(s.preferenze)) : null,
    h("h4", {}, "Compra sempre"),
    chips(st.sempre, "Servono almeno due ordini per dirlo."),
    h("h4", {}, "Preferiti"),
    chips(s.preferiti, "Nessun preferito."),
    h("h4", {}, "Spesa fissa"),
    h("p", { class: "fissa" }, testoSpesaFissa(s.spesaFissa) ?? "Nessuna spesa fissa."),
    h("h4", {}, "Contatto"),
    h("p", { class: "fissa" }, testoContattato(s.contattatoIl) ?? "Non l'ha ancora contattato dal banco."),
    h("div", { class: "az" }, tastoWhatsAppSparito(c.nome, c.telefono), tastoContattato(c.id)),
    h("h4", {}, h("label", { for: "nota-banco" }, "Nota del banco")),
    h("div", { class: "campo-t" },
      h("textarea", {
        id: "nota-banco",
        rows: "2",
        value: N.testo,
        placeholder: "La vede solo il banco, mai il cliente.",
        oninput: (e) => {
          N.testo = e.target.value;
          const n = N.testo.trim().length;
          conta.textContent = `${n}/${MAX_NOTA_BANCO}`;
          conta.className = n > MAX_NOTA_BANCO ? "aiuto troppo" : "aiuto";
        },
        onchange: () => salvaNota(c.id),
      }),
    ),
    conta,
    N.errore ? h("p", { class: "errore-box" }, N.errore) : null,
    N.errore && N.riprova ? h("div", { class: "az" }, h("button", { class: "cor", onclick: () => salvaNota(c.id) }, "Riprovi")) : null,
  );
}

/**
 * Salva la nota all'uscita dal campo, una richiesta per volta per cliente. Se il titolare cambia la nota mentre il
 * salvataggio è in corso, alla fine parte quella nuova; se intanto ha chiuso la scheda, un errore arriva comunque.
 */
async function salvaNota(id) {
  const C = T.cli;
  const N = C.nota;
  if (!N || C.scelto?.id !== id) return;
  const chiave = "nota:" + id;
  if (inVolo.occupata(chiave)) {
    N.ancora = true;
    return;
  }
  const d = notaDaSalvare(N.testo, N.salvata);
  if (d === null || "errore" in d) {
    N.errore = d === null ? null : d.errore;
    N.riprova = false;
    // «change» arriva col campo ancora attivo: si ridisegna appena il campo è lasciato
    setTimeout(ridisegnaClienti, 0);
    return;
  }
  const nome = C.scelto.nome;
  N.errore = null;
  const r = await inVolo(chiave, () => api.notaCliente(id, d.nota));
  if (r.ok) N.salvata = d.nota;
  if (C.scelto?.id !== id || C.nota !== N) {
    if (!r.ok) toast(`La nota di ${nome} non è stata salvata: ${r.errore}`);
    return;
  }
  if (r.ok) {
    toast("Nota salvata.", "ok");
  } else {
    N.errore = r.errore;
    N.riprova = true;
  }
  if (N.ancora) {
    N.ancora = false;
    if (r.ok) return salvaNota(id);
  }
  ridisegnaClienti();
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
    testa("Cliente", () => { C.scelto = null; C.codice = null; C.ordini = null; C.scheda = null; C.nota = null; T.aperto = null; T.verifica = null; disegna(); }),
    h("section", { class: "cli entra" },
      h("div", { class: "in", "aria-hidden": "true" }, iniziali(c.nome)),
      h("div", {}, h("h3", {}, c.nome), h("p", {}, c.telefono ?? "senza telefono"), etichettaDaVerificare(c)),
    ),
    h("section", { class: "foglio" },
      h("div", { class: "dentro" },
        vendereQui() ? h("div", { class: "tes ven" }, panScheda(c)) : null,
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

// ------------------------------------------------------------------ Tessera: scontrini, buoni, tessera del cliente
function statoTessera() {
  return {
    scontrini: null, // GET /t/scontrini (dal più vecchio)
    errore: null,
    corregge: null, // id dello scontrino con data, numero e totale aperti
    forma: {}, // id → { data, numero, totale, errore }: i campi della correzione
    rifiuta: null, // id dello scontrino con il motivo del rifiuto aperto
    motivo: "",
    foto: null, // link della foto ingrandita
    codice: "", // «Usa un buono»
    buono: null,
    erroreBuono: null,
    usato: null, // codice appena segnato usato
    q: "", // «Cerca un cliente»
    elenco: null,
    erroreCerca: null,
    cliente: null, // { id, nome, telefono } aperto
    tessera: null,
    erroreTessera: null,
    verso: 1, // +1 aggiungi, −1 togli
    quanti: "1",
    motivoTimbri: "",
    correzione: null, // { chiave, firma } della correzione in corso: riusata solo per ripetere gli stessi dati
    annulla: null, // id del buono di cui si chiede conferma dell'annullo
    giorno: "",
    mese: "",
  };
}

/** Una richiesta per volta per scontrino, buono o cliente: il secondo tocco non parte (e il tasto è spento). */
const inVolo = unaPerChiave();
const inCorsoTessera = (chiave) => inVolo.occupata(chiave);
async function azioneTessera(chiave, chiamata, fatto) {
  if (inCorsoTessera(chiave)) return;
  const p = inVolo(chiave, chiamata);
  disegna();
  const r = await p;
  await fatto(r);
  if (T.tab === "tessera" && !occupato(main)) disegna();
}

async function caricaScontrini() {
  const r = await api.scontriniDaControllare();
  if (r.ok) {
    T.tes.scontrini = r.dati.scontrini;
    T.tes.errore = null;
    if (T.oggi) T.oggi.scontriniDaControllare = dividiScontrini(r.dati.scontrini).aMano.length;
  } else T.tes.errore = r.errore;
}

/** Lo scontrino deciso (o non più da controllare) esce dall'elenco e dal numero arancione. */
function togliScontrino(id) {
  const X = T.tes;
  X.scontrini = (X.scontrini ?? []).filter((s) => s.id !== id);
  delete X.forma[id];
  if (X.corregge === id) X.corregge = null;
  if (X.rifiuta === id) { X.rifiuta = null; X.motivo = ""; }
  if (T.oggi) T.oggi.scontriniDaControllare = dividiScontrini(X.scontrini).aMano.length;
}

/** In «Oggi», solo se ce ne sono e la tessera è di chi guarda: il numero arancione degli scontrini da controllare. */
function riquadroScontrini() {
  const n = T.oggi?.scontriniDaControllare ?? 0;
  if (n <= 0 || !tesseraQui()) return null;
  return h("button", { class: "rigav vetro scontrini-oggi", onclick: () => cambiaTab("tessera") },
    h("span", { class: "txt" },
      h("strong", {}, n === 1 ? "1 scontrino da controllare" : `${n} scontrini da controllare`),
      h("span", {}, "Tessera: li approvi o li rifiuti dalla foto"),
    ),
    h("span", { class: "conta" }, String(n)),
  );
}

function tessera() {
  const X = T.tes;
  if (X.cliente) return schedaTessera();
  return [
    testa("Tessera", () => cambiaTab("oggi")),
    h("section", { class: "foglio" },
      h("div", { class: "dentro tes" }, panScontrini(), panBuono(), panCerca()),
    ),
    zoomFoto(),
  ];
}

// ---- scontrini da controllare
function panScontrini() {
  const X = T.tes;
  let corpo;
  if (X.errore && !X.scontrini) corpo = h("p", { class: "errore-box" }, X.errore);
  else if (!X.scontrini) corpo = h("p", { class: "vuoto-msg" }, "Un momento...");
  else {
    // quelli che aspettano solo il controllo automatico stanno sotto, chiusi e senza numero arancione: si confermano da
    // soli entro pochi minuti, ma il titolare può aprirli e deciderli (per esempio col Mac spento)
    const { aMano, inAttesa } = dividiScontrini(X.scontrini);
    corpo = [
      aMano.length === 0 ? h("p", { class: "vuoto-msg" }, "Nessuno scontrino da controllare.") : aMano.map(schedaScontrino),
      inAttesa.length === 0 ? null : h("details", { class: "in-attesa", open: X.attesaAperta === true, ontoggle: (e) => (X.attesaAperta = e.target.open) },
        h("summary", {}, `In attesa del controllo automatico (${inAttesa.length})`),
        h("p", { class: "spiega" }, "Si confermano da soli entro pochi minuti. Se vuole, li può decidere anche lei."),
        inAttesa.map(schedaScontrino)),
    ];
  }
  const n = dividiScontrini(X.scontrini).aMano.length;
  return h("div", { class: "pan", role: "region", "aria-label": "Scontrini da controllare" },
    h("h3", {}, "Scontrini da controllare", n > 0 ? h("span", { class: "conta" }, String(n)) : null),
    corpo,
  );
}

function schedaScontrino(s) {
  const X = T.tes;
  const letto = lettoScontrinoTesto(s);
  const motivo = motivoBancoTesto(s.motivo);
  const foto = linkFotoSicuro(s.foto);
  const occ = inCorsoTessera("scontrino:" + s.id);
  const stima = timbriStimati(s.totaleCent);
  const senzaDati = mancanoDatiScontrino(s);
  return h("article", { class: "sc" },
    foto
      ? h("button", { class: "f", "aria-label": "Ingrandisci la foto dello scontrino", onclick: () => { X.foto = foto; disegna(); requestAnimationFrame(() => main.querySelector(".zoom")?.focus()); } },
        h("img", { src: foto, alt: "", loading: "lazy", onerror: (e) => e.target.closest(".f")?.classList.add("rotta") }))
      : h("span", { class: "f vuota" }, "Senza foto"),
    h("div", { class: "dati" },
      h("p", {}, h("b", {}, s.cliente ? nomeCorto(s.cliente.nome) : "Profilo eliminato"), ` · ${quandoScontrinoTesto(s.creato, new Date())}`),
      h("p", {}, letto.testo, letto.totale ? h("b", {}, letto.totale) : null),
      h("p", { class: "chips" },
        motivo ? h("span", { class: "mot" }, motivo) : null,
        s.controlloMac === "discordante" ? h("span", { class: "mot" }, "Mac: dati diversi") : null,
        s.controlloMac === "ok" ? h("span", { class: "mot ok" }, "Mac: ok") : null,
      ),
      X.corregge === s.id ? formaCorrezione(s, occ) : null,
      X.rifiuta === s.id ? formaRifiuto(s, occ) : null,
      X.corregge === s.id || X.rifiuta === s.id ? null : h("div", { class: "az" },
        h("button", {
          class: "si", disabled: occ || !s.cliente,
          onclick: () => (senzaDati ? apriCorrezione(s) : approva(s, {})),
        }, stima && !senzaDati ? `Approva (+${stima})` : "Approva"),
        h("button", { class: "no", disabled: occ, onclick: () => { X.rifiuta = s.id; X.motivo = ""; X.corregge = null; disegna(); } }, "Rifiuta"),
        h("button", { class: "cor", disabled: occ || !s.cliente, onclick: () => apriCorrezione(s) }, "Correggi totale"),
      ),
    ),
  );
}

function apriCorrezione(s) {
  const X = T.tes;
  X.forma[s.id] ??= { data: s.data ?? "", numero: s.numero ?? "", totale: s.totaleCent === null ? "" : formatoPrezzo(s.totaleCent).replace(" €", ""), errore: null };
  X.corregge = s.id;
  X.rifiuta = null;
  disegna();
}

function formaCorrezione(s, occ) {
  const X = T.tes;
  const F = X.forma[s.id];
  const campo = (etichetta, k, attr) =>
    h("label", { class: "campo-t" }, h("span", {}, etichetta),
      h("input", { ...attr, value: F[k], autocomplete: "off", oninput: (e) => (F[k] = e.target.value) }));
  return h("div", { class: "correggi" },
    campo("Data", "data", { type: "date" }),
    campo("Numero", "numero", { type: "text", placeholder: "2446-0031", inputmode: "numeric", maxlength: "13" }),
    campo("Totale €", "totale", { type: "text", placeholder: "27,40", inputmode: "decimal", maxlength: "10" }),
    F.errore ? h("p", { class: "errore-box" }, F.errore) : null,
    h("div", { class: "az" },
      h("button", {
        class: "si", disabled: occ,
        onclick: () => {
          const c = corpoApprova(F);
          if ("errore" in c) { F.errore = c.errore; disegna(); return; }
          F.errore = null;
          approva(s, c.corpo);
        },
      }, "Approva con questi dati"),
      h("button", { class: "cor", disabled: occ, onclick: () => { X.corregge = null; disegna(); } }, "Chiudi"),
    ),
  );
}

function formaRifiuto(s, occ) {
  const X = T.tes;
  const tasto = h("button", {
    class: "no pieno", disabled: !puoRifiutare(X.motivo, occ), onclick: () => rifiuta(s),
  }, "Rifiuta");
  return h("div", { class: "correggi" },
    h("label", { class: "campo-t" }, h("span", {}, "Motivo del rifiuto"),
      h("input", {
        type: "text", maxlength: "120", value: X.motivo, placeholder: "Scontrino di un altro negozio", autocomplete: "off",
        oninput: (e) => { X.motivo = e.target.value; tasto.disabled = !puoRifiutare(X.motivo, inCorsoTessera("scontrino:" + s.id)); },
        onkeydown: (e) => { if (e.key === "Enter" && !tasto.disabled) rifiuta(s); },
      })),
    h("div", { class: "az" }, tasto,
      h("button", { class: "cor", disabled: occ, onclick: () => { X.rifiuta = null; X.motivo = ""; disegna(); } }, "Chiudi")),
  );
}

/** «Approva»: con `campi` vuoti valgono i dati letti. Il numero dei timbri lo dice il server (giorno doppio compreso). */
function approva(s, campi) {
  return azioneTessera("scontrino:" + s.id, () => api.decidiScontrino(s.id, "approva", campi), (r) => {
    if (r.ok) {
      togliScontrino(s.id);
      toast(`Approvato, ${nomeCorto(s.cliente?.nome)}: +${r.dati.timbri} ${r.dati.timbri === 1 ? "timbro" : "timbri"}.`, "ok", 4000);
    } else esitoScontrinoNonRiuscito(s, r, "approvare");
  });
}

function rifiuta(s) {
  const X = T.tes;
  if (!puoRifiutare(X.motivo, inCorsoTessera("scontrino:" + s.id))) return;
  const motivo = X.motivo.trim();
  return azioneTessera("scontrino:" + s.id, () => api.decidiScontrino(s.id, "rifiuta", { motivo }), (r) => {
    if (r.ok) {
      togliScontrino(s.id);
      toast("Scontrino rifiutato.", "ok");
    } else esitoScontrinoNonRiuscito(s, r, "rifiutare");
  });
}

/** 409 con `motivo`: si dice perché e lo scontrino resta; «non più da controllare»: esce e l'elenco si rilegge. */
async function esitoScontrinoNonRiuscito(s, r, azione) {
  const perche = motivoBancoTesto(r.extra?.motivo);
  if (r.stato === 409 && perche) return toast(`Non si può ${azione}: ${perche}.`);
  toast(r.errore);
  if (r.stato === 409 || r.stato === 404) {
    togliScontrino(s.id);
    await caricaScontrini();
  }
}

/** Foto ingrandita sopra la pagina; si chiude col tasto, toccando fuori o con Esc. Il link vale 5 minuti. */
function zoomFoto() {
  const X = T.tes;
  if (!X.foto) return null;
  const chiudi = () => { X.foto = null; disegna(); };
  return h("div", {
    class: "zoom", role: "dialog", "aria-modal": "true", "aria-label": "Foto dello scontrino", tabindex: "-1",
    onclick: (e) => { if (e.target === e.currentTarget) chiudi(); },
    onkeydown: (e) => { if (e.key === "Escape") chiudi(); },
  },
    h("img", {
      src: X.foto, alt: "Foto dello scontrino",
      onerror: () => { toast("La foto non si apre più: rileggo l'elenco."); X.foto = null; caricaScontrini().then(disegna); },
    }),
    h("button", { class: "pill chiudi", onclick: chiudi }, "Chiudi"),
  );
}

// ---- usa un buono
function panBuono() {
  const X = T.tes;
  const campo = h("input", {
    type: "text", value: X.codice, placeholder: "K7P4HM", maxlength: "12", autocomplete: "off", autocapitalize: "characters",
    spellcheck: "false", "aria-label": "Codice del buono",
    oninput: (e) => (X.codice = e.target.value),
    onkeydown: (e) => { if (e.key === "Enter") cercaBuono(); },
  });
  return h("div", { class: "pan", role: "region", "aria-label": "Usa un buono" },
    h("h3", {}, "Usa un buono"),
    h("div", { class: "campo codice" }, campo, h("button", { class: "vai", onclick: () => cercaBuono() }, "Cerca")),
    X.erroreBuono ? h("p", { class: "errore-box" }, X.erroreBuono) : null,
    X.usato ? h("p", { class: "fatto", role: "status" }, `Buono ${X.usato} segnato come usato.`) : null,
    X.buono ? schedaBuono(X.buono) : null,
  );
}

async function cercaBuono() {
  const X = T.tes;
  X.usato = null;
  X.buono = null;
  const codice = normalizzaCodiceBuono(X.codice);
  if (!codice) {
    X.erroreBuono = "Il codice ha 6 lettere e numeri, come K7P4HM.";
    return disegna();
  }
  X.codice = codice;
  X.erroreBuono = null;
  const r = await api.cercaBuono(codice);
  if (normalizzaCodiceBuono(X.codice) !== codice) return; // nel frattempo ha scritto altro
  if (r.ok) X.buono = r.dati.buono;
  else X.erroreBuono = r.errore;
  if (T.tab === "tessera") disegna();
}

function schedaBuono(b) {
  const v = buonoBancoTesto(b, new Date());
  const occ = inCorsoTessera("buono:" + b.codice);
  return h("div", { class: "trovato" },
    h("p", {}, h("b", {}, v.titolo), ` · ${v.cliente}`),
    h("p", {}, v.riga),
    v.avviso ? h("p", { class: "mot" }, v.avviso) : null,
    v.usabile ? h("button", { class: "bott", disabled: occ, onclick: () => segnaUsato(b) }, "Segna usato") : null,
  );
}

function segnaUsato(b) {
  const X = T.tes;
  return azioneTessera("buono:" + b.codice, () => api.usaBuono(b.codice), async (r) => {
    if (r.ok) {
      X.buono = null;
      X.usato = b.codice;
      X.codice = "";
    } else {
      X.erroreBuono = r.errore;
      // il buono è cambiato (già usato, scelto in un ordine): si mostra com'è ora
      const n = await api.cercaBuono(b.codice);
      X.buono = n.ok ? n.dati.buono : null;
    }
  });
}

// ---- cerca un cliente
let attesaTessera = null;
function panCerca() {
  const X = T.tes;
  const campo = h("input", {
    type: "search", value: X.q, placeholder: "Nome o telefono", autocomplete: "off", "aria-label": "Cerchi un cliente per nome o telefono",
    oninput: (e) => {
      X.q = e.target.value;
      clearTimeout(attesaTessera);
      attesaTessera = setTimeout(async () => { await cercaClientiTessera(); risultati.replaceChildren(...elencoTessera()); }, 350);
    },
    onkeydown: (e) => { if (e.key === "Enter") vai(); },
  });
  const risultati = h("div", { class: "risultati" }, ...elencoTessera());
  const vai = async () => { clearTimeout(attesaTessera); await cercaClientiTessera(); risultati.replaceChildren(...elencoTessera()); };
  return h("div", { class: "pan", role: "region", "aria-label": "Cerca un cliente" },
    h("h3", {}, "Cerca un cliente"),
    h("div", { class: "campo" }, campo, h("button", { class: "vai", onclick: vai }, "Cerca")),
    risultati,
  );
}

async function cercaClientiTessera() {
  const X = T.tes;
  const q = X.q.trim();
  if (q.length < 2) {
    X.elenco = null;
    X.erroreCerca = null;
    return;
  }
  const r = await api.clienti(q);
  if (X.q.trim() !== q) return;
  X.elenco = r.ok ? r.dati.clienti : null;
  X.erroreCerca = r.ok ? null : r.errore;
}

function elencoTessera() {
  const X = T.tes;
  if (X.erroreCerca) return [h("p", { class: "errore-box" }, X.erroreCerca)];
  if (X.q.trim().length < 2 || !X.elenco) return [h("p", { class: "spiega" }, "Timbri, buoni, livello, compleanno; aggiungi o togli timbri con il motivo.")];
  if (X.elenco.length === 0) return [h("p", { class: "spiega" }, "Nessun cliente trovato.")];
  return X.elenco.map((c) =>
    h("button", { class: "cl", onclick: () => apriTessera(c) },
      h("span", { class: "in", "aria-hidden": "true" }, iniziali(c.nome)),
      h("span", { style: "min-width:0" }, h("strong", {}, c.nome), h("span", {}, c.telefono ?? "senza telefono"), etichettaDaVerificare(c)),
      h("span", { class: "freccia", "aria-hidden": "true" }, "›"),
    )
  );
}

function apriTessera(c) {
  const X = T.tes;
  Object.assign(X, {
    cliente: c, tessera: null, erroreTessera: null, verso: 1, quanti: "1", motivoTimbri: "", annulla: null, giorno: "", mese: "",
    correzione: null,
  });
  disegna();
  window.scrollTo(0, 0);
  caricaTessera(c);
}

async function caricaTessera(c) {
  const X = T.tes;
  const r = await api.tesseraCliente(c.id);
  if (X.cliente?.id !== c.id) return;
  if (r.ok) {
    X.tessera = r.dati;
    X.erroreTessera = null;
  } else X.erroreTessera = r.errore;
  if (T.tab === "tessera" && !occupato(main)) disegna();
}

function schedaTessera() {
  const X = T.tes;
  const c = X.cliente;
  const t = X.tessera;
  const chiudi = () => { X.cliente = null; X.tessera = null; X.annulla = null; disegna(); };
  let corpo;
  if (X.erroreTessera && !t) corpo = [h("p", { class: "errore-box" }, X.erroreTessera)];
  else if (!t) corpo = [h("p", { class: "vuoto-msg" }, "Un momento...")];
  else corpo = [panSaldo(t), panCorrezione(c), panBuoniCliente(c, t), panCompleanno(c, t), panMovimenti(t)];
  return [
    testa(c.nome, chiudi),
    h("section", { class: "foglio" }, h("div", { class: "dentro tes" }, ...corpo)),
  ];
}

function panSaldo(t) {
  const l = t.livello ?? {};
  return h("div", { class: "pan" },
    h("h3", {}, "Tessera", h("span", { class: "livello" }, String(l.nome ?? ""))),
    h("p", { class: "saldo" }, h("b", {}, String(t.saldo)), t.saldo === 1 ? " timbro" : " timbri",
      t.saldo >= 0 ? ` · ne mancano ${t.mancanoAlBuono} al buono da 5 €` : " · i prossimi timbri coprono prima questo debito"),
    h("p", { class: "spiega" }, `Spese timbrate negli ultimi 12 mesi: ${l.spese12Mesi ?? 0}`
      + (l.prossimo ? ` · ${l.prossimo.mancano} al livello «${l.prossimo.nome}»` : "")),
    t.provvisorio ? h("p", { class: "mot" }, "Numero da verificare in negozio") : null,
  );
}

function panCorrezione(c) {
  const X = T.tes;
  const occ = inCorsoTessera("cliente:" + c.id);
  const tasto = (verso, testo) =>
    h("button", { class: verso > 0 ? "si" : "no pieno", disabled: occ, onclick: () => correggi(c, verso) }, testo);
  return h("div", { class: "pan" },
    h("h3", {}, "Aggiungi o togli timbri"),
    h("div", { class: "correggi" },
      h("label", { class: "campo-t corto" }, h("span", {}, "Quanti"),
        h("input", { type: "text", inputmode: "numeric", maxlength: "2", value: X.quanti, autocomplete: "off", oninput: (e) => (X.quanti = e.target.value) })),
      h("label", { class: "campo-t" }, h("span", {}, "Motivo"),
        h("input", {
          type: "text", maxlength: "120", value: X.motivoTimbri, placeholder: "Tessera di carta", autocomplete: "off",
          oninput: (e) => (X.motivoTimbri = e.target.value),
        })),
      h("div", { class: "az" }, tasto(1, "Aggiungi timbri"), tasto(-1, "Togli timbri")),
      h("p", { class: "spiega" },
        "Se il cliente non ha spese timbrate da più di 6 mesi, il giro automatico azzera i suoi timbri entro una decina di minuti: anche quelli aggiunti qui."),
    ),
  );
}

function correggi(c, verso) {
  const X = T.tes;
  const quanti = quantiCorrezione(X.quanti);
  const motivo = X.motivoTimbri.trim();
  if (quanti === null) return toast("Scriva quanti timbri, da 1 a 50.");
  if (!motivo || motivo.length > 120) return toast("Scriva il motivo (fino a 120 caratteri).");
  const firma = firmaCorrezione(c.id, quanti, verso, motivo);
  X.correzione = chiaveCorrezione(X.correzione, firma, () => crypto.randomUUID());
  const chiave = X.correzione.chiave;
  const prima = X.tessera?.saldo ?? null;
  return azioneTessera("cliente:" + c.id, () => api.correggiTimbri(c.id, verso * quanti, motivo, chiave), async (r) => {
    // dopo una risposta definitiva la chiave si butta; dopo un errore di rete resta, ma vale solo per gli stessi dati
    if (r.ok || (r.stato >= 400 && r.stato < 500)) X.correzione = null;
    if (r.ok) {
      X.quanti = "1";
      X.motivoTimbri = "";
      const buono = verso > 0 && prima !== null && r.dati.saldo < prima + quanti ? " Nuovo buono da 5 € fra i suoi buoni." : "";
      toast(`${verso > 0 ? "Aggiunti" : "Tolti"} ${quanti} ${quanti === 1 ? "timbro" : "timbri"}. Ora ne ha ${r.dati.saldo}.${buono}`, "ok", 5000);
    } else toast(r.errore);
    await caricaTessera(c);
  });
}

function panBuoniCliente(c, t) {
  const X = T.tes;
  const occ = inCorsoTessera("cliente:" + c.id);
  const buoni = (t.buoni ?? []).filter((b) => b.stato === "attivo" || b.stato === "scaduto");
  return h("div", { class: "pan" },
    h("h3", {}, "Buoni"),
    buoni.length === 0 ? h("p", { class: "spiega" }, "Nessun buono attivo.") : null,
    ...buoni.map((b) => {
      const v = buonoBancoTesto(b, new Date());
      return h("div", { class: "trovato" },
        h("p", {}, h("b", {}, v.titolo), ` · ${b.codice}`),
        h("p", {}, v.riga),
        v.avviso ? h("p", { class: "mot" }, v.avviso) : null,
        X.annulla === b.id
          ? h("div", { class: "az" },
            h("button", { class: "no pieno", disabled: occ, onclick: () => annullaBuono(c, b) }, "Sì, annulla il buono"),
            h("button", { class: "cor", disabled: occ, onclick: () => { X.annulla = null; disegna(); } }, "No"))
          : b.stato === "attivo" && !b.inOrdine
          ? h("div", { class: "az" }, h("button", { class: "cor", disabled: occ, onclick: () => { X.annulla = b.id; disegna(); } }, "Annulla buono"))
          : null,
      );
    }),
  );
}

function annullaBuono(c, b) {
  const X = T.tes;
  return azioneTessera("cliente:" + c.id, () => api.annullaBuono(c.id, b.id), async (r) => {
    X.annulla = null;
    if (r.ok) toast(`Buono ${b.codice} annullato.`, "ok");
    else toast(r.errore);
    await caricaTessera(c);
  });
}

function panCompleanno(c, t) {
  const X = T.tes;
  const occ = inCorsoTessera("cliente:" + c.id);
  if (t.provvisorio) {
    return h("div", { class: "pan" }, h("h3", {}, "Compleanno"), h("p", { class: "spiega" }, "Prima si verifica il numero del cliente in negozio."));
  }
  const scelta = (k, n, nomi) =>
    h("select", { "aria-label": k === "giorno" ? "Giorno" : "Mese", onchange: (e) => (X[k] = e.target.value) },
      h("option", { value: "" }, k === "giorno" ? "Giorno" : "Mese"),
      ...Array.from({ length: n }, (_, i) => h("option", { value: String(i + 1), selected: X[k] === String(i + 1) }, nomi ? nomi[i] : String(i + 1))));
  return h("div", { class: "pan" },
    h("h3", {}, "Compleanno"),
    h("p", { class: "saldo" }, compleannoTesto(t.compleanno)),
    h("div", { class: "campo" }, scelta("giorno", 31), scelta("mese", 12, MESI),
      h("button", { class: "vai", disabled: occ, onclick: () => salvaCompleanno(c) }, "Salva")),
    h("p", { class: "spiega" }, "Il regalo di compleanno parte solo dopo 30 giorni da quando il compleanno è scritto."),
  );
}

function salvaCompleanno(c) {
  const X = T.tes;
  const giorno = Number(X.giorno), mese = Number(X.mese);
  if (!giorno || !mese) return toast("Scelga giorno e mese.");
  return azioneTessera("cliente:" + c.id, () => api.compleanno(c.id, giorno, mese), async (r) => {
    if (r.ok) {
      X.giorno = "";
      X.mese = "";
      toast("Compleanno salvato.", "ok");
    } else toast(r.errore);
    await caricaTessera(c);
  });
}

const ORIGINI = { ordine: "Ordine", scontrino: "Scontrino", correzione: "Correzione", scadenza: "Scadenza", buono: "Buono creato" };
function panMovimenti(t) {
  const v = (t.movimenti ?? []).slice(0, 10);
  return h("div", { class: "pan" },
    h("h3", {}, "Ultimi movimenti"),
    v.length === 0 ? h("p", { class: "spiega" }, "Ancora nessun movimento.") : null,
    ...v.map((m) =>
      h("p", { class: "mov" },
        h("b", { class: m.quanti < 0 ? "meno" : "" }, m.quanti > 0 ? `+${m.quanti}` : String(m.quanti)),
        ` ${ORIGINI[m.origine] ?? String(m.origine)}${m.motivo ? ` · ${m.motivo}` : ""} · ${quandoScontrinoTesto(m.creato, new Date())}`)
    ),
  );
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
  Promise.all([caricaOrdini(), caricaProposte(), caricaEccedenze(), caricaAvviso(), caricaNegozio()]).then(() => { if (!T.prep && !occupato(main)) disegna(); });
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
