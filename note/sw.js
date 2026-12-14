// 자동 생성(scripts/make_sw.mjs japen). JAPEN 노트 앱 파일을 폰에 담아 인터넷 없이도 열리게 — 앱 파일은 늘 담긴 것 한 길
const CACHE = 'japen-2477eb24d5'
const RT = 'japen-rt-2477eb24d5' // 고른 캐릭터 낱장(앱이 'keep' 으로 맡긴 것만)
const FILES = ["./assets/MapPane-CCu2mXzV.js","./assets/MetroMap-BKbul7qE.js","./assets/RouteStops-CIH660d4.js","./assets/SideScroll-D2ZVLreI.js","./assets/geo-DjCBMX-y.js","./assets/index-BkrxJ6P2.js","./assets/index-Dq9D45lm.css","./assets/jsx-runtime-jO97T933.js","./assets/map-CMfsMzno.css","./assets/metromap-TKP-bHGw.js","./assets/metromap-fukuoka-gWyLcOHO.js","./assets/metromap-tokyo-Col1xJYj.js","./assets/pdf.min-CfQl4kWX.js","./assets/pdf.worker.min-B5Yc7dP4.mjs","./assets/pdf.worker.min-DzbzMYiZ.js","./assets/rail-DVH9sXna.js","./assets/route-D9vZX2Kl.js","./assets/stationinfo-fJ4Q4AjE.js","./assets/stations-BYF8jvIJ.js","./assets/transit-BVCOvlXG.css","./assets/tripPath-B8cxY8QF.js","./index.html","./intro/intro-1.jpg","./intro/intro-2.jpg","./intro/intro-3.jpg","./intro/intro-4.jpg","./japen-1024.png","./japen-180.png","./japen-192.png","./japen-32.png","./japen-512.png","./japen-64.png","./manifest.webmanifest","./scene/airport-side.png","./scene/airport-v.png","./scene/airport.png","./scene/bg-day-river.png","./scene/bg-day.png","./scene/bg-night.png","./scene/chara-astra-walk.webp","./scene/chara-autumn-walk.webp","./scene/chara-body.webp","./scene/chara-clotty-walk.webp","./scene/chara-fabi-walk.webp","./scene/chara-hang.webp","./scene/chara-hani-walk.webp","./scene/chara-image-walk.webp","./scene/chara-luna-walk.webp","./scene/chara-ophelia-walk.webp","./scene/chara-pack.webp","./scene/chara-sol-walk.webp","./scene/chara-sone-walk.webp","./scene/chara-spring-walk.webp","./scene/chara-terra-walk.webp","./scene/chara-trolley.webp","./scene/chara-umb-trolley.webp","./scene/chara-umb.webp","./scene/chara-walk.webp","./scene/ground-osaka-night.png","./scene/ground.png","./scene/home-side.png","./scene/room-v.png","./scene/room.png","./scene/umbrella.webp","./stickers/dot-common.png","./stickers/ill-a.png","./stickers/ill-common2.png","./stickers/ill-extra.png","./stickers/ill-fukuoka.png","./stickers/ill-hokkaido.png","./stickers/ill-items.png","./stickers/ill-kansai.png","./stickers/ill-kansai2.png","./stickers/ill-tokyo.png","./stickers/stickers.json","./walker.png","./wx/wx-sheet-dark.png","./wx/wx-sheet.png"]
const SCOPE = new URL('./', self.location).pathname
const mine = (u) => { try { const x = new URL(u, self.location); return x.origin === location.origin && x.pathname.startsWith(SCOPE) && !x.pathname.includes('/api/') } catch { return false } }
// 이 판 담기 = 앱 파일 전부 + 옛 판에 담겨 있던 캐릭터 낱장 — 다 성공해야 설치 끝(하나라도 실패 = 설치 실패 → 옛 판 그대로, 다음에 다시)
self.addEventListener('install', (e) => {
  const carry = () => caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('japen-rt-') && k !== RT).map((k) => caches.open(k).then((c) => c.keys()))))
    .then((ls) => [...new Set(ls.flat().map((r) => r.url).filter(mine))])
    .then((us) => (us.length ? caches.open(RT).then((c) => c.addAll(us.map((u) => new Request(u, { cache: 'reload' })))) : null))
  e.waitUntil(Promise.all([caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))), carry()])
    .then(() => { if (!self.registration.active) return self.skipWaiting() })) // 처음 설치만 바로 맡음 — 새 판은 앱이 다시 열 때
})
self.addEventListener('message', (e) => {
  const d = e.data
  if (d === 'skip') { self.skipWaiting(); return }
  // 캐릭터 낱장 맡기(CharaPick keepChara) — 없는 것만 받아서 다 받으면 한꺼번에 넣고 1, 하나라도 못 받으면 아무것도 안 넣고 0
  if (d && d.t === 'keep' && Array.isArray(d.files) && e.ports && e.ports[0]) {
    const port = e.ports[0]
    const us = d.files.map((u) => new URL(u, self.location).href).filter(mine)
    e.waitUntil(caches.open(RT).then((c) => Promise.all(us.map((u) => caches.match(u).then((r) => (r ? null : fetch(u).then((res) => { if (!res.ok) throw new Error(String(res.status)); return [u, res] })))))
      .then((got) => Promise.all(got.filter(Boolean).map(([u, res]) => c.put(u, res))))).then(() => port.postMessage(1), () => port.postMessage(0)))
  }
})
// 옛 보관함은 새 판이 맡을 때만 지움
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('japen-') && k !== CACHE && k !== RT).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const q = e.request
  const u = new URL(q.url)
  if (q.method !== 'GET' || !mine(q.url)) return // 방 서버·날씨·환율 등 바깥·/api/ 는 늘 망(요청·공유만)
  if (u.pathname.endsWith('/version.json') || u.pathname.endsWith('/release.json') || u.pathname.endsWith('/sw.js')) return
  if (q.mode === 'navigate') { // 첫 화면 = 담아 둔 index.html(신호 약할 때 안 기다림)
    e.respondWith(caches.open(CACHE).then((c) => c.match('./index.html')).then((r) => r || fetch(q)))
    return
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then((r) => r || fetch(q))) // 담긴 것 · 안 담긴 것(다른 캐릭터 미리 보기·PDF)만 망
})
