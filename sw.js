// Faz o app abrir sem internet. Primeiro tenta a versão nova; sem conexão, usa a guardada.
// Ao trocar arquivos do site, aumente o número da versão.
const NOME = 'plano2027-app-1';
const ARQUIVOS = ['./', 'index.html', 'config.js', 'supabase.js', 'manifest.json', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('plano2027-app-') && k !== NOME).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(NOME).then(k => k.put(chave, c)); } return r; })
    .catch(() => caches.match(chave, { ignoreSearch: true }).then(r => r || Response.error())));
});
