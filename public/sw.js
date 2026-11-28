// Bizim Telefoncu · servis çalışanı
// Yalnızca uygulamanın kabuğunu (sayfa, ikonlar) önbelleğe alır, böylece uygulama hızlı açılır.
// Sunucu isteklerine (/api, başka adres) ASLA dokunmaz: veriler her zaman doğrudan buluttan okunur ve yazılır.
const SURUM = "bt-kabuk-v2";
const KOK = new URL("./", self.location).pathname; // GitHub Pages'te /depo-adi/
const KABUK = ["", "manifest.webmanifest", "ikon-180.png", "ikon-192.png", "ikon-512.png"].map((x) => KOK + x);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/api/")) return;
  const gezinme = e.request.mode === "navigate";
  // Önce ağ (her zaman en güncel sürüm), ağ yoksa önbellek
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok && (gezinme || KABUK.includes(url.pathname))) {
        const kopya = r.clone();
        caches.open(SURUM).then((c) => c.put(gezinme ? KOK : e.request, kopya));
      }
      return r;
    }).catch(() => caches.match(gezinme ? KOK : e.request).then((r) => r || Response.error()))
  );
});
