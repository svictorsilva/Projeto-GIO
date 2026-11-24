const CACHE = gio-v3;

const ARQUIVOS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './capivara.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// Instalação: guarda os arquivos principais
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

// Ativação: apaga caches de versões antigas
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(nomes =>
      Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Busca: tenta a internet primeiro (para pegar atualizações);
// se estiver sem internet, usa a cópia guardada
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then(resposta => {
        if (resposta.ok || resposta.type === 'opaque') {
          const copia = resposta.clone();
          caches.open(CACHE).then(c => c.put(e.request, copia));
        }
        return resposta;
      })
      .catch(() => caches.match(e.request))
  );
});