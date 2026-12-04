// Preparazione degli ordini: vista del dipendente (elenco e ordine) e vista "Prepara" del titolare.
// Confine di riservatezza: qui non si mostrano mai prezzi, importi, totali, telefono o indirizzo; si usano solo
// i campi di vistaDipendente (numero, nome, modalità, fascia, note, righe) anche quando l'ordine arriva dal titolare.
// I testi del server e dei clienti entrano solo come testo (textContent), mai come HTML.
import { pesoDaConfermare, pesoDaTesto, quantitaRigaTesto, quantitaTesto } from "./api.js";

// ------------------------------------------------------------------ attrezzi DOM (usati anche da banco.js)
const PROPRIETA = new Set(["value", "disabled", "checked", "hidden", "maxLength"]);

/** Crea un elemento; i figli stringa diventano nodi di testo. */
export function h(tag, props, ...figli) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (PROPRIETA.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const f of figli.flat(Infinity)) {
    if (f === null || f === undefined || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

/** Icone fisse scritte qui (nessun dato esterno). */
export function icona(svg) {
  const s = document.createElement("span");
  s.setAttribute("aria-hidden", "true");
  s.style.display = "contents";
  s.innerHTML = svg;
  return s;
}

export const SVG = {
  cerca: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
};

/** Messaggio breve in alto, solo testo; `ms` cambia quanto resta a schermo (per un avviso lungo da leggere). */
export function toast(testo, tipo = "errore", ms) {
  const sovra = document.getElementById("sovra");
  if (!sovra) return;
  const t = h("div", { class: `toast ${tipo}`, role: tipo === "errore" ? "alert" : "status" }, testo);
  sovra.append(t);
  // al massimo due messaggi insieme: i più vecchi lasciano il posto
  while (sovra.children.length > 2) sovra.firstElementChild.remove();
  setTimeout(() => t.remove(), ms ?? (tipo === "errore" ? 6000 : 2500));
}

// Nome (breve) del negozio su cui lavora il banco: compare in testa a ogni pagina, così non si sbaglia negozio.
let doveLavora = "";
/** @param {string} nome */
export function impostaNegozio(nome) {
  doveLavora = String(nome ?? "");
}

/** Testata con freccia indietro, titolo (e sotto il negozio) e un elemento a destra (facoltativo). */
export function testa(titolo, indietro, destra) {
  return h("header", { class: "testa" },
    indietro
      ? h("button", { class: "indietro vetro", "aria-label": "Indietro", onclick: indietro }, "‹")
      : h("span", { class: "indietro vuoto", "aria-hidden": "true" }),
    h("div", { class: "titolo" }, h("h2", {}, titolo), doveLavora ? h("small", { class: "dove" }, doveLavora) : null),
    destra ?? h("span", { class: "indietro vuoto", "aria-hidden": "true" }),
  );
}

export function targa() {
  return h("div", { class: "targa" }, h("img", { src: "img/logo.png", alt: "La Baronessa", width: "120", height: "34" }));
}

/** Vero se l'utente sta scrivendo o ha qualcosa di aperto: l'aggiornamento automatico allora aspetta. */
export function occupato(main) {
  const a = document.activeElement;
  return !!(a && main.contains(a) && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"));
}

// ------------------------------------------------------------------ formati
const ORARI = { mattina: ["6:00", "13:30"], pomeriggio: ["16:30", "20:30"] };
const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const plurale = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;

export function oggiRoma() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date());
}

/** Riquadro dell'orario (6:00 / 13:30) come nell'anteprima; chiaro per il ritiro. */
export function riquadroOra(o) {
  const [da, a] = ORARI[o.fascia] ?? ["", ""];
  return h("div", { class: o.modalita === "ritiro" ? "ora r" : "ora", "aria-label": `fascia ${o.fascia}` }, h("span", {}, da), h("span", {}, a));
}

/** "Consegna · 5 prodotti" / "Ritiro in negozio · 1 prodotto". */
export function modalitaTesto(o) {
  return `${o.modalita === "ritiro" ? "Ritiro in negozio" : "Consegna"} · ${plurale(o.righe.length, "prodotto", "prodotti")}`;
}

/**
 * Candidati per sostituire una riga: prodotti disponibili, diversi dalla riga e della stessa unità (il tetto di prezzo lo
 * controlla il server: alla pagina del dipendente i prezzi non arrivano). Al massimo 10, filtrati dal testo cercato.
 * @template {{ nome: string; unita: string; disponibile: boolean }} P
 * @param {P[]} catalogo
 * @param {{ nome: string; unita: string }} riga @param {string} testo
 */
export function candidatiSostituto(catalogo, riga, testo) {
  const q = testo.trim().toLowerCase();
  return catalogo
    .filter((p) => p.disponibile && p.unita === riga.unita && p.nome.toLowerCase() !== riga.nome.toLowerCase() && (q === "" || p.nome.toLowerCase().includes(q)))
    .slice(0, 10);
}

/** "n. 12 · mattina" per oggi; "n. 12 · domani, mattina" o "n. 12 · lunedì 07/12, mattina" per gli altri giorni. */
export function quandoTesto(o, oggi) {
  if (!o.data || o.data === oggi) return `n. ${o.numero} · ${o.fascia}`;
  const [a, m, g] = o.data.split("-").map(Number);
  const [ao, mo, go] = String(oggi).split("-").map(Number);
  const domani = new Date(Date.UTC(ao, mo - 1, go + 1)).toISOString().slice(0, 10);
  const giorno = o.data === domani
    ? "domani"
    : `${GIORNI[new Date(Date.UTC(a, m - 1, g)).getUTCDay()]} ${String(g).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
  return `n. ${o.numero} · ${giorno}, ${o.fascia}`;
}

const fatta = (r) => r.esito !== "da_fare";
const UNITA_DOMANDA = { kg: "Peso in kg", pezzo: "Quanti pezzi", mazzo: "Quanti mazzi", vaschetta: "Quante vaschette", busta: "Quante buste", bicchiere: "Quanti bicchieri" };

/**
 * "chiesti 2 kg", "chiesto 1 mazzo", "chiesta 1 vaschetta" come nell'anteprima; per le righe a pezzi pagate al kg
 * "chiesti 2 pezzi (circa 4,4 kg)".
 */
function chiestoTesto(r) {
  const femminile = r.unita === "vaschetta" || r.unita === "busta";
  const uno = r.pezzi ? r.pezzi === 1 : r.qtaMilli <= 1000;
  const parola = femminile ? (uno ? "chiesta" : "chieste") : (uno ? "chiesto" : "chiesti");
  return `${parola} ${quantitaRigaTesto(r.qtaMilli, r.unita, r.pezzi)}`;
}

/** Valore iniziale del campo: la quantità chiesta, scritta all'italiana. */
const testoQta = (milli) => String(milli / 1000).replace(".", ",");

// ------------------------------------------------------------------ vista di un ordine

/**
 * Disegna la preparazione di un ordine dentro `main`. Usata dal dipendente e dal titolare (tasto Prepara).
 * @param {{ api: any; main: HTMLElement; basso: HTMLElement }} ctx
 * @param {any} ordine ordine (solo i campi di vistaDipendente vengono usati)
 * @param {{ indietro: () => void; chiuso: () => void }} azioni
 */
export function apriPreparazione(ctx, ordine, azioni) {
  const P = { ordine, aperta: null, sost: null, dubbio: null, catalogo: null, invio: false };

  function disegna() {
    const o = P.ordine;
    const pronte = o.righe.filter(fatta).length;
    const restano = o.righe.length - pronte;
    const perc = o.righe.length ? Math.round((pronte / o.righe.length) * 100) : 0;
    ctx.main.className = "";
    ctx.main.replaceChildren(
      testa("Prepara", azioni.indietro, h("span", { class: "indietro vetro", style: "width:auto;padding:0 13px;border-radius:99px;font:700 12px Figtree" }, `n. ${o.numero}`)),
      h("section", { class: "avanz entra" },
        h("strong", {}, `${o.nome} · ${o.modalita === "ritiro" ? "ritiro" : "consegna"} ${o.fascia}`),
        h("span", {}, `${pronte} su ${plurale(o.righe.length, "prodotto", "prodotti")} ${o.righe.length === 1 ? "fatto" : "fatti"}`),
        h("div", { class: "barra", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(perc) }, h("i", { style: `width:${perc}%` })),
      ),
      h("section", { class: "foglio" },
        h("div", { class: "dentro" },
          o.note ? h("div", { class: "notaforte" }, o.note) : null,
          o.righe.map(voce),
        ),
      ),
    );
    ctx.basso.replaceChildren(
      h("div", { class: "fine" },
        h("div", {},
          h("strong", {}, restano === 0 ? "Tutto pronto" : `${restano === 1 ? "Manca" : "Mancano"} ${plurale(restano, "prodotto", "prodotti")}`),
          h("span", {}, "Il totale vero si calcola dai pesi"),
        ),
        h("button", { class: "pill lime", disabled: restano > 0 || P.invio, onclick: chiudi }, "Ordine pronto"),
      ),
    );
  }

  function voce(r) {
    const aperta = P.aperta === r.id;
    let cls = "voce";
    if (r.esito === "pronta" || r.esito === "sostituita") cls += " ok";
    if (r.esito === "mancante") cls += " manca";
    if (aperta) cls += " ora";
    // riga a pezzi pagata al kg: «Ananas — 2 pezzi (circa 4,4 kg)», e si pesa in kg
    const nome = r.pezzi ? `${r.nome} — ${quantitaRigaTesto(r.qtaMilli, r.unita, r.pezzi)}` : r.nome;
    const titolo = r.esito === "mancante" ? `${nome}: manca`
      : r.esito === "sostituita" ? `${nome} → ${r.sostitutoNome ?? "sostituto"}`
      : nome;
    const dettagli = [r.pezzi ? "si pesa: scriva il peso vero in kg" : chiestoTesto(r)];
    if (r.nota) dettagli.push(r.nota);
    dettagli.push(r.accettaSostituzione ? "accetta un sostituto" : "nessun sostituto");
    let peso;
    if (r.esito === "pronta") peso = r.qtaRealeMilli != null ? quantitaTesto(r.qtaRealeMilli, r.unita) : "fatto";
    else if (r.esito === "sostituita") peso = pesoSostituto(r);
    else if (r.esito === "mancante") peso = "Manca";
    else peso = r.unita === "kg" ? "Pesa" : "Conta";
    return h("article", { class: cls },
      h("button", { class: "fila", "aria-expanded": aperta ? "true" : "false", onclick: () => apri(r.id) },
        h("span", { class: "sp", "aria-hidden": "true" }, r.esito === "mancante" ? "!" : "✓"),
        h("span", { class: "nome" }, h("strong", {}, titolo), h("span", {}, dettagli.join(" · "))),
        h("span", { class: "peso" }, peso),
      ),
      aperta ? lavora(r) : null,
    );
  }

  /** Il peso del sostituto è nella sua unità, che la vista del dipendente non porta: si cerca nel catalogo. */
  function pesoSostituto(r) {
    if (r.qtaRealeMilli == null) return "fatto";
    const unita = P.unitaSost?.[r.id] ?? P.catalogo?.find((p) => p.nome === r.sostitutoNome)?.unita;
    return unita ? quantitaTesto(r.qtaRealeMilli, unita) : testoQta(r.qtaRealeMilli);
  }

  function apri(id) {
    P.aperta = P.aperta === id ? null : id;
    P.sost = null;
    P.dubbio = null;
    disegna();
    const campo = ctx.main.querySelector(".lavora input");
    if (campo) campo.focus({ preventScroll: false });
  }

  function lavora(r) {
    if (P.sost && P.sost.riga === r.id) return sceltaSostituto(r);
    if (P.dubbio && P.dubbio.riga === r.id) return confermaPeso(r);
    const id = `peso-${r.id}`;
    const campo = h("input", {
      id,
      type: "text",
      inputmode: r.unita === "kg" ? "decimal" : "numeric",
      autocomplete: "off",
      enterkeyhint: "done",
      // riga a pezzi: il campo parte vuoto, così non si incassa la stima senza aver pesato
      value: r.qtaRealeMilli != null && r.esito === "pronta" ? testoQta(r.qtaRealeMilli) : (r.pezzi ? "" : testoQta(r.qtaMilli)),
      placeholder: r.pezzi ? "peso sulla bilancia" : "",
      onkeydown: (e) => { if (e.key === "Enter") segnaPronta(); },
    });
    const errore = h("p", { class: "errore-box", hidden: true });
    async function segnaPronta() {
      const q = pesoDaTesto(campo.value, r.unita);
      if (q === null) {
        errore.hidden = false;
        errore.textContent = r.pezzi && !campo.value.trim()
          ? "Pesi i pezzi e scriva il peso vero in kg, per esempio 4,35."
          : r.unita === "kg"
          ? "Scriva il peso in kg, per esempio 1,25 (massimo 60)."
          : "Scriva un numero intero, per esempio 2 (massimo 60).";
        return;
      }
      // 12 invece di 1,2: prima di salvare si chiede conferma in pagina
      if (pesoDaConfermare(q, r.qtaMilli)) {
        P.dubbio = { riga: r.id, qta: q };
        disegna();
        ctx.main.querySelector(".lavora .conferma button")?.focus();
        return;
      }
      await invia({ riga: r.id, esito: "pronta", qtaRealeMilli: q });
    }
    return h("div", { class: "lavora" },
      h("label", { for: id }, r.pezzi ? (r.pezzi === 1 ? "Peso vero in kg del pezzo" : `Peso vero in kg dei ${r.pezzi} pezzi`) : (UNITA_DOMANDA[r.unita] ?? "Quantità")),
      h("div", { class: "fila" },
        campo,
        h("button", { class: "pill lime", disabled: P.invio, onclick: segnaPronta }, "Pronta"),
        h("button", { class: "pill arancio", disabled: P.invio, onclick: () => invia({ riga: r.id, esito: "mancante" }) }, "Manca"),
        r.accettaSostituzione
          ? h("button", { class: "pill chiara", disabled: P.invio, onclick: () => cercaSostituto(r) }, "Sostituisci")
          : null,
      ),
      errore,
    );
  }

  /** Quantità molto diversa da quella chiesta: si salva solo dopo un sì. */
  function confermaPeso(r) {
    const q = P.dubbio.qta;
    const era = r.qtaMilli <= 1000 ? "era" : "erano";
    return h("div", { class: "lavora" },
      h("div", { class: "conferma", role: "alertdialog", "aria-label": "Conferma la quantità" },
        h("p", {}, `Ha scritto ${quantitaTesto(q, r.unita)}, ne ${era} ${chiestoTesto(r)}: conferma?`),
        h("div", { class: "bt" },
          h("button", { class: "pill lime", disabled: P.invio, onclick: () => { P.dubbio = null; invia({ riga: r.id, esito: "pronta", qtaRealeMilli: q }); } }, "Sì, è giusto"),
          h("button", { class: "pill chiara", onclick: () => { P.dubbio = null; disegna(); ctx.main.querySelector(".lavora input")?.focus(); } }, "Correggo"),
        ),
      ),
    );
  }

  async function cercaSostituto(r) {
    P.sost = { riga: r.id, testo: "", scelto: null };
    if (!P.catalogo) {
      const c = await ctx.api.catalogo();
      if (!c.ok) {
        P.sost = null;
        toast(c.errore);
        return;
      }
      P.catalogo = c.dati.prodotti;
    }
    disegna();
    ctx.main.querySelector(".lavora input")?.focus();
  }

  function sceltaSostituto(r) {
    const s = P.sost;
    const errore = h("p", { class: "errore-box", hidden: true });
    if (s.scelto) {
      const p = s.scelto;
      const id = `sost-${r.id}`;
      const campo = h("input", {
        id,
        type: "text",
        inputmode: p.unita === "kg" ? "decimal" : "numeric",
        autocomplete: "off",
        enterkeyhint: "done",
        value: r.unita === p.unita ? testoQta(r.qtaMilli) : "1",
      });
      const conferma = async () => {
        const q = pesoDaTesto(campo.value, p.unita);
        if (q === null) {
          errore.hidden = false;
          errore.textContent = p.unita === "kg" ? "Scriva il peso in kg, per esempio 1,25 (massimo 60)." : "Scriva un numero intero, per esempio 2 (massimo 60).";
          return;
        }
        P.unitaSost = { ...(P.unitaSost ?? {}), [r.id]: p.unita };
        await invia({ riga: r.id, esito: "sostituita", sostitutoId: p.id, qtaRealeMilli: q });
      };
      return h("div", { class: "lavora" },
        h("label", { for: id }, `Al posto di ${r.nome}: ${p.nome}. ${UNITA_DOMANDA[p.unita] ?? "Quantità"}`),
        h("div", { class: "fila" },
          campo,
          h("button", { class: "pill lime", disabled: P.invio, onclick: conferma }, "Confermi"),
          h("button", { class: "pill chiara", onclick: () => { s.scelto = null; disegna(); } }, "Cambia"),
        ),
        errore,
      );
    }
    const id = `cerca-sost-${r.id}`;
    const elenco = h("div", { class: "scelte" });
    const riempi = () => {
      const trovati = candidatiSostituto(P.catalogo ?? [], r, s.testo);
      elenco.replaceChildren(
        ...(trovati.length
          ? trovati.map((p) => h("button", { class: "chip", onclick: () => { s.scelto = p; disegna(); ctx.main.querySelector(".lavora input")?.focus(); } }, p.nome))
          : [h("span", { class: "aiuto" }, s.testo.trim() === "" ? "Nessun sostituto adatto: segni Manca." : "Nessun sostituto adatto con questo nome: segni Manca se non ne trova.")]),
      );
    };
    const campo = h("input", {
      id,
      class: "lungo",
      type: "search",
      placeholder: "Cerchi il sostituto",
      autocomplete: "off",
      value: s.testo,
      oninput: (e) => { s.testo = e.target.value; riempi(); },
    });
    riempi();
    return h("div", { class: "lavora" },
      h("label", { for: id }, `Sostituto per ${r.nome}`),
      campo,
      elenco,
      h("div", { class: "fila" }, h("button", { class: "pill chiara", onclick: () => { P.sost = null; disegna(); } }, "Annulli")),
    );
  }

  async function invia(corpo) {
    if (P.invio) return;
    P.invio = true;
    const r = await ctx.api.riga({ ordine: P.ordine.id, ...corpo });
    P.invio = false;
    if (r.ok) {
      P.ordine = r.dati.ordine;
      P.aperta = null;
      P.sost = null;
      // apre da sola la prossima riga da fare
      const prossima = P.ordine.righe.find((x) => !fatta(x));
      if (prossima) P.aperta = prossima.id;
      disegna();
      return;
    }
    toast(r.errore);
    if (r.stato === 409 || r.stato === 404) azioni.chiuso();
    else disegna();
  }

  async function chiudi() {
    if (P.invio) return;
    P.invio = true;
    disegna();
    const r = await ctx.api.pronto(P.ordine.id);
    P.invio = false;
    if (r.ok) {
      toast(`Ordine n. ${P.ordine.numero} pronto.`, "ok");
      azioni.chiuso();
      return;
    }
    toast(r.errore);
    if (r.stato === 409 || r.stato === 404) azioni.chiuso();
    else disegna();
  }

  // si parte dalla prima riga da fare
  const prima = P.ordine.righe.find((x) => !fatta(x));
  if (prima) P.aperta = prima.id;
  disegna();
  window.scrollTo(0, 0);
}

// ------------------------------------------------------------------ dipendente: elenco

/**
 * Elenco degli ordini da preparare, aggiornato ogni 30 secondi.
 * @param {{ api: any; main: HTMLElement; basso: HTMLElement }} ctx
 * @param {any[]} primi ordini già letti all'avvio (da /p/ordini)
 */
export function avviaDipendente(ctx, primi) {
  const D = { ordini: primi, dentro: false, errore: null };

  async function carica() {
    const r = await ctx.api.daPreparare();
    if (r.ok) {
      D.ordini = r.dati.ordini;
      D.errore = null;
    } else {
      D.errore = r.errore;
    }
  }

  function elenco() {
    if (ctx.fermato?.()) return; // uscito da questo telefono: niente più ridisegni
    D.dentro = false;
    const oggi = oggiRoma();
    ctx.main.className = "";
    ctx.basso.replaceChildren();
    ctx.main.replaceChildren(
      h("header", { class: "testa" },
        targa(),
        h("div", { class: "destra" },
          h("div", { class: "ruolo" }, "Preparazione"),
          doveLavora ? h("div", { class: "negozio" }, doveLavora) : null,
          h("div", { class: "giorno" }, plurale(D.ordini.length, "ordine", "ordini"))),
      ),
      h("section", { class: "avanz entra" },
        h("strong", {}, "Da preparare"),
        h("span", {}, D.ordini.length ? "Tocchi un ordine per cominciare." : "Per ora non c'è niente da preparare."),
      ),
      h("section", { class: "foglio" },
        h("div", { class: "dentro" },
          D.errore ? h("p", { class: "errore-box" }, D.errore) : null,
          D.ordini.length === 0 ? h("p", { class: "vuoto-msg" }, "Nessun ordine da preparare. L'elenco si aggiorna da solo.") : null,
          D.ordini.map((o) =>
            h("article", { class: "ord" },
              h("div", { class: "su" },
                riquadroOra(o),
                h("div", { class: "chi" }, h("strong", {}, o.nome), h("span", {}, modalitaTesto(o))),
              ),
              h("p", { class: "info" }, quandoTesto(o, oggi)),
              o.note ? h("p", { class: "nota" }, o.note) : null,
              o.stato === "in_preparazione" ? h("span", { class: "stato-et giallo" }, "In preparazione") : null,
              h("div", { class: "az" }, h("button", { class: "pill scura", onclick: () => entra(o) }, "Prepara")),
            )
          ),
          ctx.esci ? h("button", { class: "pill esci", onclick: () => ctx.esci() }, "Esci da questo telefono") : null,
        ),
      ),
    );
  }

  function entra(o) {
    D.dentro = true;
    apriPreparazione(ctx, o, {
      indietro: async () => { await carica(); elenco(); window.scrollTo(0, 0); },
      chiuso: async () => { await carica(); elenco(); window.scrollTo(0, 0); },
    });
  }

  elenco();
  setInterval(async () => {
    if (ctx.fermato?.() || D.dentro || occupato(ctx.main) || document.hidden) return;
    await carica();
    if (!D.dentro && !occupato(ctx.main)) elenco();
  }, 30000);
}
