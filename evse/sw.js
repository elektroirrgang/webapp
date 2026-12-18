const CACHE = "evse-v1.97.694-2ea9cb4b", BILDER = "evse-bilder";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([new Request("./", {cache: "reload"}), new Request("./index.html", {cache: "reload"}), new Request("./pdfjs/pdf.min.js", {cache: "reload"}), new Request("./pdfjs/pdf.worker.min.js", {cache: "reload"})]))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("evse-v") && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
/* Produktbilder (/bilder/…) liegen im SharePoint der Firma, nicht öffentlich. Die App schickt nach der Anmeldung die Liste
   Pfad → Download-Adresse (gilt rund 1 h). Bilder kommen aus dem gemeinsamen Cache „irrgang-bilder“ oder über diese Liste. */
let BILD_URL = null;
const BILD_CACHE = "irrgang-bilder", BILD_LISTE = "/__bilder-liste";
self.addEventListener("message", e => { const d = e.data || {}; if (!d.bilderListe) return; BILD_URL = d.bilderListe;
  caches.open(BILD_CACHE).then(c => c.put(BILD_LISTE, new Response(JSON.stringify(d.bilderListe), {headers: {"Content-Type": "application/json"}}))); });
function bildListe(c) { return BILD_URL ? Promise.resolve(BILD_URL) : c.match(BILD_LISTE).then(m => m ? m.json() : {}).then(j => (BILD_URL = j || {})).catch(() => ({})); }
/* SharePoint liefert Dateien als „application/octet-stream“. PNG/JPG zeigt der Browser trotzdem, SVG nicht – die Gerätekatalog-Bilder
   sind meist SVG. Deshalb den Typ nach der Dateiendung setzen, auch für Bilder, die schon mit falschem Typ im Cache liegen (Max 28.11.2026). */
const BILD_TYP = {svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", avif: "image/avif"};
function mitTyp(r, pfad) { const t = BILD_TYP[(pfad.split(".").pop() || "").toLowerCase()];
  if (!t || !r || !r.ok || (r.headers.get("Content-Type") || "").toLowerCase().startsWith(t)) return Promise.resolve(r);
  return r.blob().then(b => new Response(b.slice(0, b.size, t), {status: 200, headers: {"Content-Type": t}})); }
function bildHolen(req, pfad) {
  return caches.open(BILD_CACHE).then(c => {
    const merk = r => mitTyp(r, pfad).then(x => { if (x && x.ok) c.put(pfad, x.clone()); return x; });
    return c.match(pfad).then(m => m ? mitTyp(m, pfad).then(x => { if (x !== m) c.put(pfad, x.clone()); return x; }) : bildListe(c).then(L => {
      const netz = () => fetch(req).then(r => r.ok ? merk(r) : r);
      if (!L[pfad]) return netz();
      return fetch(L[pfad]).then(r => r.ok ? merk(r) : netz()).catch(netz);
    }));
  });
}
/* Karte offline (Max 18.12.2026): Kartenkacheln, Kartenstil, Schriften, Symbole und MapLibre kommen aus „irrgang-karte“, wenn vorhanden.
   Die Kacheln rund um Kunden legt die App selbst dort ab; Stil, Schriften, Symbole und MapLibre merkt sich der Service Worker hier
   (und frischt sie bei Netz im Hintergrund auf). Fremde Kacheln, die nur angeschaut werden, werden nicht gespeichert. */
const KARTE_CACHE = "irrgang-karte", KARTE_HOST = /^(tiles\.openfreemap\.org|server\.arcgisonline\.com|unpkg\.com)$/;
function karteHolen(e) { const req = e.request, u = new URL(req.url), kachel = /\/tile\/|\.pbf$/.test(u.pathname), merken = !kachel && (u.hostname !== "unpkg.com" || /maplibre-gl/.test(u.pathname));
  return caches.open(KARTE_CACHE).then(c => c.match(req.url).then(m => {
    const netz = fetch(req).then(r => { if (merken && (r.ok || r.type === "opaque")) c.put(req.url, r.clone()); return r; });
    if (m) { if (merken) e.waitUntil(netz.catch(() => {})); return m; }
    return netz;
  })); }
/* Schneller Start (Max 18.12.2026: „die Apps brauchen manchmal echt lange zu laden, man sieht nur das Logo“): die App-Seite ist eine große Datei.
   Bisher wartete jeder Start auf das Netz – bei schlechtem Empfang (Keller, Baustelle) lange. Jetzt: höchstens 2,5 s aufs Netz warten,
   sonst sofort die gespeicherte Fassung zeigen; das Netz lädt im Hintergrund weiter und legt die neue Fassung ab (dann „Update verfügbar“). */
const SCHNELL_MS = 2500;
function seiteHolen(e) {
  const req = e.request;
  const netz = fetch(new Request(req, {cache: "no-cache"})).then(r => {
    if (!r.ok) return r;
    return r.clone().blob().then(b => { const fertig = new Response(b, {status: r.status, statusText: r.statusText, headers: r.headers});
      caches.open(CACHE).then(c => { c.put(req, fertig.clone()); c.put("./index.html", fertig.clone()); }); return fertig; });
  });
  e.waitUntil(netz.catch(() => {}));
  return caches.match(req).then(m => m || caches.match("./index.html")).then(m => {
    if (!m) return netz.catch(() => caches.match("./index.html"));
    return Promise.race([netz.catch(() => m), new Promise(ok => setTimeout(() => ok(m), SCHNELL_MS))]);
  });
}
self.addEventListener("fetch", e => {
  if (e.request.method === "GET" && e.request.mode === "navigate") { e.respondWith(seiteHolen(e)); return; }
  { const k = new URL(e.request.url); if (e.request.method === "GET" && KARTE_HOST.test(k.hostname)) { e.respondWith(karteHolen(e)); return; } }
  if (e.request.method !== "GET") return;
  { const u = new URL(e.request.url); if (u.origin === location.origin && u.pathname.startsWith("/bilder/") && !u.pathname.endsWith(".json")) { e.respondWith(bildHolen(e.request, decodeURIComponent(u.pathname))); return; } }
  const eigen = new URL(e.request.url).origin === location.origin;
  if (!eigen && e.request.destination === "image") {
    e.respondWith(caches.open(BILDER).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(eigen ? new Request(e.request, {cache: "no-cache"}) : e.request).then(r => { const copy = r.clone(); if (eigen && r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match("./index.html"))));
});
self.addEventListener("notificationclick", e => { e.notification.close(); const ml = (e.notification.data || {}).ml || "";
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(cs => { const c = cs[0]; if (c) { c.postMessage({ml}); return c.focus(); } return self.clients.openWindow("./"); })); });
