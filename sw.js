/* Service worker — DS Gestão V211. Dados ficam no Supabase (nunca em cache aqui). */
const VERSION = 'ds-v211-20261214';
const CORE = [
  './','css/rail211.css','js/main210.js','css/v210.css','css/visual203.css','js/visual203.js','css/review202.css','js/experience202.js','libs/motion202.js','libs/konva.min.js','libs/lottie_light.min.js',
  'index.html',
  'manifest.json?v=115',
  'icons/linhas.svg',
  'js/ledger.js','css/pro.css','js/pro.js','js/studio150.js','js/design150.js','css/design150.css','js/shared.js',
  'js/core.js',
  'js/sync.js',
  'js/tasks.js',
  'js/client-store.js',
  'js/deliveries.js',
  'js/today.js',
  'js/calendar.js',
  'js/clients.js',
  'js/production.js',
  'js/navigation.js',
  'js/exports.js',
  'js/backup.js',
  'js/interface.js',
  'js/receipts.js',
  'js/seasonal.js',
  'js/billing.js',
  'js/shortcuts.js',
  'js/board.js',
  'js/expenses.js',
  'js/approvals.js',
  'js/productivity.js',
  'js/filters.js',
  'js/time-payments.js',
  'js/motion.js',
  'js/keyboard.js',
  'js/reports.js',
  'js/profile.js',
  'js/dashboard.js',
  'js/periods.js',
  'js/vault.js',
  'js/hub.js',
  'js/live.js',
  'js/cloud160.js','css/cloud160.css','js/social200.js','css/social200.css','js/start.js',
  'css/foundation.css',
  'css/components.css',
  'css/screens.css',
  'css/system.css',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/logo.png',
  'icons/logo.svg',
  'icons/logo-branco.svg',
  'icons/favicon-32.png',
  'icons/favicon-64.png',
  'icons/apple-touch-icon.png',
  'icons/maskable-mobile-512.png'
];

/* Bibliotecas e fontes locais (inclui woff2 dos ícones Tabler para funcionamento 100% offline) */
const LIBS = [
  'libs/supabase.min.js',
  'libs/jspdf.umd.min.js',
  'libs/jspdf.plugin.autotable.min.js',
  'libs/tabler/tabler-icons.min.css',
  'libs/tabler/fonts/tabler-icons.woff2',
  'libs/fonts/inter-400.woff',
  'libs/fonts/inter-500.woff',
  'libs/fonts/inter-600.woff',
  'libs/fonts/inter-700.woff',
  'libs/fonts/inter-800.woff'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(CORE).then(() => Promise.all(LIBS.map(u => c.add(u).catch(() => {})))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => /^ds-v\d+-/.test(k) && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return; // dados: sempre rede
  const sameOrigin = url.origin === self.location.origin;
  const cdn = /(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (sameOrigin && LIBS.some(file=>new URL(file,self.registration.scope).pathname===url.pathname)) {
    e.respondWith(caches.open(VERSION).then(async cache=>(await cache.match(req,{ignoreSearch:true}))||fetch(req)));
    return;
  }
  if (sameOrigin) {
    // rede primeiro (pega versão nova), cache como reserva (ignorando ?v=...)
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
    );
  } else if (cdn) {
    // bibliotecas e fontes externas: abre do cache e atualiza por trás
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put(req, copy));
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
