// Service worker del banco: solo le notifiche dei nuovi ordini. Nessuna cache e nessun gestore `fetch`: il banco si
// carica sempre fresco dalla rete, e un telefono con una versione vecchia non resta mai intrappolato.
// La notifica arriva dal server come JSON { titolo, testo, url, tag } (supabase/app/_shared/testi.ts, notificaOrdineBanco);
// `url` è relativo al banco (./?ordine=<id>).

// Versione del banco: sale a ogni cambiamento del banco (qui niente cache: cambia i byte di questo file, così i telefoni
// prendono subito il service worker nuovo). banco-v2: scheda Tessera (16/12/2026). banco-v3: omaggio e buono a chi prepara,
// motivi dello scontrino (ondata finale). banco-v4: scheda Tessera solo dove la Tessera è accesa (Task 19).
// banco-v5: scontrini in attesa del controllo automatico a parte, fuori dal numero arancione (17/12/2026).
// banco-v6: scheda «Vendere» (regali, preventivi, codici sconto, kit) e, in «Prodotti», «Glielo prepariamo noi» e la
// porzione per persona (19/12/2026); nella stessa versione, non ancora pubblicata, scheda cliente con la nota del banco,
// «Non ordinano da un po'», «Prenotati» in Ordini e la scritta «aggiunta» sulle righe aggiunte (Task 23).
// banco-v7: blocco 6, «Dal magazzino» e «Da smaltire» (suggerimenti), collegamento ai prodotti del magazzino e «In prima fila
// oggi» (20/12/2026).
// banco-v8: blocco 7, etichetta «PROVA APPLE: non preparare» sugli ordini, i clienti, i regali e i preventivi di prova.
// deno-lint-ignore no-unused-vars
const VERSIONE = "banco-v8";
const ICONA = "img/icona-192.png";
const TITOLO_RIPIEGO = "Nuovo ordine";

self.addEventListener("install", () => self.skipWaiting());
// le pagine già aperte passano subito sotto questo service worker: così il tocco sulla notifica può portarle all'ordine
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

/** Indirizzo dentro il banco; uno di un'altra origine o fuori dal banco diventa la pagina iniziale. */
function dentroIlBanco(url) {
  const scope = self.registration.scope;
  try {
    const u = new URL(String(url ?? ""), scope);
    if (u.origin === self.location.origin && u.href.startsWith(scope)) return u.href;
  } catch {
    // indirizzo illeggibile: si apre il banco
  }
  return scope;
}

self.addEventListener("push", (e) => {
  let n = {};
  try {
    n = e.data ? e.data.json() : {};
  } catch {
    n = {};
  }
  const titolo = typeof n.titolo === "string" && n.titolo ? n.titolo : TITOLO_RIPIEGO;
  // si mostra sempre qualcosa: un push senza notifica a schermo fa revocare l'iscrizione su iPhone
  e.waitUntil(
    self.registration.showNotification(titolo, {
      body: typeof n.testo === "string" ? n.testo : "",
      tag: typeof n.tag === "string" && n.tag ? n.tag : undefined,
      icon: ICONA,
      lang: "it",
      data: { url: dentroIlBanco(n.url) },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = dentroIlBanco(e.notification.data?.url);
  e.waitUntil((async () => {
    const finestre = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const banco = finestre.find((c) => c.url.startsWith(self.registration.scope));
    if (banco) {
      // su iPhone `navigate` non sposta la pagina già aperta (05/12/2026, prova dal vero): la pagina riceve il messaggio
      // e si porta da sola sull'ordine (banco.js)
      try {
        await banco.focus();
      } catch {
        // il telefono può negare il primo piano: il messaggio arriva lo stesso
      }
      banco.postMessage({ tipo: "apri-ordine", url });
      return;
    }
    await self.clients.openWindow(url);
  })());
});
