// Keeps a copy of the app on the device, so it opens without Wi-Fi: the page, its icon and its two fonts.
// The app opens from the copy at once and fetches the page again in the background, so a new version shows the next
// time it opens. The refresh button asks for the page past every cache, and gets the new version straight away.
const CACHE = 'paint-pots-1';  // the other pages on this address have their own caches: only ever touch paint-pots-*
const HOME = new URL('./', location), PAGE = HOME.href, ICON = new URL('icon.png', HOME).href;
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const ANY = { ignoreVary: true };

const box = () => caches.open(CACHE);
async function getPage(request) {
  const res = await fetch(request);
  if (res.ok) await (await box()).put(PAGE, res.clone());  // whole before it's handed on, so a reload finds it
  return res;
}
// The fonts the page asks for: the stylesheet it links to, and every file in it. Without them the app still opens.
async function getFonts() {
  const c = await box(), html = await (await c.match(PAGE)).text();
  const link = /<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"/.exec(html);
  if (!link) return;
  const href = link[1].replace(/&amp;/g, '&'), css = await fetch(href);
  if (!css.ok) return;
  await c.put(href, css.clone());
  const files = [...(await css.text()).matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
  await c.addAll([...new Set(files)]);
}
async function fromCopy(request) {
  const c = await box(), kept = await c.match(request, ANY);
  if (kept) return kept;
  const res = await fetch(request);
  if (res.ok) await c.put(request, res.clone());
  return res;
}

addEventListener('install', (e) => {
  skipWaiting();
  e.waitUntil((async () => {
    await getPage(new Request(PAGE, { cache: 'no-cache' }));
    await Promise.allSettled([(await box()).add(ICON), getFonts()]);
  })());
});
addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('paint-pots-') && name !== CACHE) await caches.delete(name);
  await clients.claim();
})()));
addEventListener('fetch', (e) => {
  const q = e.request, url = new URL(q.url);
  if (q.method !== 'GET') return;
  const here = url.origin === HOME.origin;
  if (here && (url.pathname === HOME.pathname || url.pathname === HOME.pathname + 'index.html')) {
    if (q.cache === 'reload') { e.respondWith(getPage(q)); return; }  // the refresh button
    const fresh = getPage(new Request(PAGE, { cache: 'no-cache' }));
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(box().then((c) => c.match(PAGE)).then((kept) => kept || fresh));
  } else if (q.url === ICON || FONTS.test(q.url)) e.respondWith(fromCopy(q));
});
