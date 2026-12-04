// Tạo tự động khi dựng (vite.config.ts, plugin tt-service-worker). Không sửa tay.
const TEN_BO_NHO = "tt365-0.4.6-6f17fc1f0e";
const DANH_SACH = ["./","./apple-touch-icon.png","./assets/index-B72FzxZc.js","./assets/index-LRd_W5X8.css","./assets/tt-logo-256-J4hb0KTN.png","./assets/xuat-bieu-do-D5pO9AIO.js","./icon-192.png","./icon-512-maskable.png","./icon-512.png","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  // Không skipWaiting: bản mới chờ tới lần mở app kế tiếp, để không đổi mã giữa lúc người dùng đang nhập.
  e.waitUntil(caches.open(TEN_BO_NHO).then((b) => b.addAll(DANH_SACH)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ds) => Promise.all(ds.filter((k) => k.startsWith('tt365-') && k !== TEN_BO_NHO).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const y = e.request;
  if (y.method !== 'GET') return;
  const url = new URL(y.url);
  if (url.origin !== self.location.origin) return; // Gemini/OpenAI và mọi nơi khác: đi thẳng, không qua đệm
  e.respondWith(
    caches.open(TEN_BO_NHO).then(async (b) => {
      const co = await b.match(y, { ignoreSearch: true });
      if (co) return co;
      try {
        return await fetch(y);
      } catch (loi) {
        if (y.mode === 'navigate') {
          const trang = await b.match('./index.html');
          if (trang) return trang;
        }
        throw loi;
      }
    }),
  );
});
