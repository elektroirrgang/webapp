const CACHE = "evse-v1.97.244-98ec6a3b", BILDER = "evse-bilder";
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
self.addEventListener("fetch", e => {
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
