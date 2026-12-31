/* Budget Tracker — app screens (step 1: Transactions, Add Transaction, setup screens under More). */
(function () {
  'use strict';
  const E = window.Engine;
  let DBH, S;
  const $app = () => document.getElementById('app');

  // ---------- small helpers ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => E.money(n);
  // fallback in case an older engine.js is still cached on the phone
  if (!E.nextDue) E.nextDue = (w, today) => { if (!w || !w.dueDay) return null; const d = E.daysUntilDue(w.dueDay, today); return d == null ? null : E.addDays(today, d); };
  const todayStr = () => {
    const q = new URLSearchParams(location.search).get('today');
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
    if (window.BT_DEMO) return window.BT_DEMO.today;
    const d = new Date();
    return E.ymd(d.getFullYear(), d.getMonth() + 1, d.getDate());
  };
  const hs = () => new Set(S.holidays.map((h) => h.date));
  const cat = (id) => S.categories.find((c) => c.id === id);
  const wallet = (name) => S.wallets.find((w) => w.name === name);
  const TYPE_COLOR = { bank: 'var(--bank)', savings: 'var(--savings)', credit: 'var(--credit)', loan: 'var(--loan)' };
  const TYPE_LABEL = { bank: 'Bank', savings: 'Savings', credit: 'Credit cards', loan: 'Loans' };
  const ICONS = {
    beauty: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z',
    bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4',
    car: 'M3 13l2-5h14l2 5v5h-3M3 13v5h3M3 13h18M7 18a1.5 1.5 0 1 0 3 0M14 18a1.5 1.5 0 1 0 3 0',
    food: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9',
    gifts: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
    home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
    rec: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    shopping: 'M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0',
    transit: 'M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M8 21l2-4M16 21l-2-4',
    travel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    medical: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
    income: 'M12 3v18M16 7h-6a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
    phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
    card: 'M3 6h18v12H3zM3 10h18M7 15h4',
    gas: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M4 21h12M7 9h6M15 8l3 3v6a1.5 1.5 0 0 0 3 0V9l-3-3',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    wrench: 'M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 0-2-2z',
    bag: 'M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2',
    basket: 'M4 10h16l-2 10H6zM8 10l3-6M16 10l-3-6M9 14v3M15 14v3',
    lamp: 'M8 3h8l3 8H5zM12 11v8M8 21h8',
    film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
    dumbbell: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
    bed: 'M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3H10v1M5 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    plane: 'M10 20l2-6-7-3 1-2 8 1 4-6 2 1-3 7 4 3-1 2-5-2-3 6z',
    coffee: 'M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2 2 0 0 1 0 4h-2M8 3v3M11 3v3M14 3v3',
    pizza: 'M12 3l9 16H3zM6 14c3 2 9 2 12 0M10 10h.01M14 14h.01M11 16h.01',
    wine: 'M8 3h8v5a4 4 0 0 1-8 0zM12 12v8M8 21h8',
    beer: 'M6 6h10v14H6zM16 9h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M9 10v6M13 10v6M6 6a3 3 0 0 1 5-2 3 3 0 0 1 5 2',
    cake: 'M4 12h16v8H4zM4 15c2 2 4 2 6 0s4-2 6 0 4 2 4 0M12 12V8M12 5v.01',
    music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    book: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
    game: 'M6 9h12a3 3 0 0 1 3 3l-1 5a2 2 0 0 1-3.5 1L15 16H9l-1.5 2A2 2 0 0 1 4 17l-1-5a3 3 0 0 1 3-3zM8 12v3M6.5 13.5h3M15 13h.01M17 14.5h.01',
    ticket: 'M3 8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3zM14 6v12',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
    paw: 'M12 13c-3 0-5 3-5 5a2 2 0 0 0 2 2c1 0 2-.5 3-.5s2 .5 3 .5a2 2 0 0 0 2-2c0-2-2-5-5-5zM3.9 10.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M16.9 10.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M7.4 6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M13.4 6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0',
    baby: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 11h.01M15 11h.01M10 15c1 1 3 1 4 0M12 4c-1 1-1 2 0 3',
    school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',
    briefcase: 'M4 7h16v12H4zM9 7V5h6v2M4 12h16',
    bus: 'M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2zM4 11h16M7 17v3M17 17v3M8 14h.01M16 14h.01',
    train: 'M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M9 14h.01M15 14h.01M8 21l2-3M16 21l-2-3',
    bike: 'M2.5 16a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M14.5 16a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M6 16l4-8h5l3 8M10 8l3 8M8 5h3M15 8l-1-3h2',
    shirt: 'M8 4l-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3c0 2-2 3-4 3S8 6 8 4z',
    scissors: 'M3 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M3 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M8.5 8.5L20 19M8.5 15.5L20 5',
    pill: 'M10 4l-6 6a4.2 4.2 0 0 0 6 6l6-6a4.2 4.2 0 0 0-6-6zM7 7l6 6',
    heartbeat: 'M3 12h4l2-4 4 8 2-4h6',
    tooth: 'M7 3c-3 0-4 3-3 6l2 10c.3 1.5 2 1.5 2.3 0L9 14h6l.7 5c.3 1.5 2 1.5 2.3 0l2-10c1-3 0-6-3-6-2 0-3 1-5 1S9 3 7 3z',
    wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    water: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
    flame: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z',
    tv: 'M3 6h18v12H3zM8 21h8M12 18v3',
    laptop: 'M5 5h14v10H5zM2 19h20l-2-4H4z',
    tag: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01',
    piggy: 'M5 11a7 6 0 0 1 12-3l3-1-1 3a6 6 0 0 1 1 3v2h-2l-1 3h-3v-2h-4v2H7l-1-3a6 6 0 0 1-1-4zM15 11h.01M2 10c0 2 1 3 3 3',
    chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
    umbrella: 'M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v7a2 2 0 0 1-4 0',
    leaf: 'M5 19c0-9 5-14 15-15-1 10-6 15-15 15zM5 19l8-8',
    church: 'M12 2v4M10 4h4M12 6l6 5v10H6V11zM10 21v-5h4v5',
    donate: 'M12 8c-1.5-2-5-1.5-5 1 0 2.5 5 5 5 5s5-2.5 5-5c0-2.5-3.5-3-5-1zM3 15l4 4h8l5-3-1-2-5 2H9',
    key: 'M4 15a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M11 12l8-8M16 7l3 3M14 9l2 2',
    pin: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    parking: 'M5 3h14v18H5zM10 17V7h3a3 3 0 0 1 0 6h-3',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
    cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-1 9z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    funnel: 'M3 5h18l-7 8.5V19l-4 2v-7.5z',
    sortIc: 'M4 7h10M4 12h7M4 17h4M17 6v12M14 15l3 3 3-3',
    grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
    copy: 'M9 9h11v11H9zM5 15V4h11',
    burger: 'M4 11a8 6 0 0 1 16 0zM3 14h18M5 17h14v1a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z',
    icecream: 'M7 10a5 5 0 0 1 10 0zM7 10l5 11 5-11',
    cart: 'M3 4h2l2.5 11h10.5l2-8H6.3M7.5 19.5a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0M15.5 19.5a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0',
    glasses: 'M3.0 14a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M14.0 14a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M10 14h4M3 14l2-6M21 14l-2-6',
    headphones: 'M4 16v-4a8 8 0 0 1 16 0v4M4 15h3v6H4zM17 15h3v6h-3z',
    hammer: 'M14 4l6 6-3 3-6-6zM12 8L3 17l3 3 9-9',
    brush: 'M19 3l2 2-9 9-2-2zM10 12l-3 3c-2 0-3 1.5-3 3.5 0 1-.5 2-1.5 2.5 4 0 7.5-1 7.5-5l2-2',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1 2 1 2.5h6c0-.5 0-1.5 1-2.5A6 6 0 0 0 12 3z',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6',
    plant: 'M12 21v-9M12 12c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2-5-6-5 0 3 2 5 6 5zM7 21h10',
    coin: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M15 9c-.5-1-1.7-1.5-3-1.5-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3-1.6M12 6v1.5M12 16.5V18',
    gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l3 18M15 3l-3 18',
    baguette: 'M5 19L19 5a2.5 2.5 0 0 1 0 3.5L8.5 19a2.5 2.5 0 0 1-3.5 0zM9 13l2 2M12 10l2 2M15 7l2 2',
    cocktail: 'M4 5h16l-8 8zM12 13v8M8 21h8M14 9l4-6',
    bubbletea: 'M6 8h12l-1.6 12a1.5 1.5 0 0 1-1.5 1.3H9.1a1.5 1.5 0 0 1-1.5-1.3zM5 8h14M7 8a5 4 0 0 1 10 0M13 2l-1 6M9.4 17a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M13.4 17a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M11.4 15a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    egg: 'M12 3c4 0 5 3 7 5s2 7-2 9-4 4-8 2-6-4-5-8 4-8 8-8zM8 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
    noodles: 'M3 11h18a9 7 0 0 1-18 0zM9 21h6M7 11c1-4 4-6 8-6M11 11c1-3 3-4 6-4M15 3l6 4',
    apple: 'M12 8c-2-1.5-7-1.5-7 4.5 0 4 3 8.5 5 8.5 1 0 1.3-.5 2-.5s1 .5 2 .5c2 0 5-4.5 5-8.5 0-6-5-6-7-4.5zM12 8c0-2 1-4 3-5',
    carrot: 'M4 20c3-1 8-5 11-9a3 3 0 0 0-4-4C8 10 5 15 4 20zM14 8l2-4M15 10l5-1M8 13l2 1M6 16l2 1',
    cookie: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M8.4 9a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M13.4 8a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M14.9 13a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M9.4 15.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M11.4 12a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    donut: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M7 8l1 1M16 6.5l-1 1M17.5 14l-1-.5M8 16.5l1-1',
    popcorn: 'M6 10h12l-2 11H8zM10 10l.5 11M14 10l-.5 11M6 10a2.5 2.5 0 0 1 1.5-4.5 3 3 0 0 1 5-1.5 3 3 0 0 1 4.5 1.5A2.5 2.5 0 0 1 18 10',
    candy: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M9.2 9.2L4 6l1 4.5L3.5 13l5.7-1M14.8 14.8L20 18l-1-4.5 1.5-2.5-5.7 1',
    fish: 'M2 7l4 5-4 5M6 12c2-4 6-6 9-6 3 0 6 3 7 6-1 3-4 6-7 6-3 0-7-2-9-6zM16.4 11a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    drumstick: 'M14 3a6 6 0 0 1 4 10.5c-2 2-5 2-7 1l-3 3a2 2 0 1 1-2.5 2.5 2 2 0 1 1-2.5-2.5 2 2 0 1 1 2.5-2.5l3-3c-1-2-1-5 1-7a6 6 0 0 1 4.5-2z',
    milk: 'M8 8l2-4h4l2 4v13H8zM8 8h8M10 4V2h4v2M8 13h8',
    laundry: 'M5 3h14v18H5zM5 7h14M7.4 5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M10.4 5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M8 14a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
    faucet: 'M3 10h7V7h6a4 4 0 0 1 4 4v2h-4v-2h-2v3H3zM10 7V4M7 4h6M17.4 17a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M17.4 20.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
    spray: 'M8 10h7v11H8zM9 10V6h5v4M14 7l3-2.5M9 6l-1-3h5M18 4h2M18 7l2 1M8 15h7',
    fan: 'M10.4 10a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M12 8.4C11.5 4 9 2.5 7.5 3.5S8 8 10.4 9.6M13.6 10c4.4.5 6 3 5 4.5s-4.5-1-5.6-3.4M11 11.4c-2.5 3.5-5 4-5.8 2.6S7.5 10 10.4 9.8M12 11.6V20M8 21h8',
    lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
    boat: 'M3 16h18l-3 5H6zM12 3v12M12 4l7 11h-7M11 7l-5 8h5',
    taxi: 'M3 14l2-5h14l2 5v4h-3M3 14v4h3M3 14h18M10 9V6h4v3M6.0 18a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0M15.0 18a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0',
    moto: 'M2 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M16 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M5 16l4-6h5l2.5 6M14 10l2-4h3M9 10L7 7H4',
    evcharge: 'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M2 21h14M10 7l-3 4h3l-2 4M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-2-2',
    tire: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M8.5 12a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21',
    palm: 'M11 21c0-6 1.5-10 4-13M15 8c-2-3-6-3-8-1M15 8c1-3 5-4 7-2M15 8c3 0 6 2 6 5M15 8c-3 1-5 4-5 7M4 21h16',
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
    tent: 'M3 20L12 4l9 16zM9 20l3-6 3 6',
    dress: 'M9 3h6l-1 4 4 14H6l4-14zM10 7h4',
    heels: 'M3 17c0-1.5 1-2 2.5-2H9l3.5-5.5C14 7.5 16 7 18 7.5c2 .5 3 2 3 4V17H3zM18 17l-1 4',
    sneaker: 'M3 16V9l4 1 3-4 4 4 7 3v3H3zM3 19h18M10 10l1 2M12.5 9l1 2',
    cap: 'M4 15a8 8 0 0 1 16 0zM12 7V6M3 15h18l-2 3H5zM12 7v8',
    watch: 'M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M9 6.6L10 3h4l1 3.6M9 17.4l1 3.6h4l1-3.6M12 9v3l2 1.5',
    package: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4',
    lipstick: 'M9 21h6V11H9zM10 11V6l4-3v8M8 15h8',
    eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
    cat: 'M5 3l3.5 4h7L19 3v10a7 7 0 0 1-14 0zM11 16h2M8.4 12a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M14.4 12a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    dog: 'M8 5H5l-1 6 3 1M16 5h3l1 6-3 1M7 7c0-2 2-3 5-3s5 1 5 3v6a5 5 0 0 1-10 0zM11 15h2M9.4 10.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M13.4 10.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    family: 'M5 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M14.5 8.5a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0M3 21v-3a5 5 0 0 1 10 0v3M14 21v-2a3.5 3.5 0 0 1 7 0v2',
    teddy: 'M6 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M4.0 6.5a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0M15.0 6.5a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0M11 16.5h2M9.4 13a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M13.4 13a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    balloon: 'M12 3a6 6 0 0 1 6 6c0 4-3 7-6 7s-6-3-6-7a6 6 0 0 1 6-6zM11 16h2l-1 2M12 18c-1.5 2 1.5 2 0 4',
    gavel: 'M8 8l5-5 5 5-5 5zM10.5 10.5L3 18l2 2 7.5-7.5M13 21h8',
    flower: 'M9 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M13 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M9 14a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M5 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M12 17v5M12 20c-2-.5-3.5-1.5-4.5-3',
    tree: 'M12 22v-6M12 16c-4 0-7-2-7-6 0-3 2-4 3-4 0-2 2-4 4-4s4 2 4 4c1 0 3 1 3 4 0 4-3 6-7 6z',
    cash: 'M2 6h20v12H2zM6 6a4 4 0 0 1-4 4M18 6a4 4 0 0 0 4 4M6 18a4 4 0 0 0-4-4M18 18a4 4 0 0 1 4-4M9.5 12a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0',
    moneybag: 'M9 3h6l-2 4h-2zM11 7C6 9 4 13 4 16a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5c0-3-2-7-7-9M14 12.5c-.5-1-3.5-1-3.5.5s3.5 1 3.5 2.5-3 1.5-3.5.5M12.3 10.5v1M12.3 17.5v1',
    calculator: 'M6 3h12v18H6zM8 6h8v4H8zM8.4 14a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M11.4 14a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M14.4 14a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M8.4 17.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M11.4 17.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M14.4 17.5a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    safe: 'M4 4h16v15H4zM6 19v2M18 19v2M16.5 9v5M7 11.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
    guitar: 'M19 3l2 2-6 6M14.5 9.5a3 3 0 0 0-4-1L7 9a4 4 0 0 0-3 6c1 3 4 5 6 5a4 4 0 0 0 4-3l1-3.5a3 3 0 0 0-.5-3M8.5 14a1.5 1.5 0 1 0 3.0 0a1.5 1.5 0 1 0 -3.0 0',
    mic: 'M9 3h6v10a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8',
    dice: 'M4 4h16v16H4zM7.4 8a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M15.4 8a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M11.4 12a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M7.4 16a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M15.4 16a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    cards: 'M9 3h10v15H9zM9 6L4 7.5l3.5 13L13 19M14 7c-1 1.5-2.5 2.5-2.5 4a2.5 2.5 0 0 0 5 0c0-1.5-1.5-2.5-2.5-4zM14 13.5V15',
    chess: 'M7 21h10M8 18h8M9 18l1-8h4l1 8M8 10h8M8 10V5h2v2h1.5V5h1v2H14V5h2v5',
    ball: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M3.5 9c4 1 8 0 11-6M20.5 15c-4-1-8 0-11 6',
    golf: 'M6 21V3l9 3-9 3M3 21h11M16 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    yarn: 'M4 13a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M5 10c4 0 9 3 11 8M7 7.5c4 1 8.5 5.5 10 10M14 6.8C10 9 7 14 7 19M17 3l-4 7M20 5l-5 7',
    clock: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l3 2',
    masks: 'M3 3h9v6a4.5 4.5 0 0 1-9 0zM5.5 10c1 1 3 1 4 0M12 8h9v7a4.5 4.5 0 0 1-9 0M14.5 17c1-1 3-1 4 0M5.4 6a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M8.4 6a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M14.4 12a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0M17.4 12a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    pencil: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4',
    plus: 'M12 5v14M5 12h14',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    transfer: 'M4 8h14l-3-3M20 16H6l3 3',
    adjust: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.3-2.5 4M12 17.2v.1',
    chevDown: 'M6 9l6 6 6-6', chevUp: 'M6 15l6-6 6 6', chevRight: 'M9 6l6 6-6 6', back: 'M19 12H5M11 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18',
    cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', repeat: 'M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5',
    navHome: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', navSum: 'M12 3v9h9M21 12A9 9 0 1 1 12 3', navTx: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', navMore: 'M5 12h.01M12 12h.01M19 12h.01',
    palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-2 3-5a9 9 0 0 0-9-7zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
    wallet: 'M3 7h18v12H3zM3 7l2-3h14l2 3M16 13h2', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', check: 'M5 12l4 4 10-10M4 20h16',
    sync: 'M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5', download: 'M12 4v11M7 10l5 5 5-5M5 20h14', budget: 'M12 3v9h9M21 12A9 9 0 1 1 12 3'
  };
  const ICON_GROUPS = [
    ['Food & drink', ['food', 'coffee', 'pizza', 'wine', 'beer', 'cake', 'basket', 'burger', 'icecream', 'baguette', 'cocktail', 'bubbletea', 'egg', 'noodles', 'apple', 'carrot', 'cookie', 'donut', 'popcorn', 'candy', 'fish', 'drumstick', 'milk']],
    ['Home & bills', ['home', 'bills', 'phone', 'wifi', 'bolt', 'water', 'flame', 'tv', 'lamp', 'bed', 'key', 'wrench', 'bulb', 'hammer', 'mail', 'laundry', 'trash', 'faucet', 'plug', 'spray', 'fan', 'lock']],
    ['Travel', ['car', 'gas', 'parking', 'transit', 'bus', 'train', 'bike', 'plane', 'travel', 'pin', 'boat', 'taxi', 'moto', 'evcharge', 'tire', 'palm', 'map', 'tent']],
    ['Shopping', ['shopping', 'bag', 'shirt', 'tag', 'gifts', 'laptop', 'cart', 'glasses', 'gem', 'dress', 'heels', 'sneaker', 'cap', 'watch', 'package']],
    ['Health & beauty', ['medical', 'pill', 'heartbeat', 'tooth', 'dumbbell', 'beauty', 'scissors', 'lipstick', 'eye']],
    ['Family & life', ['baby', 'paw', 'school', 'briefcase', 'church', 'donate', 'plant', 'cat', 'dog', 'family', 'teddy', 'balloon', 'gavel', 'flower', 'tree']],
    ['Money', ['income', 'bank', 'card', 'piggy', 'chart', 'shield', 'coin', 'wallet', 'cash', 'moneybag', 'calculator', 'safe']],
    ['Miscellaneous', ['rec', 'film', 'music', 'game', 'ticket', 'camera', 'book', 'star', 'sun', 'cloud', 'umbrella', 'leaf', 'headphones', 'brush', 'trophy', 'cal', 'guitar', 'mic', 'dice', 'cards', 'chess', 'ball', 'golf', 'palette', 'yarn', 'clock', 'masks']],
  ];
  const ICON_CHOICES = ICON_GROUPS.flatMap((g) => g[1]);
  // tile colours, grouped by colour family (4 shades each, light to dark)
  const COLOR_FAMILIES = [['#D46A8C', '#A94B69', '#8C5A6E', '#6D1D3B'], ['#C65A4E', '#A3423F', '#8E3434', '#6E2A2A'], ['#D9823B', '#B5651D', '#9A5420', '#7A4220'], ['#A07850', '#8A6642', '#6A5A3C', '#4E3B2A'], ['#C9A227', '#B08A1E', '#957418', '#7A5F14'], ['#7E9A3A', '#64852F', '#4B6B2E', '#3A5424'], ['#4E9A62', '#3E7A4E', '#3C7A5C', '#2D5E3E'], ['#3E9A90', '#2E7A72', '#256660', '#1C504C'], ['#4F86C6', '#2F5F95', '#24497A', '#46606C'], ['#5560A8', '#2C3E7A', '#3D3A8C', '#23295A'], ['#8E62C4', '#6B3FA0', '#563383', '#3F2563'], ['#8A8590', '#5C5960', '#4A4750', '#34323A']];
  const COLOR_CHOICES = COLOR_FAMILIES.flat();
  // per-icon viewBox so every glyph sits centred in its tile without clipping
  const ICON_VB = {"beauty": "0.0 -2.0 24 24", "car": "0.0 1.75 24 24", "food": "-1.0 0.0 24 24", "gifts": "0.0 0.68 24 24", "rec": "0.0 1.07 24 24", "shopping": "0.0 1.0 24 24", "star": "-0.0 -0.55 24 24", "wrench": "1.0 1.0 24 24", "plane": "1.0 0.5 24 24", "pizza": "0.0 -1.0 24 24", "beer": "1.0 -0.39 24 24", "game": "0.0 1.85 24 24", "ticket": "-1.0 0.0 24 24", "school": "0.0 -1.25 24 24", "pill": "-2.0 -2.0 24 24", "flame": "0.0 -1.5 24 24", "tv": "0.0 1.5 24 24", "piggy": "-1.0 0.05 24 24", "donate": "-0.5 0.88 24 24", "check": "0.0 1.0 24 24", "burger": "0.0 1.0 24 24", "icecream": "0.0 1.0 24 24", "glasses": "0.0 0.75 24 24", "plant": "0.5 1.0 24 24", "egg": "0.03 -0.59 24 24", "drumstick": "-1.19 0.21 24 24", "faucet": "-0.5 0.55 24 24", "spray": "2.0 0.0 24 24", "taxi": "0.0 0.75 24 24", "palm": "1.0 0.98 24 24", "heels": "0.0 2.16 24 24", "dog": "0.0 -1.0 24 24", "chess": "0.0 1.0 24 24", "masks": "0.0 -0.75 24 24"};
  const svg = (name, size = 22, color = 'currentColor', sw = 2) => `<svg width="${size}" height="${size}" viewBox="${ICON_VB[name] || '0 0 24 24'}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name] || ICONS.star}"></path></svg>`;

  // ---------- UI state ----------
  const ui = { tab: 'transactions', stack: [], month: null, paysOpen: true, futureOpen: true, pastOpen: true, sheet: null, form: null, toast: null };
  let TODAY;

  let undoFn = null;
  function toast(msg, undo) {
    ui.toast = msg; undoFn = undo || null; render();
    clearTimeout(toast.t); toast.t = setTimeout(() => { ui.toast = null; undoFn = null; render(); }, undo ? 5000 : 1800);
  }
  // Use browser history (so Android's back button works) only when the app is the whole page, not inside a preview frame.
  const useHistory = (() => { try { return window.top === window.self; } catch (e) { return false; } })();
  const push = (screen) => { ui.stack.push(screen); if (useHistory) history.pushState({ d: ui.stack.length }, ''); ui.sheet = null; render(); window.scrollTo(0, 0); };
  const pop = () => { if (ui.sheet) { ui.sheet = null; render(); return; } if (ui.stack.length) { ui.stack.pop(); render(); } };
  window.addEventListener('popstate', () => { if (ui.sheet) { ui.sheet = null; render(); history.pushState({}, ''); return; } if (ui.stack.length) { ui.stack.pop(); render(); } });
  const goBack = () => { if (!ui.stack.length) return; if (useHistory) history.back(); else { ui.stack.pop(); render(); } };
  const leaveTo = (n) => { if (useHistory) history.go(-n); };
  // In-app confirm (browser confirm() is blocked in some frames).
  function ask(message, yesLabel, onYes, opts) { ui.sheet = { name: 'confirm', message, yesLabel, onYes, noLabel: opts && opts.noLabel, plain: !!(opts && opts.plain) }; render(); }

  // ---------- data actions ----------
  async function postDue() {
    const due = E.duePostings(S, TODAY);
    if (!due.length) return;
    due.forEach(({ rule, date }) => S.transactions.push({ ...rule.template, id: DB.uid(), date, ruleId: rule.id, counts: rule.counts || 'entry', createdAt: new Date().toISOString() }));
    await save('transactions');
  }
  const save = (t) => DBH.save(t).then(() => markDirty(t));

  // ---------- rendering ----------
  let lastScreenKey = '', lastSheetKey = '';
  // Remember where you are (tab, open screens, half-typed entry) so a pull-to-refresh lands you back in the same place.
  function saveNav() {
    try { sessionStorage.setItem('bt-nav', JSON.stringify({ tab: ui.tab, month: ui.month, stack: ui.stack, form: ui.form, sumPeriod: ui.sumPeriod, sumRange: ui.sumRange, sumWallet: ui.sumWallet, homeYear: ui.homeYear, txFilter: ui.txFilter, paysOpen: ui.paysOpen, futureOpen: ui.futureOpen, pastOpen: ui.pastOpen })); } catch (e) { /* storage unavailable */ }
  }
  function restoreNav() {
    try {
      const n = JSON.parse(sessionStorage.getItem('bt-nav') || 'null');
      if (!n) return false;
      if (TABS[n.tab]) ui.tab = n.tab;
      if (n.month) ui.month = clampMonth(n.month);
      ['sumPeriod', 'sumRange', 'sumWallet', 'paysOpen', 'futureOpen', 'pastOpen', 'homeYear', 'txFilter'].forEach((k) => { if (n[k] !== undefined) ui[k] = n[k]; });
      const stack = [];
      for (const sc of n.stack || []) {
        if (!sc || !SCREENS[sc.name]) break;
        if (sc.name === 'add' && !n.form) break;
        if ((sc.name === 'acct' || sc.name === 'wallet') && !S.wallets.some((w) => w.id === (sc.id || (sc.wallet && sc.wallet.id))) && !(sc.isNew)) break;
        stack.push(sc);
      }
      ui.stack = stack;
      if (stack.some((x) => x.name === 'add')) ui.form = n.form;
      if (useHistory) stack.forEach((x, i) => history.pushState({ d: i + 1 }, ''));
      return true;
    } catch (e) { return false; }
  }
  function render() {
    if (E.resetCache) E.resetCache();
    recurCache = {};
    if (S.settings && S.settings.savingsGoals && migrateGoals()) save('settings');
    { const tc = S.settings.typeColors || {}, st = document.documentElement.style; ['bank', 'savings', 'credit', 'loan'].forEach((t) => { if (tc[t]) st.setProperty('--' + t, tc[t]); else st.removeProperty('--' + t); }); }
    const top = ui.stack[ui.stack.length - 1];
    let html = '';
    try {
    if (top) html = SCREENS[top.name](top);
    else html = TABS[ui.tab]() + navBar() + `<button class="fab" data-act="add" aria-label="Add transaction">${svg('plus', 26, 'currentColor', 2.5)}</button>`;
    } catch (err) {
      console.error(err);
      html = `<section class="screen">${top ? header('Something went wrong') : '<h1>Something went wrong</h1>'}<div class="card"><p style="margin:0">This screen hit an error: <b>${esc(err && err.message)}</b></p><p class="muted small" style="margin:0">Close the app fully and reopen it. If an update just went out, refresh once so all files match. If it keeps happening, send Claude a screenshot of this.</p></div></section>` + (top ? '' : navBar());
    }
    if (ui.sheet) html += SHEETS[ui.sheet.name](ui.sheet);
    if (th().net === 'simple') html = html.replace(/▴ ?/g, '+').replace(/▾ ?/g, '−');
    if (window.BT_DEMO) html = `<div class="demobar">Sample data · pretending today is ${E.fmtDay(TODAY)}, ${TODAY.slice(0, 4)}</div>` + html;
    if (ui.toast) html += `<div class="toast ${undoFn ? 'withundo' : ''}" role="status"><span>${esc(ui.toast)}</span>${undoFn ? '<button data-act="undo">Undo</button>' : ''}</div>`;
    const prev = document.querySelector('.monthscroll');
    const keepX = prev ? prev.scrollLeft : null;
    $app().innerHTML = html;
    saveNav();
    { const key = (top ? top.name : ui.tab) + '|' + ui.stack.length, sk = ui.sheet ? ui.sheet.name : '';
      const a = $app(); a.classList.toggle('enter', key !== lastScreenKey); a.classList.toggle('sheetenter', !!sk && sk !== lastSheetKey);
      lastScreenKey = key; lastSheetKey = sk; }
    document.querySelectorAll('.hscroll:not(.monthscroll)').forEach((row) => {
      const on = row.querySelector('.chip.on');
      if (on && (on.offsetLeft < row.scrollLeft || on.offsetLeft + on.offsetWidth > row.scrollLeft + row.clientWidth)) row.scrollLeft = on.offsetLeft - 16;
    });
    const ms = document.querySelector('.monthscroll');
    if (ms) {
      const on = ms.querySelector('.on');
      if (keepX != null && !ui.recenter) ms.scrollLeft = keepX;
      else if (on) ms.scrollLeft = on.offsetLeft - (ms.clientWidth - on.offsetWidth) / 2;
      ui.recenter = false;
    }
  }
  function navBar() {
    const tabs = [['home', 'Home', 'navHome'], ['summary', 'Summary', 'navSum'], ['transactions', 'Transactions', 'navTx'], ['more', 'More', 'navMore']];
    return `<nav class="tabbar" aria-label="Main">${tabs.map(([k, l, i]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-v="${k}"><span class="pill">${svg(i)}</span>${l}</button>`).join('')}</nav>`;
  }
  // font size so a ring chart's middle amount stays inside the hole (86px across, text kept under ~74px)
  const ringFont = (txt) => Math.max(9, Math.min(16, Math.floor(74 / (String(txt).length * 0.6))));
  const header = (title, opts = {}) => `<div class="row"><button class="iconbtn" data-act="back" aria-label="Back">${svg('back')}</button><h1 style="font-size:26px" class="grow">${esc(title)}</h1>${opts.right || ''}</div>`;

  // ---------- tabs ----------
  const TABS = {
    home: renderHome,
    summary: renderSummary,
    transactions: renderTransactions,
    more: renderMore
  };

  function monthLabel(key) { const [y, m] = key.split('-').map(Number); return E.MONTHS[m - 1] + (y !== Number(TODAY.slice(0, 4)) ? ` ${y}` : ''); }

  function txView(t) {
    if (t.skipped) {
      const c = cat(t.category), sub = cat(t.sub);
      return `<button class="tx skippedtx" data-act="unskipAsk" data-id="${esc(t.id)}" aria-label="Skipped payment: ${esc(t.title || (c && c.name) || 'Recurring')}. Tap to undo the skip.">
        <span class="ic" style="background:var(--card2)">${svg((sub && sub.icon) || (c && c.icon) || 'transfer', 22, 'var(--muted)')}</span>
        <span class="grow" style="display:flex;flex-direction:column;gap:6px;min-width:0"><span class="row" style="gap:6px"><span class="name grow" style="text-decoration:line-through;color:var(--muted)">${esc(t.title || (sub && sub.name) || (c && c.name) || 'Recurring')}</span><span class="amt" style="color:var(--muted);text-decoration:line-through">${money(t.amount)}</span></span>
        <span class="row" style="gap:6px"><span class="ctag acct" style="background:var(--card2)">Skipped</span><span class="muted" style="font-size:13px">Tap to undo</span></span></span></button>`;
    }
    const c = cat(t.category), sub = cat(t.sub);
    let icon = c ? (sub && sub.icon) || c.icon : 'transfer', bg = c ? c.color : '#5C5960';
    let name = t.title || (sub && sub.name) || (c && c.name) || 'Transfer';
    let amt, color, category;
    const a = Number(t.amount) || 0;
    if (t.type === 'income') { amt = '+' + money(a); color = 'var(--green)'; category = c ? c.name + (sub ? ': ' + sub.name : '') : 'Income'; }
    else if (t.type === 'expense') { amt = '−' + money(a); color = 'var(--red)'; category = c ? c.name + (sub ? ': ' + sub.name : '') : 'Expense'; }
    else if (t.type === 'adjustment') { icon = 'adjust'; bg = '#5C5960'; name = t.title || 'Balance correction'; amt = (a < 0 ? '−' : '+') + money(a); color = 'var(--muted)'; category = 'Correct balance'; }
    else {
      icon = 'transfer'; bg = '#5C5960';
      const cls = E.classify(S, t);
      if (cls.savings > 0) { amt = '−' + money(a); color = 'var(--pink)'; category = 'Savings transfer'; }
      else if (cls.savings < 0) { amt = '+' + money(a); color = 'var(--green)'; category = 'Savings withdrawal'; }
      else if (cls.debt) { const base = (wallet(t.toWallet) || {}).type === 'loan' ? 'Loan payment' : 'Card payment'; amt = '−' + money(a); color = 'var(--red)'; category = cls.debt < a - 0.004 ? `${base} · ${money(cls.debt)} carried over` : base; }
      else { amt = money(a); color = 'var(--muted)'; const tt = (wallet(t.toWallet) || {}).type; category = tt === 'credit' ? 'Card payment' : tt === 'loan' ? 'Loan payment' : 'Transfer'; }
      name = t.title || (cls.savings < 0 ? 'From ' + (t.wallet || '').replace(/^\[.*?\]\s*/, '')   : (cls.savings || cls.debt) ? 'To ' + (t.toWallet || '').replace(/^\[.*?\]\s*/, '') : 'Transfer');
    }
    const TYPE_HEX = { bank: '#B8B2B9', savings: '#8FD9A0', credit: '#7FB2F0', loan: '#F2A65A' };
    const acctTag = (name) => { const hex = TYPE_HEX[(wallet(name) || {}).type] || '#B8B2B9'; return `<span class="ctag acct" style="background:${hex}45">${esc(name)}</span>`; };
    const walletTags = t.type === 'transfer' ? `${acctTag(t.wallet)}<span class="muted" aria-label="to">→</span>${acctTag(t.toWallet)}` : acctTag(t.wallet);
    const catBg = t.type === 'transfer' || t.type === 'adjustment' ? '#4A4750' : c ? c.color : '#4A4750';
    const acts = `<button class="act-more" data-act="txMore" data-id="${esc(t.id)}" aria-label="More">${svg('navMore', 24, '#fff', 3)}</button><button class="act-del" data-act="txDelete" data-id="${esc(t.id)}" aria-label="Delete">${svg('trash', 22, '#fff')}</button>`;
    const tagChips = (t.tags || []).map((g) => `<span class="ctag acct" style="background:var(--card2)">#${esc(g)}</span>`).join('');
    if (th().layout === 'compact') return `<div class="swipe" data-id="${esc(t.id)}"><div class="acts l">${acts}</div><div class="acts r">${acts}</div><button class="tx compact" data-act="${t.projected ? 'occ' : 'edit'}" data-id="${esc(t.id)}">
      <span class="ic" style="background:${bg};width:38px;height:38px">${svg(icon, 18, '#fff')}</span>
      <span class="grow" style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="row" style="gap:6px">${t.ruleId ? svg('repeat', 14, 'var(--pink)', 2.2) : ''}<span class="name grow" style="font-size:16px">${esc(name)}</span><span class="amt" style="color:${color};font-size:16px">${amt}</span></span>
      <span class="muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(category)} · ${esc(t.type === 'transfer' ? shortName(t.wallet) + ' → ' + shortName(t.toWallet) : t.wallet)}${(t.tags || []).map((g) => ' · #' + esc(g)).join('')}</span></span></button></div>`;
    return `<div class="swipe" data-id="${esc(t.id)}"><div class="acts l">${acts}</div><div class="acts r">${acts}</div><button class="tx" data-act="${t.projected ? 'occ' : 'edit'}" data-id="${esc(t.id)}">
      <span class="ic" style="background:${bg}">${svg(icon, 22, '#fff')}</span>
      <span class="grow" style="display:flex;flex-direction:column;gap:6px">
        <span class="row" style="gap:6px">${t.ruleId ? `<span role="img" aria-label="Recurring">${svg('repeat', 16, 'var(--pink)', 2.2)}</span>` : ''}<span class="name grow">${esc(name)}</span><span class="amt" style="color:${color}">${amt}</span></span>
        ${t.note ? `<span class="muted" style="font-size:13px">${esc(t.note)}</span>` : ''}
        <span class="row" style="flex-wrap:wrap;gap:6px;row-gap:6px">${walletTags}<span class="ctag" style="background:${catBg}B3">${t.type === 'income' || t.type === 'expense' ? svg(icon, 14, '#fff') : ''}${esc(category)}</span>${tagChips}</span>
      </span></button></div>`;
  }
  // net effect of a set of entries on money left: income +, spending −, savings and carryover paid −
  const netOf = (rows) => rows.reduce((s, t) => s + (t.skipped ? 0 : t.type === 'income' ? +t.amount : t.type === 'expense' ? -t.amount : t.type === 'transfer' ? (() => { const k = E.classify(S, t); return -k.savings - k.debt; })() : 0), 0);
  // Upcoming: one row with the count and total; tap to see each one (soonest first) as a short line
  function upcomingBlock(future) {
    const n = future.filter((t) => !t.skipped).length, net = netOf(future), open = !!ui.upListOpen;
    const line = (t) => { const c = cat(t.category), sub = cat(t.sub), a = Number(t.amount) || 0;
      const name = t.title || (sub && sub.name) || (c && c.name) || (t.type === 'transfer' ? 'To ' + shortName(t.toWallet) : 'Transfer');
      const sign = t.type === 'income' ? '+' : t.type === 'expense' ? '−' : (() => { const k = E.classify(S, t); return k.savings < 0 ? '+' : k.savings > 0 || k.debt ? '−' : ''; })();
      const col = t.skipped ? 'var(--muted)' : sign === '+' ? 'var(--green)' : sign === '−' ? 'var(--red)' : 'var(--muted)';
      return `<button class="upline${t.skipped ? ' skip' : ''}" data-act="${t.skipped ? 'unskipAsk' : t.projected ? 'occ' : 'edit'}" data-id="${esc(t.id)}"><span class="muted">${E.fmtDay(t.date)}</span><span class="grow">${esc(name)}${t.skipped ? ' · skipped' : ''}</span><span style="color:${col}">${sign}${money(a)}</span></button>`; };
    return `<div class="upblock${open ? ' open' : ''}"><button class="collapse" data-act="toggleUpList" aria-expanded="${open}"><span>Upcoming · ${n}</span><span class="row" style="gap:10px">${net ? `<span class="${net < 0 ? 'red' : 'green'}">${net < 0 ? '−' : '+'}${money(net)}</span>` : ''}${svg(open ? 'chevUp' : 'chevDown', 18, 'currentColor', 2.5)}</span></button>
      ${open ? `<div class="uplist">${future.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map(line).join('')}</div>` : ''}</div>`;
  }
  function dayGroups(list, pays) {
    const byDay = {};
    list.forEach((t) => { (byDay[t.date] = byDay[t.date] || []).push(t); });
    return Object.keys(byDay).sort().reverse().map((d) => {
      const rows = byDay[d];
      const net = netOf(rows);
      const pay = pays.find((p) => d >= p.start && d <= p.end);
      const label = (d === TODAY ? 'Today, ' : '') + E.fmtDay(d) + (d > TODAY && pay ? ` · ${pay.label}` : '');
      return `<div style="display:flex;flex-direction:column;gap:6px"><div class="dayhead${d === TODAY ? ' today' : ''}"><span>${label}</span>${d === TODAY ? '<span class="tline"></span>' : ''}<span>${net ? (net < 0 ? '−' : '+') + money(net) : ''}</span></div>${rows.map(txView).join('')}</div>`;
    }).join('');
  }

  function renderTransactions() {
    const H = hs();
    const bm = E.budgetMonth(S.schedule, ui.month, H);
    const list = E.transactionsInRange(S, bm.start, bm.end);
    const mt = E.totals(S, bm.start, bm.end, TODAY);
    const pays = bm.pays.map((p) => ({ ...p, t: E.totals(S, p.start, p.end, TODAY) }));
    // skipped upcoming payments stay visible (faded) so they can be brought back
    const skipped = S.skips.filter((k) => k.date > TODAY && k.date >= bm.start && k.date <= bm.end).map((k) => { const r = S.rules.find((x) => x.id === k.ruleId); return r && r.active !== false ? { ...r.template, id: `skip:${r.id}|${k.date}`, date: k.date, ruleId: r.id, skipped: true } : null; }).filter(Boolean);
    const tf = ui.txFilter || {}, fc = tf.cats || [], fa = tf.accts || [], filtering = fc.length + fa.length > 0;
    const keep = (t) => (!fc.length || fc.some((id) => id === 'transfer' ? t.type === 'transfer' : (t.category === id || (cat(t.category) || {}).parent === id))) && (!fa.length || fa.includes(t.wallet) || (t.toWallet && fa.includes(t.toWallet)));
    const shown = filtering ? list.filter(keep) : list;
    const future = shown.filter((t) => t.date > TODAY).concat(filtering ? skipped.filter(keep) : skipped), todayTx = shown.filter((t) => t.date === TODAY), past = shown.filter((t) => t.date < TODAY);
    const ft = filtering ? shown.filter((t) => E.countsNow(t, TODAY)).reduce((z, t) => { const a = Number(t.amount) || 0; if (t.type === 'income') z.i += a; else if (t.type === 'expense') z.o += a; return z; }, { i: 0, o: 0 }) : null;
    const first = E.monthKeyFor(S.schedule, S.settings.startDate, H);
    const keys = []; for (let k = first; k <= E.shiftKey(ui.month > first ? ui.month : first, 12); k = E.shiftKey(k, 1)) keys.push(k);
    return `<section class="screen">
      <div class="between"><h1>Transactions</h1><span class="row" style="gap:8px"><button class="iconbtn ${filtering ? 'fon' : ''}" data-act="txFilter" aria-label="Filter by category or account${filtering ? ' (on)' : ''}">${svg('funnel', 22)}${filtering ? `<span class="fbadge">${fc.length + fa.length}</span>` : ''}</button><button class="iconbtn" data-act="search" aria-label="Search transactions">${svg('search', 22)}</button></span></div>
      <div class="tabs hscroll monthscroll" role="tablist" aria-label="Month" style="margin:0 -16px;padding:0 16px">${keys.map((k) => (k.endsWith('-01') && k !== keys[0] ? `<span class="yearmark" aria-hidden="true">${k.slice(0, 4)}</span>` : '') + `<button role="tab" aria-selected="${k === ui.month}" aria-label="${E.MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}" class="${k === ui.month ? 'on' : ''}" data-act="month" data-v="${k}" style="flex:none;padding:0 18px">${E.MONTHS[Number(k.slice(5)) - 1]}</button>`).join('')}</div>
      ${filtering ? `<div class="hscroll row" style="gap:8px;margin:0 -16px;padding:0 16px">${fc.map((id) => `<button class="chip on" data-act="txFilterDrop" data-k="cats" data-v="${id}" aria-label="Remove filter ${id === 'transfer' ? 'Transfers' : esc((cat(id) || {}).name || '')}">${id === 'transfer' ? 'Transfers' : esc((cat(id) || {}).name || '?')} ✕</button>`).join('')}${fa.map((n) => `<button class="chip on" data-act="txFilterDrop" data-k="accts" data-v="${esc(n)}" aria-label="Remove filter ${esc(n)}">${esc(n)} ✕</button>`).join('')}<button class="chip" data-act="txFilterClear">Clear all</button></div>
      <div class="bar3" style="height:40px;align-items:center;font-size:15px;background:var(--card);border-radius:14px" aria-label="Filtered: income, expenses, net"><span class="green">▴ ${money(ft.i)}</span><span class="red">▾ ${money(ft.o)}</span><span>= ${ft.i - ft.o < 0 ? '−' : ''}${money(Math.abs(ft.i - ft.o))}</span></div>` : ''}
      <section style="background:var(--card);border-radius:14px;overflow:hidden">
        <button class="collapse" style="background:transparent;height:40px;color:var(--muted);font-size:13px;font-weight:700" data-act="togglePays" aria-expanded="${ui.paysOpen}" aria-label="Show Pay 1 and Pay 2">${E.fmtShort(bm.start)} – ${E.fmtShort(bm.end)}${svg(ui.paysOpen ? 'chevUp' : 'chevDown', 18, 'currentColor', 2.5)}</button>
        <div class="bar3" style="height:44px;align-items:center;font-size:16px" aria-label="Month: income, expenses, remaining"><span class="green">▴ ${money(mt.income)}</span><span class="red">▾ ${money(mt.out)}</span><span>= ${mt.remaining < 0 ? '−' : ''}${money(mt.remaining)}</span></div>
        ${mt.debt > 0.004 ? `<p class="muted" style="margin:-6px 0 6px;padding:0 16px;font-size:12px">Includes ${money(mt.debt)} carried over</p>` : ''}
        ${ui.paysOpen ? `<div style="display:flex;flex-direction:column;gap:8px;padding:0 8px 8px">${pays.map((p) => `
          <div style="background:var(--card2);border-radius:12px;padding:8px 6px 10px;display:flex;flex-direction:column;gap:6px">
            <div class="between" style="padding:0 8px;font-size:13px"><b>${p.label}</b><span style="color:var(--soft)">${E.fmtShort(p.start)} – ${E.fmtShort(p.end)}</span></div>
            <div class="bar3" style="font-size:16px"><span class="green">▴ ${money(p.t.income)}</span><span class="red">▾ ${money(p.t.out)}</span><span>= ${p.t.remaining < 0 ? '−' : ''}${money(p.t.remaining)}</span></div>
          </div>`).join('')}</div>` : ''}
      </section>
      ${future.length ? upcomingBlock(future) : ''}
      ${todayTx.length ? dayGroups(todayTx, pays) : TODAY >= bm.start && TODAY <= bm.end && past.length ? `<div class="dayhead today"><span>Today, ${E.fmtDay(TODAY)}</span><span class="tline"></span><span></span></div>` : ''}
      ${past.length ? dayGroups(past, pays) : (!future.length && !todayTx.length ? `<div class="empty">${filtering ? `No matching transactions in ${monthLabel(ui.month)}.` : `No transactions in ${monthLabel(ui.month)} yet.<br>Tap + to add one.`}</div>` : '')}
    </section>`;
  }

  // ---------- shared helpers for Home / Summary ----------
  const curMonthKey = () => clampMonth(E.monthKeyFor(S.schedule, TODAY, hs()));
  const monthName = (k) => E.MONTHS[Number(k.slice(5)) - 1];
  function monthChips(selected, act, noneOn) {
    const first = E.monthKeyFor(S.schedule, S.settings.startDate, hs());
    const keys = []; for (let k = first; k <= E.shiftKey(selected > first ? selected : first, 12); k = E.shiftKey(k, 1)) keys.push(k);
    return `<div class="tabs hscroll monthscroll" role="tablist" aria-label="Month" style="margin:0 -16px;padding:0 16px">${keys.map((k) => (k.endsWith('-01') && k !== keys[0] ? `<span class="yearmark" aria-hidden="true">${k.slice(0, 4)}</span>` : '') + `<button role="tab" aria-selected="${!noneOn && k === selected}" aria-label="${monthName(k)} ${k.slice(0, 4)}" class="${!noneOn && k === selected ? 'on' : ''}" data-act="${act}" data-v="${k}" style="flex:none;padding:0 18px">${monthName(k)}</button>`).join('')}</div>`;
  }
  const rng = (a, b) => { const x = E.fmtShort(a), y = E.fmtShort(b); return x.split(' ')[0] === y.split(' ')[0] ? `${x}–${y.split(' ')[1]}` : `${x}–${y}`; };
  const signed = (n) => (n < -0.004 ? '−' : '') + money(Math.abs(n));
  const pctOf = (a, b) => (b > 0 ? Math.round(a / b * 100) : 0);
  const bar = (pct, color, h = 8) => `<div class="pbar" style="height:${h}px"><div style="width:${Math.max(0, Math.min(100, pct))}%;background:${color}"></div></div>`;
  const budgetAmt = (id, mk) => { const b = E.budgetFor(S.budgets, id, mk); return b ? b.amount : 0; };
  // what recurring transactions put in a budget month: expense by category (parent and sub), income by category, savings by account
  let recurCache = {};
  function recurIn(mk) {
    if (recurCache[mk]) return recurCache[mk];
    const bm = E.budgetMonth(S.schedule, mk, hs());
    const list = E.transactionsInRange(S, bm.start, bm.end).filter((t) => t.ruleId && !t.deleted);
    const out = { cat: {}, inc: {}, sav: {}, list, total: 0 };
    const add = (o, k, a) => { if (k) o[k] = r2((o[k] || 0) + a); };
    list.forEach((t) => {
      const a = Number(t.amount) || 0, c = cat(t.category);
      const pid = c && c.parent ? c.parent : t.category, sid = t.sub || (c && c.parent ? t.category : null);
      if (t.type === 'expense') { add(out.cat, pid, a); add(out.cat, sid, a); out.total = r2(out.total + a); }
      else if (t.type === 'income') { add(out.inc, pid, a); if (sid) add(out.inc, sid, a); }
      else if (t.type === 'transfer') { const sv = E.classify(S, t).savings; if (sv > 0) add(out.sav, t.toWallet, sv); }
    });
    return (recurCache[mk] = out);
  }
  const recCat = (id, mk) => recurIn(mk).cat[id] || 0;
  // a category's budget = its recurring bills for the month (locked) + the extra you set
  const extraFor = (id, mk) => { const own = budgetAmt(id, mk); if (own) return own; const c = cat(id); if (c && c.parent) return 0; return r2(S.categories.filter((x) => x.parent === id).reduce((t, x) => t + budgetAmt(x.id, mk), 0)); };
  const catBudget = (id, mk) => r2(extraFor(id, mk) + recCat(id, mk));
  // income budgets are only what you type (recurring pay is shown beside it for comparison)
  // an income category's budget: what's typed, or (for a parent left blank) the total of its subcategories
  const incBudget = (id, mk) => { const own = budgetAmt(id, mk); if (own > 0) return own; const c = cat(id); return c && !c.parent ? r2(S.categories.filter((s) => s.parent === id).reduce((t, s) => t + budgetAmt(s.id, mk), 0)) : own; };
  const savW = () => S.wallets.filter((w) => w.type === 'savings');
  // registered account kinds; older accounts without a kind are guessed from their name
  const KINDS = [['regular', 'Regular'], ['tfsa', 'TFSA'], ['rrsp', 'RRSP'], ['fhsa', 'FHSA']];
  const KIND_LABEL = Object.fromEntries(KINDS);
  const GROUP_KINDS = { bank: [['chequing', 'Chequing'], ['other', 'Other']], savings: KINDS, credit: [['card', 'Credit card']], loan: [['loan', 'Loan'], ['loc', 'Line of credit'], ['mortgage', 'Mortgage']] };
  const GROUP_NAME = { bank: 'Bank', savings: 'Savings', credit: 'Credit', loan: 'Loan' };
  const walletKind = (w) => { if (!w || w.type !== 'savings') return null; if (w.kind) return w.kind; const n = String(w.name || ''); return /tfsa/i.test(n) ? 'tfsa' : /rrsp/i.test(n) ? 'rrsp' : /fhsa/i.test(n) ? 'fhsa' : 'regular'; };
  const inRoom = (w) => w.inRoom !== false && w.inRoom !== 'false';
  // contribution room is shared by every account of a kind; older per-account rooms are used until one is set
  const roomFor = (kind) => { const r = Number((S.settings.roomByKind || {})[kind]); if (r > 0) return r; return savW().filter((w) => walletKind(w) === kind && inRoom(w)).reduce((t, w) => t + (Number(w.room) || 0), 0); };
  const debtW = () => S.wallets.filter((w) => w.type === 'credit' || w.type === 'loan');
  const incCatsTop = () => S.categories.filter((c) => c.type === 'income' && !c.parent);
  // yearly savings goals live in settings: { [year]: { [walletId]: { mode: 'in' | 'end', amount } } }
  const yearGoal = (w, yr) => (((S.settings.savingsGoals || {})[yr] || {})[w.id]) || null;
  // A yearly goal's monthly amount. split: 'opt' = what's still needed ÷ budget months left (this one included),
  // 'even' = the year's total ÷ 12, 'manual' = the monthly amount typed in (manualAmt).
  const keyDiff = (a, b) => (Number(b.slice(0, 4)) * 12 + Number(b.slice(5))) - (Number(a.slice(0, 4)) * 12 + Number(a.slice(5)));
  const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtMonYr = (d) => d ? `${MON3[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : '';
  const fmtDate = (d) => d ? `${MON3[Number(d.slice(5, 7)) - 1]} ${Number(d.slice(8, 10))}, ${d.slice(0, 4)}` : '';
  const monthEndISO = (y, m) => { const dt = new Date(Date.UTC(y, m, 0)); return dt.toISOString().slice(0, 10); }; // m is 1-12
  // custom goals belong to the account (not a year): { amount, date, split, after, setAt }
  // the budget month a goal date falls in (a payday on the date itself starts the next month, so use the day before)
  const goalKey = (date) => E.monthKeyFor(S.schedule, E.addDays(date, -1), hs());
  const customGoal = (w, mk) => { const g = (S.settings.customGoals || {})[w.id]; return g && g.amount > 0 && g.date && (!g.setAt || !mk || mk >= g.setAt) ? g : null; };
  function migrateGoals() {
    const sg = S.settings.savingsGoals || {}; let changed = false;
    Object.keys(sg).forEach((yr) => Object.keys(sg[yr] || {}).forEach((wid) => { const g = sg[yr][wid]; if (g && g.mode === 'end') { S.settings.customGoals = S.settings.customGoals || {}; if (!S.settings.customGoals[wid]) S.settings.customGoals[wid] = { amount: g.amount, date: `${yr}-12-31`, split: g.split || 'opt', after: g.after || 'stop', setAt: `${yr}-01` }; delete sg[yr][wid]; changed = true; } }));
    return changed;
  }
  // a custom goal's monthly amount: what's needed ÷ budget months until the goal's date
  function customShare(w, mk, g, manualAmt) {
    const H = hs(), tk = goalKey(g.date);
    const mStart = E.budgetMonth(S.schedule, mk, H).start;
    const amount = g.amount > 0 ? g.amount : 0, split = g.split || 'opt';
    const have = E.balances(S, E.addDays(mStart, -1))[w.name] || 0;
    const monthsLeft = Math.max(0, keyDiff(mk, tk) + 1), past = monthsLeft === 0;
    const left = Math.max(0, amount - have), reached = amount > 0 && left <= 0.004;
    let share;
    if (!amount) share = 0;
    else if (split === 'manual') share = past && g.after !== 'keep' ? 0 : r2(manualAmt || 0);
    else if (reached || past) share = g.after === 'keep' ? r2(manualAmt || 0) : 0;
    else if (split === 'even') { const sk = g.setAt && g.setAt <= mk ? g.setAt : mk; const sb = E.balances(S, E.addDays(E.budgetMonth(S.schedule, sk, H).start, -1))[w.name] || 0; share = r2(Math.max(0, amount - sb) / Math.max(1, keyDiff(sk, tk) + 1)); }
    else share = r2(left / monthsLeft);
    return { share, have: r2(have), left: r2(left), monthsLeft, split, reached, past, after: g.after || 'stop', tk };
  }
  function yearShare(w, mk, g, manualAmt) {
    if (g && g.mode === 'custom') return customShare(w, mk, g, manualAmt);
    const H = hs(), yr = mk.slice(0, 4);
    const monthsLeft = 13 - Number(mk.slice(5));
    const mStart = E.budgetMonth(S.schedule, mk, H).start;
    const first = [`${yr}-01`, E.monthKeyFor(S.schedule, S.settings.startDate, H)].sort().pop();
    const ys = E.budgetMonth(S.schedule, first, H).start;
    const amount = g && g.amount > 0 ? g.amount : 0;
    let have = 0, yearStart = 0;
    if (g && g.mode === 'end') { have = E.balances(S, E.addDays(mStart, -1))[w.name] || 0; yearStart = E.balances(S, E.addDays(ys, -1))[w.name] || 0; }
    else if (ys < mStart) have = savingsByWallet(E.transactionsInRange(S, ys, E.addDays(mStart, -1)))[w.name] || 0;
    const left = Math.max(0, amount - have);
    const split = (g && g.split) || 'opt';
    const reached = amount > 0 && left <= 0.004;
    const share = !amount ? 0 : split === 'manual' ? r2(manualAmt || 0)
      : reached ? (g.after === 'keep' ? r2(manualAmt || 0) : 0)   // goal already met: stop, or keep a set monthly amount
      : split === 'even' ? r2(Math.max(0, amount - yearStart) / 12) : r2(left / monthsLeft);
    return { share, have: r2(have), left: r2(left), monthsLeft, split, reached, after: (g && g.after) || 'stop' };
  }
  const savingsBudget = (w, mk) => { const cg = customGoal(w, mk); if (cg) return customShare(w, mk, cg, budgetAmt('wallet:' + w.id, mk)).share; const g = yearGoal(w, mk.slice(0, 4)); return g && g.mode !== 'end' ? yearShare(w, mk, g, budgetAmt('wallet:' + w.id, mk)).share : budgetAmt('wallet:' + w.id, mk); };
  // spending money for a month = income budget − savings − debt payments (falls back to an older typed-in overall)
  function overallFor(mk) {
    const inc = incCatsTop().reduce((t, c) => t + incBudget(c.id, mk), 0);
    if (!inc) return budgetAmt('overall', mk);
    return r2(inc - savW().reduce((t, w) => t + savingsBudget(w, mk), 0) - debtW().reduce((t, w) => t + budgetAmt('debt:' + w.id, mk), 0));
  }
  // savings moves into each savings account for a range (bank → savings, the same rule Money remaining uses)
  function savingsByWallet(list) {
    const out = {};
    list.forEach((t) => { const c = E.classify(S, t); if (c.savings) { const k = c.savings > 0 ? t.toWallet : t.wallet; out[k] = (out[k] || 0) + c.savings; } });
    return out;
  }
  function netWorth() {
    const bal = E.balances(S, TODAY);
    const ws = S.wallets.filter((w) => w.inNetWorth);
    const total = ws.reduce((t, w) => t + (['credit', 'loan'].includes(w.type) ? -(bal[w.name] || 0) : (bal[w.name] || 0)), 0);
    return { total: Math.round(total * 100) / 100, ws };
  }

  // combo chart: actual as bars, budget as a shaded area, one point per budget month
  const kfmt = (n) => { const a = Math.abs(n); return a >= 1e5 ? '$' + Math.round(a / 1000) + 'k' : a >= 1000 ? '$' + (Math.round(a / 100) / 10).toString().replace(/\.0$/, '') + 'k' : '$' + Math.round(a); };
  function comboChart(pts, color, label) {
    const W = 320, Hh = 150, top = 18, base = 128, n = pts.length, slot = W / n;
    const max = Math.max(1, ...pts.map((p) => Math.max(p.a, p.b))) * 1.08;
    const y = (v) => base - (v / max) * (base - top);
    const cx = (i) => slot * i + slot / 2;
    const bw = Math.min(30, slot * 0.5);
    const hasB = pts.some((p) => p.b > 0);
    let area = '';
    if (hasB) {
      // budget as a stepped area: one shaded block per item, joined into a single outline
      const pad = slot * 0.08;
      area = pts.map((p, i) => p.b > 0 ? `<rect x="${(slot * i + pad).toFixed(1)}" y="${y(p.b).toFixed(1)}" width="${(slot - 2 * pad).toFixed(1)}" height="${(base - y(p.b)).toFixed(1)}" rx="6" fill="${color}" opacity=".16"></rect><line x1="${(slot * i + pad).toFixed(1)}" x2="${(slot * (i + 1) - pad).toFixed(1)}" y1="${y(p.b).toFixed(1)}" y2="${y(p.b).toFixed(1)}" stroke="${color}" stroke-width="1.5" stroke-dasharray="4 3"></line>` : '').join('');
    }
    const bars = pts.map((p, i) => { const yy = y(p.a); return `<rect x="${(cx(i) - bw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${(base - yy).toFixed(1)}" rx="4" fill="${color}"></rect><text x="${cx(i).toFixed(1)}" y="${(yy - 5).toFixed(1)}" text-anchor="middle" font-size="${n > 8 ? 8.5 : 10}" font-weight="800" fill="var(--text)">${p.a ? kfmt(p.a) : ''}</text><text x="${cx(i).toFixed(1)}" y="${base + 14}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted)">${n > 5 ? p.label.slice(0, 4) : p.label}</text>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="${esc(label)}: ${pts.map((p) => `${p.label} ${money(p.a)}${p.b ? ` of ${money(p.b)}` : ''}`).join(', ')}">${area}<line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="var(--card2)"></line>${bars}</svg>
      <div class="row muted" style="gap:14px;font-size:12px;justify-content:center"><span class="row" style="gap:6px"><span class="dot" style="width:10px;height:10px;border-radius:3px;background:${color}"></span>Actual</span>${hasB ? `<span class="row" style="gap:6px"><span style="width:14px;height:10px;border-radius:2px;background:${color};opacity:.3"></span>${label.startsWith('Savings') ? 'Goal' : 'Budget'}</span>` : ''}</div>`;
  }
  function renderHome() {
    // Home shows whole dollars (net worth keeps cents via signed())
    const money = (n) => '$' + Math.round(Math.abs(Number(n) || 0)).toLocaleString('en-CA');
    const H = hs(), mk = curMonthKey();
    // Home covers one budget year: the January to December budget months (by pay period) of the chosen year
    const startKey = E.monthKeyFor(S.schedule, S.settings.startDate, H);
    // years that have data: any saved transaction or budget, by budget year; this year is always listed
    const ys = new Set([mk.slice(0, 4)]);
    S.transactions.forEach((t) => { if (!t.deleted && t.date) ys.add(E.monthKeyFor(S.schedule, t.date, H).slice(0, 4)); });
    S.budgets.forEach((b) => { if (b.month && b.amount > 0) ys.add(b.month.slice(0, 4)); });
    const years = [...ys].filter((y) => y >= startKey.slice(0, 4)).sort().reverse();
    const yr = years.includes(ui.homeYear) ? ui.homeYear : mk.slice(0, 4);
    const firstKey = [`${yr}-01`, startKey].sort().pop();
    const lastKey = `${yr}-12`;
    const ytdStart = E.budgetMonth(S.schedule, firstKey, H).start, yearEnd = E.budgetMonth(S.schedule, lastKey, H).end;
    const until = yearEnd < TODAY ? yearEnd : TODAY;
    const keys = []; for (let k = firstKey; k <= lastKey; k = E.shiftKey(k, 1)) keys.push(k);
    const sumBudget = (id) => keys.reduce((t, k) => t + budgetAmt(id, k), 0);
    const real = E.transactionsInRange(S, ytdStart, until);
    const nw = netWorth();
    // income: received this year vs this year's income budgets, per category
    const incCats = S.categories.filter((c) => c.type === 'income' && !c.parent);
    const inc = incCats.map((c) => ({ label: c.name, a: real.filter((t) => t.type === 'income' && (t.category === c.id || (cat(t.category) || {}).parent === c.id)).reduce((x, t) => x + Number(t.amount), 0), b: sumBudget(c.id) }));
    const incA = inc.reduce((t, i) => t + i.a, 0), incB = inc.reduce((t, i) => t + i.b, 0);
    // savings: today's balance vs goal balance (balance when the year started + this year's goals), per account
    const now = E.balances(S, until), start = E.balances(S, E.addDays(ytdStart, -1));
    const savAcc = S.wallets.filter((w) => w.type === 'savings').map((w) => { return { w, label: w.name.replace(/^\[[^\]]+\]\s*/, ''), a: now[w.name] || 0, b: (() => { const cg = customGoal(w, keys[keys.length - 1]); if (cg) { const tk = goalKey(cg.date), lastK = keys[keys.length - 1]; if (tk <= lastK) return cg.amount; const sk = [keys[0], cg.setAt || keys[0]].sort().pop(); const sb = E.balances(S, E.addDays(E.budgetMonth(S.schedule, sk, H).start, -1))[w.name] || 0; return r2(sb + (cg.amount - sb) * (keyDiff(sk, lastK) + 1) / (keyDiff(sk, tk) + 1)); } const g = yearGoal(w, yr); if (g && g.mode !== 'end') return (start[w.name] || 0) + g.amount; return (start[w.name] || 0) + sumBudget('wallet:' + w.id); })(), note: (() => { const cg = customGoal(w, keys[keys.length - 1]); return cg && goalKey(cg.date) > keys[keys.length - 1] ? `On track by Dec for ${money(cg.amount)} by ${fmtMonYr(cg.date)}` : ''; })() }; });
    // TFSA, RRSP and FHSA accounts are grouped into one bar each; other savings accounts stay on their own
    const sav = [];
    savAcc.forEach((it) => {
      const kind = walletKind(it.w), key = ['tfsa', 'rrsp', 'fhsa'].includes(kind) ? KIND_LABEL[kind] : 'w:' + it.w.id;
      let g = sav.find((x) => x.key === key);
      if (!g) { g = { key, label: key.startsWith('w:') ? it.label : key, a: 0, b: 0, accts: [] }; sav.push(g); }
      g.a += it.a; g.b += it.b; g.accts.push(it);
    });
    sav.forEach((g) => { g.a = r2(g.a); g.b = r2(g.b); if (g.accts.length > 1) g.subs = g.accts.map((x) => ({ label: x.w.name, a: x.a, b: x.b })); });
    const savA = sav.reduce((t, i) => t + i.a, 0), savB = sav.reduce((t, i) => t + i.b, 0), savAB = sav.filter((i) => i.b).reduce((t, i) => t + i.a, 0);
    const ratio = (a, b) => `${money(a)} / ${b ? money(b) : '—'}${b ? ` <span class="muted">(${pctOf(a, b)}%)</span>` : ''}`;
    const breakdown = (items) => { const ta = items.reduce((t, i) => t + i.a, 0), tb = items.reduce((t, i) => t + i.b, 0); return `<div class="lines" style="font-size:13px;gap:4px;border-top:1px solid var(--line);padding-top:10px;color:var(--text)">${items.map((i) => `<span class="between"><span style="font-weight:700">${esc(i.label)}</span><span>${ratio(i.a, i.b)}</span></span>${i.note ? `<span class="muted" style="font-size:12px;margin-top:-2px">${i.note}</span>` : ''}${(i.subs || []).map((x) => `<span class="between muted" style="font-size:12px;padding-left:12px"><span>${esc(x.label)}</span><span>${ratio(x.a, x.b)}</span></span>`).join('')}`).join('')}
      <span class="between" style="border-top:1px solid var(--line);padding-top:6px;margin-top:2px;font-weight:800"><span>Total</span><span>${ratio(ta, tb)}</span></span></div>`; };
    // contribution room, calendar year to date
    const cy = TODAY.slice(0, 4);
    const ytd = E.transactionsInRange(S, `${cy}-01-01`, TODAY);
    const showRoom = yr === cy;
    const room = ['tfsa', 'rrsp', 'fhsa'].map((kind) => {
      const accts = savW().filter((w) => walletKind(w) === kind && inRoom(w));
      const names = new Set(accts.map((w) => w.name));
      // money moved in from outside the group; a move between two of your TFSAs isn't a new contribution
      const per = accts.map((w) => ({ w, a: ytd.filter((t) => t.type === 'transfer' && t.toWallet === w.name && !names.has(t.wallet)).reduce((x, t) => x + Number(t.amount), 0) }));
      return { kind, per, used: per.reduce((x, p) => x + p.a, 0), limit: roomFor(kind) };
    }).filter((r) => r.per.length && r.limit > 0);
    const line = (l, v) => `<span class="between"><span>${l}</span><span>${v}</span></span>`;
    return `<section class="screen">
      <div class="between"><h1>Home</h1><label class="yearpick"><span class="sr">Year</span><select data-homeyear="1" aria-label="Year">${years.map((y) => `<option value="${y}" ${y === yr ? 'selected' : ''}>${y}</option>`).join('')}</select>${svg('chevDown', 16, 'currentColor', 2.5)}</label></div>
      <p class="muted" style="margin:-6px 0 0;font-size:14px">Jan–Dec budget months: ${E.fmtShort(ytdStart)} – ${E.fmtShort(yearEnd)}${until < yearEnd ? ` · to ${E.fmtShort(until)}` : ''}</p>
      <section class="card" style="gap:4px" aria-label="Net worth">
        <div class="between"><h2 style="margin:0;font-size:14px;color:var(--muted)">Net Worth</h2><button class="linkbtn" data-act="nwPick">Choose accounts</button></div>
        <p style="margin:0;font-size:34px;font-weight:800" class="${nw.total < 0 ? 'red' : 'green'}">${signed(nw.total)}</p>
        <p class="muted" style="margin:0;font-size:13px">${nw.ws.length ? nw.ws.map((w) => esc(w.name)).join(' · ') : 'No accounts chosen yet'}</p>
      </section>
      <section class="card" style="gap:10px" aria-label="Income">
        <div style="display:flex;flex-direction:column;gap:2px"><h2 class="ctitle">Income</h2>
          <b class="green" style="font-size:26px">${money(incA)}</b>${incB ? `<span class="muted" style="font-size:13px">of ${money(incB)} goal · <b style="color:var(--text)">${pctOf(incA, incB)}%</b></span>` : ''}</div>
        ${comboChart(inc, 'var(--green)', 'Income')}
        ${breakdown(inc)}
      </section>
      <section class="card" style="gap:10px" aria-label="Savings">
        <div style="display:flex;flex-direction:column;gap:2px"><h2 class="ctitle">Savings</h2>
          <b style="color:var(--pink);font-size:26px">${money(savA)}</b>${savB ? `<span class="muted" style="font-size:13px">of ${money(savB)} goal · <b style="color:var(--text)">${pctOf(savA, savB)}%</b></span>` : ''}</div>
        ${comboChart(sav, 'var(--pink)', 'Savings')}
        ${breakdown(sav)}
      </section>
      ${showRoom ? `<section class="card" style="gap:10px" aria-label="Contribution room">
        <div class="between"><h2 class="ctitle" style="margin:0">${cy} Contribution Room</h2><button class="linkbtn" data-act="roomPick">Choose accounts</button></div>
        ${room.length ? room.map((r) => `<div style="display:flex;flex-direction:column;gap:4px"><div class="between" style="font-size:13px"><b>${KIND_LABEL[r.kind]}</b><span class="muted">${money(r.used)} of ${money(r.limit)} · <b style="color:var(--text)">${pctOf(r.used, r.limit)}%</b></span></div>${bar(pctOf(r.used, r.limit), 'var(--pink)')}<span class="muted" style="font-size:12px">${r.used > r.limit ? `<span class="red">${money(r.used - r.limit)} over</span>` : `${money(r.limit - r.used)} left`}</span>${r.per.length > 1 ? `<span class="muted" style="font-size:12px">${r.per.map((p) => `${esc(p.w.name)} ${money(p.a)}`).join(' · ')}</span>` : ''}</div>`).join('') : `<p class="muted small" style="margin:0">Set an account type (TFSA, RRSP or FHSA) and its contribution room in More → Accounts.</p>`}
      </section>` : ''}
    </section>`;
  }

  function sumTotals(list) {
    const z = { income: 0, recurring: 0, discretionary: 0, savings: 0, debt: 0 };
    list.forEach((t) => { const c = E.classify(S, t); Object.keys(z).forEach((k) => { z[k] += c[k]; }); });
    z.spend = z.recurring + z.discretionary + z.debt; z.out = z.spend + z.savings; z.remaining = z.income - z.out;
    Object.keys(z).forEach((k) => { z[k] = Math.round(z[k] * 100) / 100 + 0; });
    return z;
  }
  function summaryBudget(mk, list, mt) {
    const exp = list.filter((t) => t.type === 'expense');
    const spentIn = (id) => exp.filter((t) => { const c = cat(t.category); return t.category === id || t.sub === id || (c && c.parent === id); }).reduce((x, t) => x + Number(t.amount), 0);
    const subSpent = (sid) => exp.filter((t) => t.sub === sid || t.category === sid).reduce((x, t) => x + Number(t.amount), 0);
    const overall = Math.max(0, overallFor(mk));
    const prog = (spent, budget, big) => {
      const over = spent > budget + 0.004, pc = pctOf(spent, budget);
      return `${bar(pc, over ? 'var(--red)' : 'var(--pink)', big ? 10 : 8)}<div class="between muted" style="font-size:12px"><span>${money(spent)} of ${money(budget)} · ${pc}%</span>${over ? `<span class="red">${money(spent - budget)} over</span>` : `<span>${money(budget - spent)} left</span>`}</div>`;
    };
    const parents = S.categories.filter((c) => c.type === 'expense' && !c.parent);
    const budgeted = parents.filter((p) => catBudget(p.id, mk) > 0);
    const unb = parents.filter((p) => !catBudget(p.id, mk)).map((p) => ({ p, a: spentIn(p.id) })).filter((x) => x.a > 0.004).sort((a, b) => b.a - a.a);
    const uncategorized = exp.filter((t) => !cat(t.category)).reduce((x, t) => x + Number(t.amount), 0);
    const incomeRows = S.categories.filter((c) => c.type === 'income' && !c.parent && incBudget(c.id, mk) > 0).map((c) => ({ c, b: incBudget(c.id, mk), a: list.filter((t) => t.type === 'income' && (t.category === c.id || (cat(t.category) || {}).parent === c.id)).reduce((x, t) => x + Number(t.amount), 0) }));
    const sv = savingsByWallet(list);
    const goals = savW().map((w) => ({ w, b: savingsBudget(w, mk), a: sv[w.name] || 0 })).filter((g) => g.b > 0);
    const catSp = r2(mt.recurring + mt.discretionary);
    const paidTo = (w) => list.filter((t) => t.type === 'transfer' && t.toWallet === w.name).reduce((x, t) => x + Number(t.amount), 0);
    const debts = debtW().filter((w) => budgetAmt('debt:' + w.id, mk) > 0).map((w) => ({ w, b: budgetAmt('debt:' + w.id, mk), a: paidTo(w) }));
    // each Accounts row also says how far it is from the plan
    const vary = (a, b, kind) => { const d = r2(a - b); if (Math.abs(d) < 0.005) return '<span class="muted">On target</span>'; if (d > 0) return `<span class="green">${money(d)} more than planned</span>`; return `<span class="muted">${money(-d)} ${kind === 'inc' ? 'less than planned' : 'to go'}</span>`; };
    const goalRow = (name, a, b, color, kind) => { const pc = pctOf(a, b); return `<div style="display:flex;flex-direction:column;gap:4px"><div class="between" style="font-size:13px"><b>${esc(name)}</b><span class="muted">${money(a)} / ${money(b)} · ${pc}%</span></div>${bar(pc, color)}<div style="font-size:12px;text-align:right">${vary(a, b, kind)}</div></div>`; };
    return `
      ${(() => {
        const sumA = (xs) => xs.reduce((t, x) => t + x.a, 0), sumB = (xs) => xs.reduce((t, x) => t + x.b, 0);
        const parts = [incomeRows.length ? `Income ${pctOf(sumA(incomeRows), sumB(incomeRows))}%` : '', goals.length ? `Savings ${pctOf(sumA(goals), sumB(goals))}%` : '', debts.length ? `Debt ${pctOf(sumA(debts), sumB(debts))}%` : ''].filter(Boolean);
        const open = !!ui.sumAcctOpen, sub = (t) => `<span class="ml2" style="font-size:12px;letter-spacing:.04em">${t}</span>`;
        return `<section class="card" style="gap:8px" aria-label="Category spend budget">
        <div class="between" style="align-items:baseline"><h2 class="ctitle">Category Spend</h2><b class="${overall && catSp > overall ? 'red' : ''}" style="font-size:20px">${money(catSp)}</b></div>
        ${overall ? prog(catSp, overall, true) : `<p class="muted small" style="margin:0">No overall budget for ${monthName(mk)}.</p>`}
        <button class="acctsbtn" data-act="sumAcct" aria-expanded="${open}"><span class="grow" style="display:flex;flex-direction:column;gap:3px;text-align:left"><b style="font-size:15px">Accounts</b><span class="muted" style="font-size:12px">${parts.join(' · ') || 'No income, savings or debt budgets'}</span></span>${svg(open ? 'chevUp' : 'chevDown', 18, 'var(--muted)', 2.5)}</button>
        ${open ? `<div style="display:flex;flex-direction:column;gap:12px;padding-top:4px">
          ${incomeRows.length ? sub('INCOME') + incomeRows.map((r) => goalRow(r.c.name, r.a, r.b, 'var(--green)', 'inc')).join('') : ''}
          ${goals.length ? sub('SAVINGS') + goals.map((g) => goalRow(g.w.name, g.a, g.b, 'var(--pink)')).join('') : ''}
          ${debts.length ? sub('DEBT') + debts.map((g) => goalRow(g.w.name, g.a, g.b, 'var(--loan)')).join('') : ''}
          ${parts.length ? '' : '<span class="muted small">Set these in Budgets.</span>'}
        </div>` : ''}
      </section>`; })()}
      ${(() => {
        // budget allocation ring: each category's full budget (recurring + extra) as a share of allocated spend
        const slices = parents.map((p) => ({ c: p, b: catBudget(p.id, mk) })).filter((x) => x.b > 0).sort((a, b) => b.b - a.b);
        const budgeted = slices.reduce((t, x) => t + x.b, 0), base = Math.max(overall, budgeted);
        if (!base) return '';
        const pctTxt = (x, y) => (y > 0 ? `${Math.round(x / y * 100)}%` : '0%');
        const un = Math.max(0, overall - budgeted), R = 54, C = 2 * Math.PI * R; let off = 0;
        const all = slices.map((x) => ({ color: x.c.color, name: x.c.name, v: x.b })).concat(un > 0.004 ? [{ color: 'var(--card2)', name: 'Unallocated', v: un, un: true }] : []);
        const arcs = all.map((x) => { const len = x.v / base * C; const a = `<circle cx="66" cy="66" r="${R}" stroke="${x.color}" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"></circle>`; off += len; return a; }).join('');
        const recT = r2(parents.reduce((t, p) => t + recCat(p.id, mk), 0));
        return `<section class="card" style="gap:12px" aria-label="Budget allocation">
          <h2 class="ctitle">Budget Allocation</h2>
          <div class="row" style="gap:16px;align-items:center">
            <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label="Budget allocation: ${all.map((x) => `${esc(x.name)} ${pctTxt(x.v, base)}`).join(', ')}" style="flex:none"><g transform="rotate(-90 66 66)" fill="none" stroke-width="22">${arcs}</g>
              <text x="66" y="66" dominant-baseline="central" text-anchor="middle" fill="var(--text)" font-size="${ringFont(money(base))}" font-weight="800">${money(base)}</text></svg>
            <div class="grow" style="display:flex;flex-direction:column;gap:8px">${all.map((x) => `<div class="row" style="gap:8px;font-size:13px"><span class="dot" style="background:${x.color};width:10px;height:10px;${x.un ? 'box-shadow:inset 0 0 0 1px var(--muted)' : ''}"></span><b class="grow ${x.un ? 'muted' : ''}">${esc(x.name)}</b><span class="muted">${pctTxt(x.v, base)}</span></div>`).join('')}</div>
          </div>
          <div style="border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:4px;font-size:13px">
            <div class="between"><span class="muted">Recurring bills</span><span>${money(recT)}</span></div>
            <div class="between"><span class="muted">Discretionary</span><span>${money(r2(budgeted - recT))}</span></div>
            ${overall ? `<div class="between"><span class="muted">Left to allocate</span><b class="${overall - budgeted < -0.004 ? 'red' : 'green'}">${overall - budgeted < -0.004 ? money(budgeted - overall) + ' over' : money(un)}</b></div>` : ''}</div>
        </section>`; })()}
      <section class="card" style="gap:14px" aria-label="Category budgets">
        <h2 class="ctitle">Categories</h2>
        ${budgeted.length ? budgeted.map((p) => ({ p, b: catBudget(p.id, mk), a: spentIn(p.id) }))
          // categories that need attention first: over budget (most over first), then the most used
          .sort((x, y) => { const ox = x.a - x.b, oy = y.a - y.b; if ((ox > 0.004) !== (oy > 0.004)) return ox > 0.004 ? -1 : 1; if (ox > 0.004) return oy - ox; return (y.b ? y.a / y.b : 0) - (x.b ? x.a / x.b : 0); }).map(({ p }) => {
          const b = catBudget(p.id, mk), a = spentIn(p.id), rc = recCat(p.id, mk);
          const subs = S.categories.filter((x) => x.parent === p.id && catBudget(x.id, mk) > 0);
          return `<div style="display:flex;flex-direction:column;gap:6px">
            <div class="row" style="gap:12px"><span style="width:40px;height:40px;border-radius:20px;background:${p.color};display:flex;align-items:center;justify-content:center;flex:none">${svg(p.icon, 20, '#fff')}</span><b class="grow" style="font-size:16px">${esc(p.name)}</b>${rc ? `<span class="muted small">${money(rc)} recurring</span>` : ''}</div>
            ${prog(a, b)}
            ${subs.length ? `<div class="subtree" style="gap:10px">${subs.map((x) => `<div style="display:flex;flex-direction:column;gap:4px"><span class="ctag" style="background:${p.color}B3;align-self:flex-start">${esc(x.name)}</span>${prog(subSpent(x.id), catBudget(x.id, mk))}</div>`).join('')}</div>` : ''}
          </div>`;
        }).join('') : `<p class="muted small" style="margin:0">No category budgets for ${monthName(mk)}.</p>`}
        ${unb.length || uncategorized > 0.004 ? `<div style="display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line);padding-top:12px"><span class="ml2">Unbudgeted · ${money(unb.reduce((x, u) => x + u.a, 0) + uncategorized)}</span>${unb.map((u) => `<div class="row" style="gap:8px;font-size:14px"><span class="dot" style="background:${u.p.color};width:10px;height:10px"></span><b class="grow">${esc(u.p.name)}</b><span class="red" style="font-weight:800">${money(u.a)}</span></div>`).join('')}${uncategorized > 0.004 ? `<div class="row" style="gap:8px;font-size:14px"><span class="dot" style="background:#5E5A62;width:10px;height:10px"></span><b class="grow">Uncategorized</b><span class="red" style="font-weight:800">${money(uncategorized)}</span></div>` : ''}</div>` : ''}
      </section>
      <button class="btn outline" data-act="editBudgets" data-v="${mk}">Edit ${monthName(mk)} budgets</button>`;
  }

  // Longer Summary → Spend ranges: year to date, a full year (budget months Jan–Dec), or custom dates
  const budgetYearNow = () => E.monthKeyFor(S.schedule, TODAY, hs()).slice(0, 4);
  const yearSpan = (y) => ({ start: E.budgetMonth(S.schedule, y + '-01', hs()).start, end: E.budgetMonth(S.schedule, y + '-12', hs()).end });
  const sumYears = () => { const a = Number(E.monthKeyFor(S.schedule, S.settings.startDate || TODAY, hs()).slice(0, 4)), b = Number(budgetYearNow()) + 1; const out = []; for (let y = Math.min(a, b - 1); y <= b; y++) out.push(String(y)); return out; };
  const fmtRange = (a, b) => (a.slice(0, 4) !== b.slice(0, 4) ? `${E.fmtShort(a)}, ${a.slice(0, 4)} – ${E.fmtShort(b)}, ${b.slice(0, 4)}` : `${E.fmtShort(a)} – ${E.fmtShort(b)}`);
  function sumRange() {
    const r = ui.sumRange; if (!r) return null;
    if (r.kind === 'custom') return r.start && r.end && r.start <= r.end ? { kind: 'custom', start: r.start, end: r.end, label: 'Custom' } : null;
    const sp = yearSpan(r.year), ytd = r.kind === 'ytd' && r.year === budgetYearNow();
    return { kind: ytd ? 'ytd' : 'year', year: r.year, start: sp.start, end: ytd && TODAY < sp.end ? TODAY : sp.end, label: ytd ? 'Year to date' : 'Full year ' + r.year };
  }
  // budget for a year range = each month's Allocated Spend added up (months with no budget are skipped)
  function rangeBudget(r) {
    if (r.kind === 'custom') return { t: 0, n: 0 };
    const last = r.kind === 'ytd' ? E.monthKeyFor(S.schedule, TODAY, hs()) : r.year + '-12'; let t = 0, n = 0;
    for (let k = r.year + '-01'; k <= last; k = E.shiftKey(k, 1)) { const o = Math.max(0, overallFor(k)); if (o > 0) { t += o; n++; } }
    return { t: r2(t), n };
  }
  function renderSummary() {
    const H = hs(), mk = ui.month, bm = E.budgetMonth(S.schedule, mk, H);
    const listM = E.transactionsInRange(S, bm.start, bm.end).filter((t) => E.countsNow(t, TODAY));
    const mtM = E.totals(S, bm.start, bm.end, TODAY);
    const pays = bm.pays;
    // Spend view can look at the whole month or one pay period
    const view = S.settings.summaryView === 'budget' ? 'budget' : 'spend';
    const rx = view === 'spend' ? sumRange() : null;
    const per = rx ? 'range' : ui.sumPeriod != null && ui.sumPeriod < pays.length ? ui.sumPeriod : 'all';
    const rg = rx || (per === 'all' ? bm : pays[per]);
    const fw = ui.sumWallet && S.wallets.some((w) => w.name === ui.sumWallet) ? ui.sumWallet : null;
    const list = (rx ? E.transactionsInRange(S, rx.start, rx.end).filter((t) => E.countsNow(t, TODAY)) : per === 'all' ? listM : listM.filter((t) => t.date >= rg.start && t.date <= rg.end)).filter((t) => !fw || t.wallet === fw || t.toWallet === fw);
    const mt = fw ? sumTotals(list) : rx ? E.totals(S, rx.start, rx.end, TODAY) : per === 'all' ? mtM : E.totals(S, rg.start, rg.end, TODAY);
    const incCats = S.categories.filter((c) => c.type === 'income' && !c.parent);
    const incBy = (c) => list.filter((t) => t.type === 'income' && (t.category === c.id || (cat(t.category) || {}).parent === c.id)).reduce((x, t) => x + Number(t.amount), 0);
    const sv = savingsByWallet(list);
    const rb = rx ? rangeBudget(rx) : null;
    const overall = rx ? rb.t : per === 'all' ? Math.max(0, overallFor(mk)) : 0;
    const upcoming = list.filter((t) => t.date > TODAY && t.type === 'expense');
    const upTot = upcoming.reduce((x, t) => x + Number(t.amount), 0);
    // spend by category
    const exp = list.filter((t) => t.type === 'expense');
    const parentOf = (t) => { const c = cat(t.category); return c ? (c.parent || c.id) : null; };
    const byCat = {};
    exp.forEach((t) => {
      const pid = parentOf(t) || 'none';
      const g = byCat[pid] = byCat[pid] || { amt: 0, n: 0, subs: {} };
      g.amt += Number(t.amount); g.n += 1;
      const c = cat(t.category); const sid = t.sub || (c && c.parent ? c.id : '');
      g.subs[sid] = (g.subs[sid] || 0) + Number(t.amount);
    });
    // the ring is category spending only (card/loan balance payments and savings moves are left out)
    const total = r2(Object.values(byCat).reduce((t, g) => t + g.amt, 0));
    const rows = Object.entries(byCat).map(([pid, g]) => ({ c: cat(pid) || { id: 'none', name: 'Uncategorized', color: '#5E5A62', icon: 'grid' }, ...g })).sort((a, b) => b.amt - a.amt);
    // donut
    const R = 54, C = 2 * Math.PI * R; let off = 0;
    const arcs = total > 0 ? rows.map((r) => { const len = r.amt / total * C; const a = `<circle cx="66" cy="66" r="${R}" stroke="${r.c.color}" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"></circle>`; off += len; return a; }).join('') : `<circle cx="66" cy="66" r="${R}" stroke="var(--card2)"></circle>`;
    const pctTxt = (a, b) => (b > 0 ? `${Math.round(a / b * 100)}%` : '0%');
    const line = (l, v) => `<span class="between"><span>${l}</span><span>${v}</span></span>`;
    const catSp = r2(mt.recurring + mt.discretionary);
    const spendView = () => `      <section class="card tile2" aria-label="Total spend">
        <span class="ml2">Total Spend</span><b class="red big">▾ ${money(mt.spend)}</b>
        <div class="lines">${line('Category spend', money(r2(mt.recurring + mt.discretionary)))}${mt.debt ? line('Card &amp; loan balances', money(mt.debt)) : ''}</div>
        ${overall ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:4px">${bar(pctOf(catSp, overall), catSp > overall ? 'var(--red)' : 'var(--pink)')}<span class="muted" style="font-size:12px">${pctOf(catSp, overall)}% of ${money(overall)} budget${rx ? ` (${rb.n} month${rb.n === 1 ? '' : 's'})` : ''} · ${catSp > overall ? `<span class="red">${money(catSp - overall)} over</span>` : `${money(overall - catSp)} left`}</span></div>` : ''}
        ${upcoming.length ? `<button class="collapse upbtn" data-act="toggleUp" aria-expanded="${!!ui.upOpen}"><span>Upcoming Transactions · <span class="red">${money(upTot)}</span></span>${svg(ui.upOpen ? 'chevUp' : 'chevDown', 18, 'currentColor', 2.5)}</button>
        ${ui.upOpen ? `<div style="display:flex;flex-direction:column;gap:4px;padding:4px 4px 0">${upcoming.map((t) => { const c = cat(t.category) || {}; const pc = c.parent ? cat(c.parent) : c; const d = E.diffDays(TODAY, t.date); return `<div class="row" style="gap:10px;min-height:44px"><span style="width:32px;height:32px;border-radius:16px;background:${(pc || {}).color || '#5E5A62'};display:flex;align-items:center;justify-content:center;flex:none">${svg((pc || {}).icon || 'repeat', 16, '#fff')}</span><span class="grow" style="display:flex;flex-direction:column"><b style="font-size:14px">${esc(t.title || c.name || 'Expense')}</b><span class="muted" style="font-size:12px">${E.fmtDay(t.date)} · in ${d} day${d === 1 ? '' : 's'} · ${esc(t.wallet)}</span></span><b class="red" style="font-size:14px">${money(t.amount)}</b></div>`; }).join('')}</div>` : ''}` : ''}
      </section>
      <section class="grid2" aria-label="Income and savings">
        <div class="card tile2"><span class="ml2">Income</span><b class="green big">▴ ${money(mt.income)}</b><div class="lines">${incCats.map((c) => line(esc(c.name), money(incBy(c)))).join('')}</div></div>
        <div class="card tile2"><span class="ml2">Savings</span><b class="big" style="color:var(--savings)">▴ ${money(mt.savings)}</b><div class="lines">${S.wallets.filter((w) => w.type === 'savings').map((w) => line(esc(w.name.replace(/^\[[^\]]+\]\s*/, '')), money(sv[w.name] || 0))).join('')}</div></div>
      </section>
      <section class="card" style="gap:14px" aria-label="Spending by category">
        <h2 class="ctitle">Category Breakdown</h2>
        <div class="row" style="gap:16px;align-items:center">
          <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label="Spending by category: ${rows.map((r) => `${esc(r.c.name)} ${pctTxt(r.amt, total)}`).join(', ') || 'none'}" style="flex:none"><g transform="rotate(-90 66 66)" fill="none" stroke-width="22">${arcs}</g>
            <text x="66" y="66" dominant-baseline="central" text-anchor="middle" fill="var(--text)" font-size="${ringFont(money(total))}" font-weight="800">${money(total)}</text></svg>
          <div class="grow" style="display:flex;flex-direction:column;gap:8px">${rows.length ? rows.map((r) => `<div class="row" style="gap:8px;font-size:13px"><span class="dot" style="background:${r.c.color};width:10px;height:10px"></span><b class="grow">${esc(r.c.name)}</b><span class="muted">${pctTxt(r.amt, total)}</span></div>`).join('') : `<span class="muted small">No spending yet ${rx ? 'in this range' : per === 'all' ? 'this month' : 'this pay'}.</span>`}</div>
        </div>
        ${rows.map((r) => { const subs = Object.entries(r.subs).filter(([sid]) => sid).map(([sid, a]) => ({ c: cat(sid), a })).filter((x) => x.c).sort((a, b) => b.a - a.a); const rest = r.subs[''] || 0; return `<div style="display:flex;flex-direction:column;gap:6px">
          <button class="row catrow" style="gap:12px" data-act="catTx" data-id="${r.c.id}" data-r="${rg.start}|${rg.end}" aria-label="${esc(r.c.name)} transactions"><span style="width:44px;height:44px;border-radius:22px;background:${r.c.color};display:flex;align-items:center;justify-content:center;flex:none">${svg(r.c.icon, 22, '#fff')}</span>
            <div class="grow" style="display:flex;flex-direction:column"><b style="font-size:16px">${esc(r.c.name)}</b><span class="muted" style="font-size:12px">${pctTxt(r.amt, total)} of category spend</span></div>
            <div style="display:flex;flex-direction:column;align-items:flex-end"><b class="red" style="font-size:16px">▾ ${money(r.amt)}</b><span class="muted" style="font-size:12px">${r.n} transaction${r.n === 1 ? '' : 's'}</span></div></button>
          ${subs.length ? `<div class="subtree">${subs.map((x) => `<div class="row" style="gap:8px"><span class="ctag" style="background:${r.c.color}B3">${esc(x.c.name)}</span><span class="muted grow" style="font-size:12px">${pctTxt(x.a, r.amt)} of category</span><b class="red" style="font-size:14px">${money(x.a)}</b></div>`).join('')}${rest > 0.004 ? `<div class="row" style="gap:8px"><span class="ctag acct" style="background:var(--card2)">No subcategory</span><span class="muted grow" style="font-size:12px">${pctTxt(rest, r.amt)} of category</span><b class="red" style="font-size:14px">${money(rest)}</b></div>` : ''}</div>` : ''}
        </div>`; }).join('')}
      </section>
`;
    const top = rx && rx.kind !== 'custom' ? `<div class="tabs hscroll monthscroll" role="tablist" aria-label="Year" style="margin:0 -16px;padding:0 16px">${sumYears().map((y) => `<button role="tab" aria-selected="${y === rx.year}" class="${y === rx.year ? 'on' : ''}" data-act="rangeYear" data-v="${y}" style="flex:none;padding:0 18px">${y}</button>`).join('')}</div>` : monthChips(mk, 'month', !!rx);
    return `<section class="screen">
      <div class="between"><h1>Summary</h1><div class="seg" role="group" aria-label="Summary view"><button class="${view === 'spend' ? 'on' : ''}" data-act="sumView" data-v="spend" aria-pressed="${view === 'spend'}" style="padding:0 14px">Spend</button><button class="${view === 'budget' ? 'on' : ''}" data-act="sumView" data-v="budget" aria-pressed="${view === 'budget'}" style="padding:0 14px">Budget</button></div></div>
      ${view === 'spend' ? top : monthChips(mk, 'month')}
      ${view === 'spend' ? `<div class="row" style="gap:4px;flex-wrap:wrap;justify-content:space-between"><button class="perbtn" data-act="perPick" aria-haspopup="dialog" aria-label="Choose period">${rx ? rx.label : per === 'all' ? 'Budget month' : pays[per].label}: ${rx && rx.kind === 'custom' ? fmtRange(rx.start, rx.end) : `${E.fmtShort(rg.start)} – ${E.fmtShort(rg.end)}`}${svg('chevDown', 16, 'currentColor', 2.5)}</button><button class="perbtn" data-act="walletPickSum" aria-haspopup="dialog" aria-label="Filter by account" style="${fw ? 'color:var(--pink)' : ''}">${fw ? esc(shortName(fw)) : 'All accounts'}${svg('chevDown', 16, 'currentColor', 2.5)}</button></div>` : `<p class="muted" style="margin:0;font-size:13px">Budget month: ${E.fmtShort(bm.start)} – ${E.fmtShort(bm.end)}</p>`}
      ${view === 'budget' ? summaryBudget(mk, listM, mtM) : spendView()}
    </section>`;
  }


  // ---------- Help / FAQ ----------
  const HELP = [
    ['Getting around', [
      ['What are the four tabs?', '<b>Home</b>: your year at a glance (net worth, income, savings, contribution room). <b>Summary</b>: one budget month in detail. <b>Spend</b> shows where money went; <b>Budget</b> shows Category Spend against your Allocated Spend (tap <b>Accounts</b> for income, savings and debt), a ring of how your budget is allocated, and each category. <b>Transactions</b>: everything you have entered, by month. <b>More</b>: budgets, accounts, categories, subscriptions, calendar, close month, sync and settings.'],
      ['What is a budget month?', 'Months follow your paydays, not the calendar. Your January runs from your last-day-of-December pay to the day before your last-day-of-January pay. Paydays on a weekend or holiday move to the business day before. Change your pay schedule in Theme &amp; Style.'],
      ['How do I pick a year on Home?', 'Use the year dropdown at the top right. It covers the January to December budget months of that year, counted up to today.']
    ]],
    ['Adding and editing', [
      ['How do I add a transaction?', 'Tap <b>+</b>. Pick Expense, Income or Transfer, then the category, the subcategory (if it has any), the account, and the amount. Tap <b>Review Transaction</b>, check the details, and tap <b>Save</b>. The keypad can do maths, e.g. 45.5×2+1. For an expense, <b>Budget: $X remaining</b> above Title shows what\'s left this month in that subcategory (or its category if the subcategory has no budget).'],
      ['How is the Transactions list organized?', 'One list, newest first. <b>Upcoming</b> at the top shows how many entries are still to come this month and their total; tap it to see each one, and tap one to open it. A pink <b>Today</b> line marks where today starts, and the days before it follow below.'],
      ['How do I make something recurring?', 'On the review page, tap <b>Recurring</b> and choose how often. Recurring transactions show under Upcoming and in More → Subscriptions. To change one, tap it: <b>Edit this payment</b> changes only that date, and <b>Edit this and all future</b> changes it and every payment after it, leaving earlier ones as they were.'],
      ['How do I edit, skip or delete?', 'Tap a transaction to edit it. Swipe it to see ⋯ and the garbage can. For recurring ones: <b>Skip</b> skips one or more payments (undo by tapping a faded skipped payment), <b>Delete entry</b> removes just that one, <b>Delete all</b> removes it and every one after it.'],
      ['How do I filter transactions?', 'In Transactions, tap the funnel next to search. Pick any categories and accounts; tap a chip under the months to remove it.']
    ]],
    ['Budgets', [
      ['Can I see spending for longer than a month?', 'Yes. In <b>Summary → Spend</b>, tap the period under the months. <b>Month</b> shows the budget month or one pay. <b>Year</b> shows <b>Year to date</b> or a <b>Full year</b> (January to December budget months), and the year buttons at the top switch years. Its budget bar adds up each month\'s Allocated Spend. <b>Custom</b> lets you pick any From and To dates (or the last 3, 6 or 12 months); custom ranges show spending only, with no budget bar. Tap a month at the top to go back to one month.'],
      ['How does the Budgets screen work?', 'Type your <b>Income</b>, <b>Savings</b> and <b>Debt</b> for the month. Income − Savings − Debt is your <b>Allocated Spend</b>. Your recurring bills are taken off first, then you give the rest to categories (<b>Discretionary Allocation</b>). <b>Left to allocate</b> is what is still unassigned. Income and spending categories with subcategories have an arrow to show them: leave the parent blank and it totals its subcategories, or type the parent and the subcategories split it up. Tap a section header to collapse it. Tap <b>Save budgets</b> when done.'],
      ['Do I need to budget the parent category?', 'No. In $ mode, if you leave a parent blank (e.g. Food) and fill in its subcategories, the parent becomes their total. If you type a parent amount, that is used instead, and subcategories cannot add up to more than it. In % mode the parent needs a number, because subcategories are a percent of it.'],
      ['What does the ↻ button do?', 'It repeats that amount every month until you change it, so you only type it once.'],
      ['How are recurring bills included?', 'Each category automatically gets its recurring bills for that month as a locked amount. The box is the extra you add on top. Income and Savings only count what you type; scheduled recurring amounts are shown beside them for comparison.'],
      ['How do savings goals work?', 'In Budgets → Savings, tap an account. <b>Monthly</b>: an amount each month. <b>Yearly total</b>: how much to put in this year (growth does not count). <b>Custom</b>: a target balance by <b>year end</b> or any date you pick, even years away (growth counts). Then choose how much to set aside each month: <b>Optimized</b> (what is left ÷ months left), <b>Even split</b> or <b>Manual</b>, and whether to keep saving after the goal.'],
      ['What does Home show for a goal past this year?', 'For a Custom goal that ends after December, the Home savings goal is where you need to be by December to stay on track, not the final target.']
    ]],
    ['Accounts, transfers and debt', [
      ['How do I pay a credit card or loan?', 'Open the card in More → Accounts and tap <b>Pay card</b>, or add a <b>Transfer</b> from Chequing to it. Pick the amount, account and date (it can be in the future). Dates before the account\'s start date are not allowed, because they would not count. The From account starts on your bank account. Each payment first pays what the card owed when the budget month started (the carryover). That part comes off Money remaining in the month and pay you make the payment, and the month bar says <b>Includes $X carried over</b>. Anything beyond the carryover pays this month\'s purchases, which already counted when you bought them, so it isn\'t counted again.'],
      ['Does money left over carry to next month?', 'Not in Money remaining: each budget month starts fresh. The money is still in your account balance and net worth. Move it to savings with a transfer if you want it counted as savings.'],
      ['How do savings transfers count?', 'Moving money into savings comes off Money remaining and counts toward that month\'s savings. Moving it back out of savings adds it back.'],
      ['How do I fix a balance?', 'Open the account and use the balance correction. If the date is before the account\'s start date, it sets the starting balance instead.'],
      ['What if I add something dated before an account\'s start date?', 'Each account only counts entries on or after its own start (as-of) date, because its starting balance already includes anything earlier. The app warns you before saving such an entry: <b>Change date</b>, or <b>Save anyway</b> if the balance you typed already includes it. In a transfer, each account checks its own date.'],
      ['How does contribution room work?', 'Set an account type (TFSA, RRSP or FHSA) and its contribution room in More → Accounts. Accounts of the same type share one room. On Home, tap <b>Choose accounts</b> to pick which accounts count.']
    ]],
    ['Your data', [
      ['Is my data saved?', 'Yes. Everything saves on your phone as soon as you tap Save, and backs up to your Google Sheet when Data Sync is set up.'],
      ['How do I update the app?', 'Upload the new files to your GitHub repo, then fully close and reopen the app.'],
      ['What does Close Month do?', 'It reviews the month and locks it so older months do not change by accident. <b>1 · Check with your bank</b>: type each account\'s balance from your bank. Matching accounts get a ✓; one that doesn\'t shows how far off it is, what usually causes it, <b>See entries</b> and <b>Add a correction</b>. <b>2 · Cards &amp; loans</b>: each card shows its <b>Net balance</b>: carryover from last month + charges (including ones still scheduled this month) − payments made so far. A scheduled payment counts once its date arrives. After the month ends, the net balance becomes next month\'s carryover.']
    ]]
  ];
  function renderHelp(scr) {
    const q = (scr.q || '').toLowerCase().trim();
    const strip = (h) => h.replace(/<[^>]+>/g, '');
    const groups = HELP.map(([t, items]) => [t, items.filter(([qq, a]) => !q || (qq + ' ' + strip(a)).toLowerCase().includes(q))]).filter(([, items]) => items.length);
    return `<section class="screen sub">${header('Help & FAQ')}
      <label class="field"><span class="sr">Search help</span>${svg('search', 20, 'var(--muted)')}<input placeholder="Search help" value="${esc(scr.q || '')}" data-xbind="q" data-rerender="1"></label>
      ${groups.length ? groups.map(([t, items]) => `<h2 style="margin:6px 0 0">${t}</h2><div class="card" style="gap:0;padding:0 16px">${items.map(([qq, a]) => `<details class="faq"><summary>${qq}${svg('chevDown', 18, 'var(--muted)', 2.5)}</summary><p>${a}</p></details>`).join('')}</div>`).join('') : '<div class="empty">No matching questions.</div>'}
    </section>`;
  }
  function renderMore() {
    const tiles = [['calendar', 'Calendar', 'cal'], ['budgets', 'Budgets', 'budget'], ['accounts', 'Accounts', 'wallet'], ['subs', 'Subscriptions', 'repeat'], ['categories', 'Categories', 'grid'], ['close', 'Close Month', 'check'], ['sync', 'Data Sync', 'sync'], ['export', 'Export', 'download']];
    return `<section class="screen"><div class="between"><h1>More</h1><button class="iconbtn" data-act="open" data-v="help" aria-label="Help and FAQ">${svg('help', 24)}</button></div>
      <button class="tile" style="flex-direction:row;align-items:center;min-height:72px" data-act="open" data-v="settings">${svg('palette', 26, 'var(--pink)')}<span style="display:flex;flex-direction:column;gap:2px"><span class="t" style="font-size:17px">Theme &amp; Style</span><span class="muted" style="font-size:13px">Theme, colours, layout, pay schedule and holidays</span></span></button>
      <div class="more-grid">${tiles.map(([k, l, i]) => `<button class="tile" data-act="open" data-v="${k}">${svg(i, 26, 'var(--pink)')}<span class="t">${l}</span></button>`).join('')}</div>
    </section>`;
  }

  // ---------- add / edit transaction ----------
  const parseTags = (str) => [...new Set(String(str || '').split(/[,#]/).map((x) => x.trim().toLowerCase()).filter(Boolean))];
  function newForm(opts = {}) {
    const firstExpense = S.categories.find((c) => c.type === 'expense' && !c.parent);
    const f = { type: 'expense', catId: firstExpense && firstExpense.id, subId: null, amount: '', date: TODAY < S.settings.startDate ? S.settings.startDate : TODAY, mode: 'default', counts: 'entry', wallet: (S.wallets.find((w) => w.type === 'credit') || S.wallets[0]).name, toWallet: (S.wallets.find((w) => w.type === 'savings') || S.wallets[0]).name, title: '', note: '', tags: '', rec: { every: 1, unit: 'month', end: '' }, editId: null, ruleId: null };
    if (opts.edit) {
      const t = opts.edit;
      Object.assign(f, { type: t.type, catId: t.category, subId: t.sub || null, amount: String(t.amount), date: t.date, wallet: t.wallet, toWallet: t.toWallet || f.toWallet, title: t.title || '', note: t.note || '', tags: (t.tags || []).join(', '), counts: t.counts || 'entry', editId: t.id, mode: 'default', counts: 'entry' });
    }
    if (opts.rule) {
      const r = opts.rule, t = r.template;
      Object.assign(f, { type: t.type, catId: t.category, subId: t.sub || null, amount: String(t.amount), date: r.start, wallet: t.wallet, toWallet: t.toWallet || f.toWallet, title: t.title || '', note: t.note || '', tags: (t.tags || []).join(', '), counts: r.counts || 'entry', mode: 'recurring', ruleId: r.id, rec: { every: r.pattern === 'dom' ? 1 : (r.every || 1), unit: r.pattern === 'payday' ? 'pay' : r.pattern === 'dom' ? 'month' : (r.unit || 'month'), end: r.end || '' } });
    }
    return f;
  }
  function openForm(opts) { ui.form = newForm(opts); push({ name: 'add' }); }
  // keypad maths: + − × ÷ with the usual order; returns null while incomplete
  function calcExpr(ex) {
    const toks = String(ex || '').match(/\d*\.?\d+|\d+\.|[+−×÷]/g); if (!toks) return null;
    const nums = [], ops = [];
    for (const t of toks) { if (/[+−×÷]/.test(t)) ops.push(t); else nums.push(parseFloat(t)); }
    if (nums.length !== ops.length + 1) { if (nums.length === ops.length && nums.length) ops.pop(); else return null; }
    const n = [nums[0]], o = [];
    ops.forEach((op, i) => { const b = nums[i + 1]; if (op === '×') n[n.length - 1] *= b; else if (op === '÷') n[n.length - 1] = b ? n[n.length - 1] / b : 0; else { o.push(op); n.push(b); } });
    let r = n[0]; o.forEach((op, i) => { r = op === '+' ? r + n[i + 1] : r - n[i + 1]; });
    return Math.round(r * 100) / 100;
  }
  const wizGo = (step) => { const sh = ui.sheet; sh.hist = [...(sh.hist || []), sh.step]; sh.step = step; render(); };

  function renderAdd() {
    const f = ui.form;
    const isT = f.type === 'transfer';
    const parent = cat(f.catId);
    const subs = parent ? S.categories.filter((c) => c.parent === parent.id) : [];
    const heroBg = isT ? '#4A4750' : parent ? parent.color : '#4A4750';
    const TI = { expense: ['Expense', 'chevDown', 'var(--red)'], income: ['Income', 'chevUp', 'var(--green)'], transfer: ['Transfer', 'transfer', '#fff'] };
    const acctRow = (field, label) => `<div class="row" style="gap:8px">
        <button class="chip" style="width:48px;justify-content:center;padding:0" data-act="acctlist" data-f="${field}" aria-label="All accounts">${svg('chevDown', 18, 'currentColor', 2.5)}</button>
        ${label ? `<span class="muted" style="font-weight:800;font-size:13px">${label}</span>` : ''}
        <div class="hscroll" style="margin-right:-16px;padding-right:16px">${S.wallets.map((w) => `<button class="chip ${f[field] === w.name ? 'on' : ''}" data-act="wallet" data-f="${field}" data-v="${esc(w.name)}"><span class="dot" style="background:${TYPE_COLOR[w.type]}"></span>${esc(w.name)}</button>`).join('')}</div>
      </div>`;
    const firstOn = (unit) => { const d = E.occurrences({ pattern: 'interval', unit, every: 1, start: f.date }, f.date, E.addDays(f.date, 40), { skips: new Set() })[0] || f.date; return `${E.fmtDay(d)}, ${d.slice(0, 4)}`; };
    const units = [['day', 'day(s)'], ['week', 'week(s)'], ['month', 'month(s)'], ['monthStart', 'month(s) · 1st'], ['monthEnd', 'month(s) · last day'], ['year', 'year(s)'], ['pay', 'pay(s)']];
    const recFields = f.mode === 'recurring' ? `<div class="card">
        <div class="row"><div class="field" style="background:var(--card2);flex:0 0 118px;min-width:0"><label for="ev" style="min-width:0">Every</label><input id="ev" type="number" min="1" inputmode="numeric" value="${esc(f.rec.every)}" data-bind="rec.every" style="width:100%;min-width:0"></div><div class="field grow" style="background:var(--card2);min-width:0"><select style="width:100%;min-width:0" aria-label="Repeat unit" data-bind="rec.unit" data-rerender="1">${units.map(([v, l]) => `<option value="${v}" ${f.rec.unit === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
        <div class="field" style="background:var(--card2)"><label for="end">End date</label><input id="end" type="date" value="${esc(f.rec.end)}" data-bind="rec.end"></div>
        <p class="muted small" style="margin:0">${f.rec.unit === 'pay' ? 'Repeats on your paydays from the date above (weekends and holidays already handled).' : f.rec.unit === 'monthEnd' ? `Repeats on the last day of the month (28th–31st), starting ${firstOn('monthEnd')}.` : f.rec.unit === 'monthStart' ? `Repeats on the 1st of the month, starting ${firstOn('monthStart')}.` : `First one on ${E.fmtDay(f.date)}. Change the date above to move it.`}</p>
      </div>` : '';
    return `<div class="add">
      <div class="top"><button class="iconbtn" style="background:transparent" data-act="back" aria-label="Back">${svg('back', 24)}</button><div class="between"><h1 style="font-size:32px">${f.editId ? 'Edit Transaction' : f.occ ? 'Edit Payment' : f.split ? 'Edit From Here' : f.ruleId ? 'Edit Recurring' : 'Add Transaction'}</h1>${f.editId || f.ruleId ? `<span class="row" style="gap:8px">${f.editId ? `<button class="iconbtn" data-act="duplicate" data-id="${f.editId}" aria-label="Duplicate">${svg('copy', 22)}</button>` : ''}<button class="iconbtn" data-act="delete" aria-label="Delete">${svg('trash', 22, 'var(--red)')}</button></span>` : ''}</div></div>
      ${!f.editId && !f.ruleId && (S.settings.presets || []).length ? `<div class="hscroll presets" role="group" aria-label="Presets">${S.settings.presets.map((pr) => { const pc = cat(pr.tmpl.category); return `<button class="chip" data-act="presetUse" data-id="${pr.id}"><span class="dot" style="width:10px;height:10px;background:${pc ? pc.color : 'var(--muted)'}"></span>${esc(pr.name)} · ${money(pr.tmpl.amount)}</button>`; }).join('')}<button class="chip" data-act="presetManage" aria-label="Edit presets">${svg('pencil', 16)}</button></div>` : ''}
      <section class="hero" style="background:${heroBg}">
        <div class="typebar" role="tablist" aria-label="Transaction type">${['expense', 'income', 'transfer'].map((k) => `<button role="tab" aria-selected="${f.type === k}" class="${f.type === k ? 'on' : ''}" data-act="type" data-v="${k}">${svg(TI[k][1], 16, TI[k][2], 2.6)}${TI[k][0]}</button>`).join('')}</div>
        <div class="row" style="gap:14px">
          ${isT ? `<span class="bigicon" style="display:flex">${svg('transfer', 40, '#fff', 1.8)}</span>` : `<button class="bigicon" data-act="pickcat" aria-label="Change category">${svg(parent ? parent.icon : 'plus', 40, '#fff', 1.8)}<span class="bigicon-badge" aria-hidden="true">${svg('chevDown', 14, '#fff', 3)}</span></button>`}
          <div class="grow" style="display:flex;flex-direction:column;align-items:flex-end">
            <label class="amountwrap"><span class="sr">Amount</span><span class="cur" aria-hidden="true">$</span><input class="amount" inputmode="decimal" placeholder="0" value="${esc(f.amount)}" data-bind="amount"></label>
            ${isT ? `<span class="catname">Transfer</span>` : `<button class="catname catbtn" data-act="pickcat" aria-label="Change category: ${parent ? esc(parent.name) : 'none picked'}">${parent ? esc(parent.name) : 'Pick a category'}${svg('chevDown', 20, '#fff', 2.6)}</button>`}
          </div>
        </div>
        ${!isT && subs.length ? `<div class="hscroll" role="group" aria-label="Subcategory" style="margin:0 -16px;padding:0 16px">${[{ id: '', name: 'None' }].concat(subs).map((s) => `<button class="chip ${(f.subId || '') === s.id ? 'on' : ''}" data-act="sub" data-v="${s.id}">${esc(s.name)}</button>`).join('')}</div>` : ''}
      </section>
      <div class="body">
        <div class="row" style="gap:14px">
          <label class="datebtn" aria-label="Pick date">${svg('cal', 24)}<input type="date" value="${f.date}" data-bind="date" data-rerender="1"></label>
          <span style="font-size:28px;font-weight:800" class="grow">${f.date === TODAY ? 'Today' : E.fmtDay(f.date)}</span>
        </div>
        ${f.occ ? `<p class="muted small" style="margin:0 4px">Changes only this payment. The rest of the schedule stays the same.</p>` : f.split ? `<p class="muted small" style="margin:0 4px">Changes this payment and every one after it. Earlier payments stay as they were.</p>` : ''}
        <div class="hscroll" role="group" aria-label="When" ${f.occ || f.split ? 'hidden' : ''}>${[['default', 'Default'], ['recurring', 'Recurring']].map(([k, l]) => `<button class="chip ${f.mode === k ? 'on' : ''}" data-act="mode" data-v="${k}">${l}</button>`).join('')}</div>
        ${recFields}
        ${isT ? acctRow('wallet', 'From') + acctRow('toWallet', 'To') : acctRow('wallet', '')}
        ${f.type === 'expense' ? budgetLine(f) : ''}
        <label class="field"><span class="sr">Title</span><input placeholder="Title" value="${esc(f.title)}" data-bind="title"></label>
        <label class="field" style="align-items:flex-start"><span class="sr">Notes</span><textarea rows="3" placeholder="Notes" data-bind="note">${esc(f.note)}</textarea></label>
        <label class="field"><span class="sr">Tags</span>${svg('tag', 18, 'var(--muted)')}<input placeholder="Tags, e.g. travel, date night" value="${esc(f.tags || '')}" data-bind="tags" autocomplete="off"></label>
        ${!f.editId && !f.ruleId ? `<button class="chip" style="align-self:flex-start;height:40px" data-act="presetSave">${svg('star', 16)} Save as preset</button>` : ''}
        <p class="warn" id="formwarn" style="margin:0"></p>
      </div>
      <button class="save" data-act="save">Save</button>
    </div>`;
  }

  // "Budget: $X remaining" above Title: the subcategory's budget if it has one, else the category's; none = no line
  function budgetLine(f) {
    if (!f.catId) return '';
    const mk = E.monthKeyFor(S.schedule, f.date || TODAY, hs());
    const id = f.subId && catBudget(f.subId, mk) > 0 ? f.subId : catBudget(f.catId, mk) > 0 ? f.catId : null;
    if (!id) return '';
    const bm = E.budgetMonth(S.schedule, mk, hs());
    const spent = E.transactionsInRange(S, bm.start, bm.end).filter((t) => t.type === 'expense' && E.countsNow(t, TODAY) && t.id !== f.editId && (() => { const c = cat(t.category); return t.category === id || t.sub === id || (c && c.parent === id); })()).reduce((x, t) => x + Number(t.amount), 0);
    const left = r2(catBudget(id, mk) - spent);
    return `<p class="budgetline">Budget: ${left < -0.004 ? `<b class="red">${money(-left)} over</b>` : `<b class="green">${money(left)} remaining</b>`}</p>`;
  }
  async function saveForm(force) {
    const f = ui.form;
    const amount = Math.round(parseFloat(String(f.amount).replace(/[$,\s]/g, '')) * 100) / 100;
    const warn = (m) => { const el = document.getElementById('formwarn'); if (el) el.textContent = m; };
    if (!(amount > 0)) return warn('Enter an amount above $0.');
    if (f.type !== 'transfer' && !f.catId) return warn('Pick a category.');
    if (f.type === 'transfer' && f.wallet === f.toWallet) return warn('Pick two different accounts.');
    if (f.mode !== 'recurring' && isLocked(f.date)) return warn(lockMsg(f.date));
    if (f.editId) { const o = S.transactions.find((x) => x.id === f.editId); if (o && isLocked(o.date)) return warn(lockMsg(o.date)); }
    // an entry dated before an account's starting balance doesn't change that account's balance: say so first
    if (!force && f.mode !== 'recurring') {
      const early = [f.wallet, f.type === 'transfer' ? f.toWallet : null].map((n) => S.wallets.find((w) => w.name === n)).filter((w) => w && w.openingDate && f.date < w.openingDate);
      if (early.length) {
        const names = early.map((w) => `${shortName(w.name)}'s`).join(' and ');
        return ask(`This is before ${names} starting balance (${E.fmtShort(early[0].openingDate)}), so it won't change the balance.`, 'Save anyway', () => saveForm(true), { noLabel: 'Change date', plain: true });
      }
    }
    const tmpl = { type: f.type, category: f.type === 'transfer' ? null : f.catId, sub: f.type === 'transfer' ? null : (f.subId || null), title: f.title.trim(), note: f.note.trim(), tags: parseTags(f.tags), amount, wallet: f.wallet, toWallet: f.type === 'transfer' ? f.toWallet : null };
    const now = new Date().toISOString();
    if (f.mode === 'recurring') {
      const split = f.split && S.rules.find((r) => r.id === f.split.ruleId);
      const rule = { id: split && f.split.from > split.start ? DB.uid() : (f.ruleId || DB.uid()), pattern: f.rec.unit === 'pay' ? 'payday' : 'interval', every: Math.max(1, Number(f.rec.every) || 1), unit: f.rec.unit === 'pay' ? null : f.rec.unit, start: f.date, end: f.rec.end || null, active: true, counts: 'entry', template: tmpl, updatedAt: now };
      const i = S.rules.findIndex((r) => r.id === rule.id);
      if (split && rule.id !== split.id) {
        // this and all future: the old schedule ends the day before; the new one takes over from here
        const from = f.split.from;
        split.end = E.addDays(from, -1); split.updatedAt = now; rule.active = split.active;
        S.rules.push(rule);
        S.skips.forEach((k) => { if (k.ruleId === split.id && k.date >= from) k.ruleId = rule.id; });
        S.transactions.forEach((t) => { if (t.ruleId === split.id && !t.deleted && (t.occDate || t.date) >= from) { t.deleted = true; t.updatedAt = now; } });
        await save('skips');
      } else if (i >= 0) { rule.active = S.rules[i].active; S.rules[i] = rule; } else S.rules.push(rule);
      if (f.editId) { const t = S.transactions.find((x) => x.id === f.editId); if (t && !t.ruleId) { t.deleted = true; t.updatedAt = now; } }
      await save('rules');
      await postDue();
      await save('transactions');
    } else {
      if (f.editId) {
        const t = S.transactions.find((x) => x.id === f.editId);
        Object.assign(t, tmpl, { date: f.date, counts: 'entry', updatedAt: now });
      } else {
        // a single changed payment keeps its link to the schedule and replaces that scheduled date
        S.transactions.push({ ...tmpl, id: DB.uid(), date: f.date, counts: 'entry', ruleId: f.occ ? f.occ.ruleId : null, ...(f.occ ? { occDate: f.occ.date } : {}), createdAt: now, updatedAt: now });
      }
      await save('transactions');
    }
    ui.month = E.monthKeyFor(S.schedule, f.date, hs()); ui.recenter = true;
    const depth = ui.stack.length;
    ui.form = null; ui.stack = []; ui.tab = 'transactions';
    leaveTo(depth);
    toast('Saved');
  }
  async function delRecAction(thisOnly) {
        const sh = ui.sheet; ui.sheet = null;
        const r = S.rules.find((x) => x.id === sh.ruleId); if (!r) { render(); return; }
        const now = new Date().toISOString();
        const leaveForm = () => { if (sh.fromForm) { const depth = ui.stack.length; ui.form = null; ui.stack = []; leaveTo(depth); } };
        if (thisOnly) {
          if (sh.txId) {
            const t = S.transactions.find((x) => x.id === sh.txId); t.deleted = true; t.updatedAt = now;
            // keep the rule from posting this date again
            if (!S.skips.some((k) => k.ruleId === r.id && k.date === sh.date)) S.skips.push({ ruleId: r.id, date: sh.date });
            await save('transactions'); await save('skips'); leaveForm();
            toast('Deleted', async () => { t.deleted = false; t.updatedAt = new Date().toISOString(); S.skips = S.skips.filter((k) => !(k.ruleId === r.id && k.date === sh.date)); await save('transactions'); await save('skips'); toast('Restored'); });
          } else {
            S.skips.push({ ruleId: r.id, date: sh.date }); await save('skips');
            toast('Deleted', async () => { S.skips = S.skips.filter((k) => !(k.ruleId === r.id && k.date === sh.date)); await save('skips'); toast('Restored'); });
          }
          render(); return;
        }
        // this and all following: end the rule the day before, remove posted payments on or after this date
        const prevEnd = r.end || null, idx = S.rules.indexOf(r);
        const posted = S.transactions.filter((t) => t.ruleId === r.id && !t.deleted && t.date >= sh.date && !isLocked(t.date));
        posted.forEach((t) => { t.deleted = true; t.updatedAt = now; });
        const removeRule = sh.date <= r.start;
        if (removeRule) S.rules = S.rules.filter((x) => x.id !== r.id); else r.end = E.addDays(sh.date, -1);
        await save('rules'); if (posted.length) await save('transactions'); leaveForm();
        toast(removeRule ? 'Recurring payment deleted' : `Ends ${E.fmtShort(E.addDays(sh.date, -1))}`, async () => {
          if (removeRule) S.rules.splice(Math.max(0, idx), 0, r); else r.end = prevEnd;
          posted.forEach((t) => { t.deleted = false; t.updatedAt = new Date().toISOString(); });
          await save('rules'); await save('transactions'); toast('Restored');
        });
        render(); return;
      }
  async function deleteForm() {
    const f = ui.form, now = new Date().toISOString();
    let undo = null;
    if (f.ruleId) { const idx = S.rules.findIndex((r) => r.id === f.ruleId), rule = S.rules[idx]; S.rules = S.rules.filter((r) => r.id !== f.ruleId); await save('rules'); undo = async () => { S.rules.splice(Math.max(0, idx), 0, rule); await save('rules'); toast('Restored'); }; }
    else if (f.editId) { const t = S.transactions.find((x) => x.id === f.editId); if (isLocked(t.date)) { ui.sheet = null; toast(lockMsg(t.date)); return; } t.deleted = true; t.updatedAt = now; await save('transactions'); undo = async () => { t.deleted = false; t.updatedAt = new Date().toISOString(); await save('transactions'); toast('Restored'); }; }
    const depth = ui.stack.length;
    ui.form = null; ui.stack = []; ui.sheet = null; leaveTo(depth); toast('Deleted', undo);
  }

  // ---------- More screens ----------
  const placeholder = (title, text) => () => `<section class="screen sub">${header(title)}<div class="card"><p class="muted" style="margin:0">${text}</p></div></section>`;

  function renderAccounts() {
    const bal = E.balances(S, TODAY);
    const groups = ['bank', 'savings', 'credit', 'loan'].map((type) => ({ type, items: S.wallets.filter((w) => w.type === type) }));
    return `<section class="screen sub">${header('Accounts', { right: `<button class="iconbtn" data-act="open" data-v="reorder" data-k="wallets" aria-label="Order accounts">${svg('sortIc', 20)}</button><button class="iconbtn" data-act="walletNew" aria-label="Add account">${svg('plus', 22)}</button>` })}
      <div style="background:var(--bg2);border-radius:22px;padding:12px;display:flex;flex-direction:column;gap:12px">
      ${groups.map((g) => {
        const owed = g.type === 'credit' || g.type === 'loan';
        const total = g.items.reduce((s, w) => s + (bal[w.name] || 0), 0);
        const fmt = (v) => v === 0 ? `<span>$0</span>` : owed ? `<span class="${v > 0 ? 'red' : 'green'}">${v > 0 ? '▾' : '▴'}${money(v)}</span>` : `<span class="${v > 0 ? 'green' : 'red'}">${v > 0 ? '▴' : '▾'}${money(v)}</span>`;
        return `<section aria-label="${TYPE_LABEL[g.type]}" class="acctgroup" style="border-color:${TYPE_COLOR[g.type]};padding:6px 0 0">
          ${g.items.length ? g.items.map((w) => {
            const nd = (g.type === 'credit' || g.type === 'loan') ? E.nextDue(w, TODAY) : null; const due = nd ? E.diffDays(TODAY, nd) : null; const used = (g.type === 'credit' || g.type === 'loan') && Number(w.limit) > 0 ? Math.round(Math.max(0, bal[w.name] || 0) / Number(w.limit) * 100) : null;
            return `<button class="acctrow" data-act="acctOpen" data-id="${w.id}"><span class="ring" style="border-color:${TYPE_COLOR[g.type]}"></span><span class="acctname"><span style="font-size:17px;font-weight:800">${esc(w.name)}</span>${due != null || used != null ? `<span class="small">${due != null ? `<span class="${due <= 3 ? 'red' : 'muted'}">Due in ${due} day${due === 1 ? '' : 's'}</span>` : ''}${due != null && used != null ? '<span class="muted"> · </span>' : ''}${used != null ? `<span class="${used >= 90 ? 'red' : 'muted'}">${used}% of limit</span>` : ''}</span>` : ''}</span><span class="leader"></span><span class="acctamt">${fmt(bal[w.name] || 0)}</span></button>`;
          }).join('') : `<div class="acctrow"><span class="ring" style="border-color:${TYPE_COLOR[g.type]}"></span><span class="muted">No ${TYPE_LABEL[g.type].toLowerCase()} yet</span></div>`}
          <div class="between" style="border-top:2px solid ${TYPE_COLOR[g.type]};padding:12px 16px 12px 50px;margin-top:6px;opacity:.95"><b style="font-size:17px">Total</b><b style="font-size:17px">${fmt(Math.round(total * 100) / 100)}</b></div>
        </section>`;
      }).join('')}</div>
      <p class="muted small" style="margin:0">Tap an account to see its transactions, correct its balance or pay a card. Edit opening balances from the account’s pencil.</p>
    </section>`;
  }
  function renderWalletForm(scr) {
    const w = scr.wallet;
    const sw = (k) => `<button class="switch ${w[k] ? 'on' : ''}" role="switch" aria-checked="${!!w[k]}" data-act="wtoggle" data-k="${k}" aria-label="In net worth"></button>`;
    return `<section class="screen sub">${header(scr.isNew ? 'Add Account' : 'Edit Account', scr.isNew ? {} : { right: `<button class="iconbtn" data-act="walletDelete" aria-label="Delete account">${svg('trash', 22, 'var(--red)')}</button>` })}
      <label class="field"><span class="lbl">Name</span><input value="${esc(w.name)}" data-wbind="name" placeholder="[Bank] Account"></label>
      ${(() => {
        const kinds = GROUP_KINDS[w.type] || [];
        if (!kinds.some(([v]) => v === w.kind)) w.kind = w.type === 'savings' ? walletKind({ ...w, kind: null }) : kinds[0][0];
        return `<div class="row" style="gap:8px"><div class="field stackfield grow"><label for="wt">Group</label><select id="wt" data-wbind="type" data-rerender="1">${['bank', 'savings', 'credit', 'loan'].map((t) => `<option value="${t}" ${w.type === t ? 'selected' : ''}>${GROUP_NAME[t]}</option>`).join('')}</select></div>
        <div class="field stackfield grow"><label for="wk">Account type</label><select id="wk" data-wbind="kind" data-rerender="1">${kinds.map(([v, l]) => `<option value="${v}" ${w.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>`; })()}
      <label class="field"><span class="lbl">${w.type === 'credit' || w.type === 'loan' ? 'Amount owed' : 'Opening balance'}</span><input inputmode="decimal" value="${esc(w.opening)}" data-wbind="opening"></label>
      <label class="field"><span class="lbl">As of</span><input type="date" value="${esc(w.openingDate)}" data-wbind="openingDate"></label>
      ${(() => {
        const reg = w.type === 'savings' && w.kind !== 'regular';
        if (reg) { if (scr.roomVal == null || scr.roomKind !== w.kind) { scr.roomKind = w.kind; scr.roomVal = roomFor(w.kind) ? String(roomFor(w.kind)) : ''; } }
        const hint = reg ? `Your ${TODAY.slice(0, 4)} ${KIND_LABEL[w.kind]} contribution room, shared by all your ${KIND_LABEL[w.kind]} accounts. Changing it here changes it for every ${KIND_LABEL[w.kind]}.`
          : w.type === 'credit' ? 'Your credit limit.' : w.type === 'loan' ? 'Optional, e.g. for a line of credit.' : 'Optional.';
        return `<label class="field"><span class="lbl">Account limit</span><span class="muted">$</span>${reg ? `<input inputmode="decimal" placeholder="From CRA My Account" value="${esc(scr.roomVal)}" data-xbind="roomVal">` : `<input inputmode="decimal" placeholder="${w.type === 'credit' ? 'e.g. 5000' : 'Optional'}" value="${esc(w.limit || '')}" data-wbind="limit">`}</label>
      <p class="muted small" style="margin:-4px 0 0">${hint}</p>`; })()}
      ${(w.type === 'credit' || w.type === 'loan') ? (() => {
        if (!w.due) w.due = { start: w.dueDay ? E.nextDue(w, TODAY) : '', every: 1, unit: 'month' };
        const units = [['day', 'day(s)'], ['week', 'week(s)'], ['month', 'month(s)'], ['monthStart', 'month(s) · 1st'], ['monthEnd', 'month(s) · last day'], ['year', 'year(s)']];
        const nd = w.due.start ? E.nextDue({ due: { ...w.due, every: Number(w.due.every) || 1 } }, TODAY) : null;
        return `<div class="card" style="gap:10px"><span style="font-weight:800">Payment due</span>
        <div class="row"><div class="field" style="background:var(--card2);flex:0 0 118px;min-width:0"><label for="dev" style="min-width:0">Every</label><input id="dev" type="number" min="1" inputmode="numeric" value="${esc(w.due.every)}" data-wbind="due.every" data-rerender="1" style="width:100%;min-width:0"></div><div class="field grow" style="background:var(--card2);min-width:0"><select style="width:100%;min-width:0" aria-label="Repeat unit" data-wbind="due.unit" data-rerender="1">${units.map(([v, l]) => `<option value="${v}" ${w.due.unit === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
        <label class="field" style="background:var(--card2)"><span class="lbl">Next due date</span><input type="date" value="${esc(w.due.start || '')}" data-wbind="due.start" data-rerender="1"></label>
        <p class="muted small" style="margin:0">${nd ? `Next payment due ${E.fmtDay(nd)}, ${nd.slice(0, 4)} · in ${E.diffDays(TODAY, nd)} day${E.diffDays(TODAY, nd) === 1 ? '' : 's'}.` : 'Pick the next due date to see the countdown on Accounts.'}</p>
      </div>`; })() : ''}
      ${(() => {
        const cur = (scr.grpColor && scr.grpColor !== 'default' && scr.grpColor) || (scr.grpColor !== 'default' && (S.settings.typeColors || {})[w.type]) || getComputedStyle(document.documentElement).getPropertyValue('--' + w.type).trim();
        const swb = (col) => `<button style="background:${col}" class="${String(cur).toLowerCase() === col.toLowerCase() ? 'on' : ''}" data-act="grpColor" data-v="${col}" aria-label="Colour ${col}"></button>`;
        return `<div class="card" style="gap:0;padding:0 16px">
        <button class="wmorebar" data-act="wMore" aria-expanded="${!!scr.moreOpen}" style="min-height:52px"><span style="font-weight:800">More options</span>${svg(scr.moreOpen ? 'chevUp' : 'chevDown', 18, 'var(--muted)', 2.5)}</button>
        ${scr.moreOpen ? `<div style="display:flex;flex-direction:column;gap:6px;padding-bottom:14px">
          <div class="between" style="min-height:48px;border-top:1px solid var(--line)"><span style="font-weight:700">Include in net worth</span>${sw('inNetWorth')}</div>
          <div class="between" style="min-height:48px;border-top:1px solid var(--line)"><span style="font-weight:700">Group colour<span class="muted small" style="display:block;font-weight:400">All ${GROUP_NAME[w.type]} accounts</span></span><button class="grpdot" data-act="grpColorOpen" aria-expanded="${!!scr.colorOpen}" aria-label="Choose group colour" style="background:${cur}"></button></div>
          ${scr.colorOpen ? `<div class="swgrid">${COLOR_FAMILIES.map((f) => f.map(swb).join('')).join('')}</div>
          ${(() => { const custom = (S.settings.customColors || []).filter((x) => !COLOR_CHOICES.some((y) => y.toLowerCase() === x.toLowerCase())); const chosen = (scr.grpColor && scr.grpColor !== 'default') || (scr.grpColor !== 'default' && (S.settings.typeColors || {})[w.type]);
            const isCustom = !!chosen && /^#/.test(cur) && ![...COLOR_CHOICES, ...custom].some((x) => x.toLowerCase() === String(cur).toLowerCase());
            return `<div class="swatches">${custom.map(swb).join('')}<label class="swcustom ${isCustom ? 'on' : ''}" title="Custom colour" style="--c:${/^#/.test(cur) ? cur : '#888888'}"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#888888'}" data-xbind="grpColor" data-rerender="1" aria-label="Pick a custom colour"></label></div>`; })()}${((S.settings.typeColors || {})[w.type] && scr.grpColor !== 'default') || (scr.grpColor && scr.grpColor !== 'default') ? '<button class="linkbtn" style="align-self:flex-start" data-act="grpColor" data-v="">Use default colour</button>' : ''}` : ''}
        </div>` : ''}
      </div>`; })()}
      <p class="warn" id="wwarn" style="margin:0"></p>
      <button class="btn primary" data-act="walletSave">Save</button>
    </section>`;
  }

  function nextOcc(r) {
    const ctx = E.ctxOf(S);
    const occ = E.occurrences(r, TODAY, E.addDays(TODAY, 800), ctx);
    return occ[0] || null;
  }
  function repeatText(r) {
    if (r.pattern === 'payday') return (r.every || 1) > 1 ? `Every ${r.every} pays` : 'Every payday';
    if (r.pattern === 'dom') return `On day ${r.dom} of every month`;
    if (r.unit === 'monthStart') return (r.every || 1) > 1 ? `1st of every ${r.every} months` : '1st of every month';
    if (r.unit === 'monthEnd') return (r.every || 1) > 1 ? `Last day of every ${r.every} months` : 'Last day of every month';
    return `Every ${r.every} ${r.unit}${r.every > 1 ? 's' : ''}`;
  }
  let scrSubs = null;
  const ruleName = (r) => r.template.title || (cat(r.template.sub) || cat(r.template.category) || {}).name || 'Transfer';
  // recurring expenses scheduled in one budget month, grouped by category
  function subsByCat(scr) {
    const first = E.monthKeyFor(S.schedule, S.settings.startDate, hs());
    const mk = scr.month && scr.month >= first ? scr.month : (curMonthKey() < first ? first : curMonthKey());
    const keys = []; for (let k = first; k <= E.shiftKey(mk > first ? mk : first, 12); k = E.shiftKey(k, 1)) keys.push(k);
    const R = recurIn(mk), open = scr.catOpen || {};
    const exp = R.list.filter((t) => t.type === 'expense');
    const parents = S.categories.filter((c) => c.type === 'expense' && !c.parent && R.cat[c.id]).sort((a, b) => R.cat[b.id] - R.cat[a.id]);
    const other = exp.filter((t) => !cat(t.category));
    const mname = (k) => E.MONTHS[Number(k.slice(5)) - 1];
    const row = (t) => `<div class="between" style="font-size:13px;padding-left:52px"><span class="muted">${E.fmtShort(t.date)} · ${esc(t.title || (cat(t.sub) || cat(t.category) || {}).name || '')}</span><span>${money(t.amount)}</span></div>`;
    const nCats = parents.length + (other.length ? 1 : 0), shut = !ui.subsCatOpen;
    if (shut) return `<section class="card" style="gap:0;padding-top:10px;padding-bottom:10px" aria-label="Recurring by category">
      <button class="acctsbtn" style="border:0;margin:0;padding:2px 0" data-act="subsCatToggle" aria-expanded="false"><span class="grow" style="display:flex;flex-direction:column;gap:2px;text-align:left"><h2 class="ctitle" style="margin:0">By category</h2><span class="muted" style="font-size:12px">${mname(mk)} · ${nCats} categor${nCats === 1 ? 'y' : 'ies'}</span></span><b class="red" style="font-size:17px">${money(R.total)}</b>${svg('chevDown', 20, 'var(--muted)', 2.5)}</button></section>`;
    return `<section class="card" style="gap:12px" aria-label="Recurring by category">
      <button class="acctsbtn" style="border:0;margin:0;padding:2px 0" data-act="subsCatToggle" aria-expanded="true"><h2 class="ctitle grow" style="margin:0;text-align:left">By category</h2><b class="red" style="font-size:17px">${money(R.total)}</b>${svg('chevUp', 20, 'var(--muted)', 2.5)}</button>
      <div class="tabs hscroll monthscroll" role="tablist" aria-label="Budget month" style="margin:0 -16px;padding:0 16px">${keys.map((k) => (k.endsWith('-01') && k !== keys[0] ? `<span class="yearmark" aria-hidden="true">${k.slice(0, 4)}</span>` : '') + `<button role="tab" aria-selected="${k === mk}" class="${k === mk ? 'on' : ''}" data-act="subsMonth" data-v="${k}" style="flex:none;padding:0 16px">${mname(k)}</button>`).join('')}</div>
      <span class="muted small">Scheduled in the ${mname(mk)} ${mk.slice(0, 4)} budget month. Skipped payments aren't counted.</span>
      ${parents.length ? parents.map((p) => { const subs = S.categories.filter((x) => x.parent === p.id && R.cat[x.id]); const items = exp.filter((t) => t.category === p.id || (cat(t.category) || {}).parent === p.id); const o = !!open[p.id];
        return `<div style="display:flex;flex-direction:column;gap:6px"><button class="row subscat" data-act="subsCat" data-id="${p.id}" aria-expanded="${o}"><span class="ic" style="width:40px;height:40px;border-radius:20px;background:${p.color};display:flex;align-items:center;justify-content:center;flex:none">${svg(p.icon, 20, '#fff')}</span><b class="grow" style="text-align:left">${esc(p.name)}</b><b>${money(R.cat[p.id])}</b>${svg(o ? 'chevUp' : 'chevDown', 16, 'var(--muted)', 2.5)}</button>
          ${o ? `${subs.map((x) => `<div class="between" style="font-size:14px;padding-left:52px"><span class="ctag" style="background:${p.color}B3">${esc(x.name)}</span><b>${money(R.cat[x.id])}</b></div>`).join('')}${items.map(row).join('')}` : ''}</div>`; }).join('') : `<p class="muted small" style="margin:0">No recurring expenses in ${mname(mk)}.</p>`}
      ${other.length ? `<div class="between" style="font-size:14px"><span class="muted">No category</span><b>${money(other.reduce((x, t) => x + Number(t.amount), 0))}</b></div>` : ''}
    </section>`;
  }
  function renderSubs() {
    scrSubs = ui.stack[ui.stack.length - 1]; const filt = scrSubs.filter || 'all';
    const smode = (S.settings.sort || {}).rules || 'date';
    let rows = S.rules.map((r) => ({ r, next: nextOcc(r) })).filter(({ r, next }) => filt === 'all' || (filt === 'upcoming' && r.active !== false && next && E.diffDays(TODAY, next) <= 30) || (filt === 'paused' && r.active === false));
    if (smode === 'date') rows.sort((a, b) => (a.next || '9999').localeCompare(b.next || '9999'));
    else if (smode === 'az' || smode === 'za') rows.sort((a, b) => ruleName(a.r).localeCompare(ruleName(b.r), 'en', { sensitivity: 'base' }) * (smode === 'za' ? -1 : 1));
    const monthly = S.rules.filter((r) => r.active !== false && r.template.type === 'expense').reduce((s, r) => {
      const a = r.template.amount, f = r.pattern === 'payday' ? 2 / (r.every || 1) : r.pattern === 'dom' ? 1 : r.unit === 'day' ? 365 / 12 / r.every : r.unit === 'week' ? 52 / 12 / r.every : r.unit === 'year' ? 1 / 12 / r.every : 1 / r.every;
      return s + a * f;
    }, 0);
    return `<section class="screen sub">${header('Subscriptions', { right: `<button class="iconbtn" data-act="open" data-v="reorder" data-k="rules" aria-label="Order subscriptions">${svg('sortIc', 20)}</button><button class="iconbtn" data-act="addRecurring" aria-label="Add recurring transaction">${svg('plus', 22)}</button>` })}
      <div class="seg full" role="group" aria-label="Filter">${[['all', 'All'], ['upcoming', 'Upcoming'], ['paused', 'Paused']].map(([k, l]) => `<button class="${filt === k ? 'on' : ''}" data-act="subsFilter" data-v="${k}" aria-pressed="${filt === k}">${l}</button>`).join('')}</div>
      <div class="card" style="align-items:center"><span class="red" style="font-size:30px;font-weight:800">▾ ${money(monthly)}</span><span class="muted">Averaged monthly recurring expenses</span></div>
      ${subsByCat(scrSubs)}
      ${rows.length ? rows.map(({ r, next }) => {
        const c = cat(r.template.category), d = next ? E.diffDays(TODAY, next) : null;
        return `<button class="tx" data-act="ruleMenu" data-id="${r.id}" style="${r.active === false ? 'opacity:.55' : ''}">
          <span class="ic" style="background:${c ? c.color : '#5C5960'}">${svg(c ? c.icon : 'transfer', 22, '#fff')}</span>
          <span class="grow" style="display:flex;flex-direction:column;gap:4px">
            <span class="between"><b style="font-size:15px">${next ? E.fmtShort(next) + ` · ${d === 0 ? 'today' : d + ' day' + (d === 1 ? '' : 's')}` : 'No upcoming dates'}</b><span class="muted small">${repeatText(r)}</span></span>
            <span class="between"><span class="name">${esc(r.template.title || (c && c.name) || 'Transfer')}</span><span class="amt ${r.template.type === 'income' ? 'green' : 'red'}">${r.template.type === 'income' ? '+' : '−'}${money(r.template.amount)}</span></span>
            <span class="row" style="gap:6px;flex-wrap:wrap"><span class="tag">${esc(r.template.wallet)}</span>${c ? `<span class="tag">${esc(c.name)}</span>` : ''}${r.active === false ? '<span class="tag">Paused</span>' : ''}</span>
          </span></button>`;
      }).join('') : `<div class="empty">No recurring transactions yet. Add one with + and choose Recurring.</div>`}
    </section>`;
  }

  // ---------- budgets ----------
  const bnum = (v) => { const n = parseFloat(String(v == null ? '' : v).replace(/[$,%\s]/g, '')); return n > 0 ? n : 0; };
  const r2 = (n) => Math.round(n * 100) / 100;
  const fmtPct = (n) => (Math.round(n * 10) / 10).toString().replace(/\.0$/, '') + '%';
  const budgetIds = () => ['overall'].concat(S.categories.map((c) => c.id), savW().map((w) => 'wallet:' + w.id), debtW().map((w) => 'debt:' + w.id));
  function migrateBudgets() {
    if (!S.budgets.some((b) => !b.month)) return false;
    const first = E.monthKeyFor(S.schedule, S.settings.startDate, hs());
    S.budgets.forEach((b) => { if (!b.month) { b.month = first; b.repeat = true; } });
    return true;
  }
  // values for a month in the given basis, plus repeat flags
  function loadBudgetVals(mk, basis) {
    const vals = {}, rep = {}, from = {};
    const res = {}; budgetIds().forEach((id) => { res[id] = E.budgetFor(S.budgets, id, mk); });
    budgetIds().forEach((id) => {
      const r = res[id];
      rep[id] = r ? !!r.repeat : true;
      if (!r) return;
      if (r.inherited) from[id] = r.from;
      const c = cat(id);
      if (basis === 'pct' && c && c.type === 'expense') {
        if (r.pct != null) vals[id] = String(r.pct);
        else {
          const base = c.parent ? (res[c.parent] || {}).amount : overallFor(mk);
          vals[id] = base ? String(Math.round(r.amount / base * 1000) / 10) : '';
        }
      } else vals[id] = String(r.amount);
    });
    const gmode = {}, gsplit = {}, gafter = {}, gdate = {}, gpick = {};
    savW().forEach((w) => { const cg = customGoal(w, mk); const g = cg ? { ...cg, mode: 'custom' } : yearGoal(w, mk.slice(0, 4)); gmode[w.id] = g ? g.mode : 'month'; gsplit[w.id] = (g && g.split) || 'opt'; gafter[w.id] = (g && g.after) || 'stop'; gdate[w.id] = (cg && cg.date) || `${mk.slice(0, 4)}-12-31`; gpick[w.id] = !!cg && cg.date !== `${mk.slice(0, 4)}-12-31`; if (g) vals['goal:' + w.id] = String(g.amount); });
    return { vals, rep, from, gmode, gsplit, gafter, gdate, gpick };
  }
  function budgetDraft(scr) {
    if (scr.d) return scr.d;
    if (migrateBudgets()) save('budgets');
    scr.month = scr.month || ui.month;
    const basis = S.settings.budgetBasis === 'pct' ? 'pct' : 'amt';
    scr.d = { basis, open: {}, dirty: false, ...loadBudgetVals(scr.month, basis) };
    return scr.d;
  }
  // amounts and percentages for every spend entry. Parents are a share of overall; subs a share of their parent.
  function budgetCalc(d, mk) {
    const R = recurIn(mk);
    const incAmt = {}, incAuto = {}, incSub = {};
    incCatsTop().forEach((c) => { const own = bnum(d.vals[c.id]), subs = r2(S.categories.filter((s) => s.parent === c.id).reduce((t, s) => t + bnum(d.vals[s.id]), 0)); incSub[c.id] = subs; if (own) incAmt[c.id] = r2(own); else { incAmt[c.id] = subs; incAuto[c.id] = subs > 0; } });
    const inc = r2(Object.values(incAmt).reduce((t, v) => t + v, 0));
    const share = {};
    savW().forEach((w) => {
      const m = (d.gmode || {})[w.id] || 'month';
      share[w.id] = m === 'month' ? r2(bnum(d.vals['wallet:' + w.id])) : yearShare(w, mk, draftGoal(d, w, mk), bnum(d.vals['wallet:' + w.id])).share;
    });
    const sav = Object.values(share).reduce((t, v) => t + v, 0);
    const debt = debtW().reduce((t, w) => t + bnum(d.vals['debt:' + w.id]), 0);
    const overall = inc ? r2(inc - sav - debt) : 0;
    const amt = {}, pct = {};
    const one = (id, base) => {
      const n = bnum(d.vals[id]);
      if (!n) { amt[id] = 0; pct[id] = 0; return; }
      if (d.basis === 'pct') { pct[id] = n; amt[id] = base ? r2(base * n / 100) : 0; }
      else { amt[id] = r2(n); pct[id] = base ? n / base * 100 : 0; }
    };
    const parents = S.categories.filter((c) => c.type === 'expense' && !c.parent);
    const auto = {};
    parents.forEach((p) => {
      one(p.id, overall);
      const subs = S.categories.filter((s) => s.parent === p.id);
      subs.forEach((s) => one(s.id, amt[p.id]));
      // parent left blank: its budget is the total of its subcategories
      if (!amt[p.id] && d.basis !== 'pct') { const sum = r2(subs.reduce((t, s) => t + (amt[s.id] || 0), 0)); if (sum) { amt[p.id] = sum; pct[p.id] = overall ? sum / overall * 100 : 0; auto[p.id] = true; subs.forEach((s) => { pct[s.id] = amt[s.id] ? amt[s.id] / sum * 100 : 0; }); } }
    });
    const subsOf = (pid) => S.categories.filter((s) => s.parent === pid);
    const sumAmt = parents.reduce((t, p) => t + amt[p.id], 0);
    const rec = r2(parents.reduce((t, p) => t + (R.cat[p.id] || 0), 0));
    const sumPct = overall ? (rec + sumAmt) / overall * 100 : 0;
    const left = (pid) => { const a = subsOf(pid).reduce((t, s) => t + amt[s.id], 0); return { amt: amt[pid] - a, pct: amt[pid] ? 100 - a / amt[pid] * 100 : 0 }; };
    return { inc, incAmt, incAuto, incSub, sav, debt, share, overall, amt, pct, auto, sumAmt, rec, R, unAmt: r2(overall - rec - sumAmt), unPct: 100 - sumPct, left };
  }
  function budgetHint(d, k, id, parentName) {
    const rc = k.R.cat[id] || 0;
    if (rc) { const ex = k.amt[id] || 0; return `${money(rc)} recurring${ex ? ` + ${money(ex)}${k.auto[id] ? ' from subcategories' : ''} = ${money(rc + ex)}` : ''}`; }
    if (k.auto[id]) return `${money(k.amt[id])} · total of subcategories`;
    if (!bnum(d.vals[id])) return '';
    if (d.basis === 'pct') return k.amt[id] ? money(k.amt[id]) : (parentName ? `Set ${parentName} first` : 'Add income first');
    return k.pct[id] ? `${fmtPct(k.pct[id])} of ${parentName || 'spend'}` : '';
  }
  function incHint(d, k, id) {
    const ri = k.R.inc[id] || 0, sch = ri ? `Scheduled: ${money(ri)}` : '';
    if (k.incAuto[id]) return `${money(k.incAmt[id])} · total of subcategories${sch ? ' · ' + sch : ''}`;
    return sch;
  }
  function incLeft(d, k, id) {
    if (k.incAuto[id] || !bnum(d.vals[id]) || !k.incSub[id]) return '';
    const l = r2(k.incAmt[id] - k.incSub[id]);
    return l < -0.004 ? `Subcategories are ${money(-l)} more than ${esc((cat(id) || {}).name || '')}` : `${money(l)} not in a subcategory`;
  }
  function unallocText(k) {
    if (!k.inc) return { main: 'Add your income above', cls: 'muted' };
    if (k.overall <= 0) return { main: 'Savings and debt use all your income', cls: 'red' };
    if (k.unAmt < -0.004 && k.rec > k.overall) return { main: `−${money(k.rec - k.overall)} · recurring bills are more than allocated spend`, cls: 'red' };
    const over = k.unAmt < -0.004;
    return { main: `${over ? '−' : ''}${money(Math.abs(k.unAmt))} · ${fmtPct(Math.abs(k.unPct))} ${over ? 'over' : 'unallocated'}`, cls: over ? 'red' : 'green' };
  }
  const GOAL_OPTS = {
    mode: [['month', 'Monthly', 'The same budget each month'], ['in', 'Yearly total', 'How much to put in during the year'], ['end', 'Year-end balance', 'What the account should hold by December']],
    split: [['opt', 'Optimized', 'What’s left ÷ months left. Adjusts if you get ahead or fall behind'], ['even', 'Even split', 'The year’s goal spread equally over 12 months'], ['manual', 'Manual', 'Type your own monthly amount']],
    after: [['stop', 'Stop saving', 'Nothing set aside once the goal is reached'], ['keep', 'Keep saving', 'Switch to a set monthly amount once the goal is reached']]
  };
  // a yearly savings goal's summary for the Budgets row and its pop-up
  // the goal being edited in the Budgets draft, in the shape yearShare takes
  function draftGoal(d, w, mk) {
    const m = (d.gmode || {})[w.id] || 'month', prev = (S.settings.customGoals || {})[w.id];
    const g = { mode: m, amount: bnum(d.vals['goal:' + w.id]), split: (d.gsplit || {})[w.id] || 'opt', after: (d.gafter || {})[w.id] || 'stop' };
    if (m === 'custom') { g.date = (d.gdate || {})[w.id] || `${mk.slice(0, 4)}-12-31`; g.setAt = prev && prev.amount === g.amount && prev.date === g.date && prev.setAt ? prev.setAt : mk; }
    return g;
  }
  function savGoalInfo(d, k, w, mk) {
    const m = d.gmode[w.id] || 'month', amount = bnum(d.vals['goal:' + w.id]), sp = d.gsplit[w.id] || 'opt';
    const dg = draftGoal(d, w, mk), ys = yearShare(w, mk, dg, bnum(d.vals['wallet:' + w.id]));
    const spl = { opt: 'Optimized', even: 'Even split', manual: 'Manual' }[sp];
    const label = !amount ? (m === 'custom' ? 'Custom goal' : 'Yearly total') : (m === 'custom' ? `${money(amount)} by ${fmtMonYr(dg.date)} · ${spl}` : `${money(amount)} this year · ${spl}`);
    const pc = amount ? Math.max(0, Math.min(100, Math.round(ys.have / amount * 100))) : 0;
    const prog = `${money(ys.have)} of ${money(amount)} · ${pc}%${ys.reached ? ' · goal reached' : ys.past ? ' · date passed' : m === 'custom' ? ` · ${ys.monthsLeft} month${ys.monthsLeft === 1 ? '' : 's'} left` : ''}`;
    return { amount, ys, label, pc, prog };
  }
  function renderBudgets(scr) {
    const d = budgetDraft(scr), k = budgetCalc(d, scr.month);
    const pctMode = d.basis === 'pct';
    const input = (id, ph, unit) => `<span class="bin">${unit === '$' ? '<span class="muted">$</span>' : ''}<input inputmode="decimal" placeholder="${ph}" value="${esc(d.vals[id] || '')}" data-bv="${id}">${unit === '%' ? '<span class="muted">%</span>' : ''}</span>`;
    const rep = (id) => `<button class="iconbtn brep ${d.rep[id] ? 'on' : ''} ${bnum(d.vals[id]) ? '' : 'hide'}" data-act="budgetRepeat" data-id="${id}" aria-pressed="${!!d.rep[id]}" aria-label="Repeat every month">${svg('repeat', 18, 'currentColor')}</button>`;
    const mk = scr.month, mname = (k) => E.MONTHS[Number(k.slice(5)) - 1];
    const first = E.monthKeyFor(S.schedule, S.settings.startDate, hs());
    const keys = []; for (let k = first; k <= E.shiftKey(mk > first ? mk : first, 12); k = E.shiftKey(k, 1)) keys.push(k);
    const prevK = E.shiftKey(mk, -1);
    const unit = pctMode ? '%' : '$';
    const parentRow = (p) => {
      const subs = S.categories.filter((s) => s.parent === p.id);
      const open = !!d.open[p.id];
      const lf = k.left(p.id);
      return `<div class="card brow-card">
        <div class="brow"><span class="ic" style="background:${p.color}">${svg(p.icon, 18, '#fff')}</span>
          <span class="grow bname"><b>${esc(p.name)}</b><span class="muted small" data-hint="${p.id}">${budgetHint(d, k, p.id)}</span></span>
          ${input(p.id, '—', unit)}${rep(p.id)}
          ${subs.length ? `<button class="iconbtn bchev" data-act="budgetToggle" data-id="${p.id}" aria-label="${open ? 'Hide' : 'Show'} ${esc(p.name)} subcategories" aria-expanded="${open}">${svg(open ? 'chevUp' : 'chevDown', 18, 'var(--muted)')}</button>` : '<span class="bchev"></span>'}
        </div>
        ${subs.length && open ? subs.map((s) => `<div class="brow sub"><span class="dot" style="background:${s.color};width:10px;height:10px"></span>
            <span class="grow bname"><span style="font-weight:700">${esc(s.name)}</span><span class="muted small" data-hint="${s.id}">${budgetHint(d, k, s.id, p.name)}</span></span>
            ${input(s.id, '—', unit)}${rep(s.id)}<span class="bchev"></span></div>`).join('') + `<div class="muted small bleft" data-left="${p.id}">${k.amt[p.id] ? `${money(lf.amt)} · ${fmtPct(lf.pct)} of ${esc(p.name)} not in a subcategory` : ''}</div>` : ''}
      </div>`;
    };
    const incRow = (p) => {
      const subs = S.categories.filter((s) => s.parent === p.id), open = !!d.open[p.id];
      return `<div class="brow-card" style="display:flex;flex-direction:column;gap:2px"><div class="brow"><span class="dot" style="background:${p.color};width:10px;height:10px"></span><span class="grow bname"><b>${esc(p.name)}</b><span class="muted small" data-ihint="${p.id}">${incHint(d, k, p.id)}</span></span>${input(p.id, '—', '$')}${rep(p.id)}
        ${subs.length ? `<button class="iconbtn bchev" data-act="budgetToggle" data-id="${p.id}" aria-label="${open ? 'Hide' : 'Show'} ${esc(p.name)} subcategories" aria-expanded="${open}">${svg(open ? 'chevUp' : 'chevDown', 18, 'var(--muted)')}</button>` : '<span class="bchev"></span>'}</div>
        ${subs.length && open ? subs.map((s) => `<div class="brow sub"><span class="dot" style="background:${s.color};width:8px;height:8px"></span><span class="grow bname"><span style="font-weight:700">${esc(s.name)}</span><span class="muted small" data-ihint="${s.id}">${incHint(d, k, s.id)}</span></span>${input(s.id, '—', '$')}${rep(s.id)}<span class="bchev"></span></div>`).join('') + `<div class="muted small bleft" data-ileft="${p.id}">${incLeft(d, k, p.id)}</div>` : ''}</div>`;
    };
    const yr = mk.slice(0, 4);
    const savRow = (w) => {
      const m = d.gmode[w.id] || 'month', yearly = m !== 'month';
      if (!yearly) {
        const rs = k.R.sav[w.name] || 0;
        return `<div class="savrow"><div class="brow"><span class="dot" style="background:var(--savings);width:10px;height:10px"></span>
          <button class="grow bname savname" data-act="savEdit" data-id="${w.id}" aria-label="Change goal for ${esc(w.name)}"><b>${esc(w.name)}</b><span class="muted small" style="display:flex;align-items:center;gap:2px">Monthly${rs ? ` · scheduled ${money(rs)}` : ''}${svg('chevRight', 14, 'var(--muted)', 2.5)}</span></button>
          ${input('wallet:' + w.id, '—', '$')}${rep('wallet:' + w.id)}</div></div>`;
      }
      const g = savGoalInfo(d, k, w, mk);
      return `<button class="savrow savbtn" data-act="savEdit" data-id="${w.id}" aria-label="Edit goal for ${esc(w.name)}">
        <span class="brow"><span class="dot" style="background:var(--savings);width:10px;height:10px"></span><span class="grow bname"><b>${esc(w.name)}</b><span class="muted small">${g.label}</span></span>
          <span class="savmo"><b data-gshare="${w.id}">${money(k.share[w.id] || 0)}</b><span class="muted small">this month</span></span>${svg('chevRight', 18, 'var(--muted)', 2.5)}</span>
        ${g.amount ? `<span class="savbar" aria-hidden="true"><span data-gbar="${w.id}" style="width:${g.pc}%"></span></span><span class="muted small" data-gprog="${w.id}">${g.prog}</span>` : '<span class="muted small">Tap to enter the goal</span>'}
      </button>`;
    };
    ui.bcol = ui.bcol || {};
    // collapsible section: header shows the section's total so it's useful even when closed
    const bsec = (key, title, total, body) => { const open = !ui.bcol[key]; return `<button class="bsechead" data-act="bsecToggle" data-v="${key}" aria-expanded="${open}"><h2>${title}</h2><span class="muted" id="bst-${key}">${money(total)}</span>${svg(open ? 'chevUp' : 'chevDown', 18, 'var(--muted)', 2.5)}</button>${open ? body : ''}`; };
    return `<section class="screen sub">${header('Budgets')}
      <div class="tabs hscroll monthscroll" role="tablist" aria-label="Budget month" style="margin:0 -16px;padding:0 16px">${keys.map((k) => (k.endsWith('-01') && k !== keys[0] ? `<span class="yearmark" aria-hidden="true">${k.slice(0, 4)}</span>` : '') + `<button role="tab" aria-selected="${k === mk}" aria-label="${mname(k)} ${k.slice(0, 4)}" class="${k === mk ? 'on' : ''}" data-act="budgetMonth" data-v="${k}" style="flex:none;padding:0 18px">${mname(k)}</button>`).join('')}</div>
      ${(() => { const bm = E.budgetMonth(S.schedule, mk, hs()); return `<p class="muted" style="margin:0;font-size:13px">${E.fmtShort(bm.start)} – ${E.fmtShort(bm.end)}</p>`; })()}
      <div class="between"><span class="muted small" style="display:flex;align-items:center;gap:6px">${svg('repeat', 16, 'var(--pink)')} = same every month until you change it</span>${mk > first ? `<button class="chip" style="height:36px" data-act="budgetCopy">Copy ${mname(prevK)}</button>` : ''}</div>
      <div class="card" style="gap:6px" id="bsum">${budgetSumHtml(k)}</div>
      ${bsec('inc', 'Income', k.inc, `<div class="card" style="gap:4px">${incCatsTop().map(incRow).join('')}</div>`)}
      ${bsec('sav', 'Savings', k.sav, `<div class="card" style="gap:0;padding-top:4px;padding-bottom:4px">${savW().map(savRow).join('') || '<span class="muted small">No savings accounts yet.</span>'}</div>`)}
      ${bsec('debt', 'Debt', k.debt, `<p class="muted small" style="margin:0">Extra you plan to pay toward card carryover and loans this month.</p>
      <div class="card" style="gap:4px">${debtW().map((w) => { const owed = E.balances(S, TODAY)[w.name] || 0; return `<div class="brow"><span class="dot" style="background:${TYPE_COLOR[w.type]};width:10px;height:10px"></span><span class="grow bname"><b>${esc(w.name)}</b><span class="muted small">${owed > 0.004 ? `Owes ${money(owed)}` : 'Paid off'}</span></span>${input('debt:' + w.id, '—', '$')}${rep('debt:' + w.id)}</div>`; }).join('') || '<span class="muted small">No credit cards or loans.</span>'}</div>`)}
      ${bsec('cat', 'Categories', k.rec + k.sumAmt, `<div class="between"><p class="muted small" style="margin:0;flex:1">${pctMode ? 'Percent of allocated spend. Subcategories are a percent of their parent.' : 'Dollar amounts. Each shows its share of allocated spend (subcategories: share of their parent).'} Leave blank for no budget.</p>
        <div class="seg" role="group" aria-label="Budget categories by"><button class="${pctMode ? '' : 'on'}" data-act="budgetBasis" data-v="amt" aria-pressed="${!pctMode}">$</button><button class="${pctMode ? 'on' : ''}" data-act="budgetBasis" data-v="pct" aria-pressed="${pctMode}">%</button></div></div>
      ${S.categories.filter((c) => c.type === 'expense' && !c.parent).map(parentRow).join('')}`)}
      <p class="warn" id="bwarn" style="margin:0"></p>
      <button class="btn primary" data-act="budgetSave">Save budgets</button>
    </section>`;
  }
  function budgetSumHtml(k) {
    const ua = unallocText(k);
    const ln = (l, v, cls) => `<div class="between" style="font-size:14px"><span class="muted">${l}</span><span class="${cls || ''}">${v}</span></div>`;
    return `${ln('Income', money(k.inc), 'green')}${ln('Savings', (k.sav > 0.004 ? '−' : '') + money(k.sav))}${ln('Debt', (k.debt > 0.004 ? '−' : '') + money(k.debt))}
      <div class="between" style="border-top:1px solid var(--line);padding-top:8px;margin-top:2px"><b style="font-size:17px">Allocated Spend</b><b style="font-size:20px" class="${k.overall < 0 ? 'red' : ''}">${k.overall < 0 ? '−' : ''}${money(Math.abs(k.overall))}</b></div>
      ${ln('Recurring bills', money(k.rec))}
      ${ln('Discretionary Allocation', money(k.sumAmt))}
      <div class="between"><span class="muted small">Left to allocate</span><b class="${ua.cls}" id="bunalloc">${ua.main}</b></div>`;
  }
  function goalHint(d, k, w, mk) {
    const m = d.gmode[w.id], amt = bnum(d.vals['goal:' + w.id]);
    if (!amt) return m === 'custom' ? 'Enter the target balance.' : 'Enter the goal for the year.';
    const ys = yearShare(w, mk, draftGoal(d, w, mk), bnum(d.vals['wallet:' + w.id]));
    const have = m === 'custom' ? `Balance ${money(ys.have)}` : `${money(ys.have)} put in so far`;
    if (ys.left <= 0.004) return `${have} · goal reached · ${money(k.share[w.id])} this month`;
    if (ys.past) return `${have} · the goal's date has passed · ${money(k.share[w.id])} this month`;
    const opt = r2(ys.left / ys.monthsLeft);
    return `${have} · ${money(ys.left)} to go · ${money(k.share[w.id])} this month${ys.split !== 'opt' ? ` (optimized would be ${money(opt)})` : ` over ${ys.monthsLeft} month${ys.monthsLeft === 1 ? '' : 's'} left`}`;
  }
  // live update of hints and the unallocated line while typing (no re-render, so focus stays put)
  function budgetRefresh(scr) {
    const d = scr.d, k = budgetCalc(d, scr.month);
    S.categories.filter((c) => c.type === 'expense').forEach((c) => {
      const el = document.querySelector(`[data-hint="${c.id}"]`);
      if (el) el.textContent = budgetHint(d, k, c.id, c.parent ? (cat(c.parent) || {}).name : '');
      const lf = document.querySelector(`[data-left="${c.id}"]`);
      if (lf) { const l = k.left(c.id); lf.textContent = k.amt[c.id] ? `${money(l.amt)} · ${fmtPct(l.pct)} of ${c.name} not in a subcategory` : ''; }
    });
    S.categories.filter((c) => c.type === 'income').forEach((c) => {
      const el = document.querySelector(`[data-ihint="${c.id}"]`); if (el) el.textContent = incHint(d, k, c.id);
      const lf = document.querySelector(`[data-ileft="${c.id}"]`); if (lf) lf.textContent = incLeft(d, k, c.id);
    });
    document.querySelectorAll('.brep').forEach((b) => b.classList.toggle('hide', !bnum(d.vals[b.dataset.id])));
    const bs = document.getElementById('bsum'); if (bs) bs.innerHTML = budgetSumHtml(k);
    [['inc', k.inc], ['sav', k.sav], ['debt', k.debt], ['cat', k.rec + k.sumAmt]].forEach(([key, v]) => { const e = document.getElementById('bst-' + key); if (e) e.textContent = money(v); });
    savW().forEach((w) => { const g = document.querySelector(`[data-ghint="${w.id}"]`); if (g) g.textContent = goalHint(d, k, w, scr.month);
      document.querySelectorAll(`[data-gshare="${w.id}"]`).forEach((e) => { e.textContent = money(k.share[w.id] || 0); });
      const gi = (d.gmode[w.id] || 'month') !== 'month' ? savGoalInfo(d, k, w, scr.month) : null; if (gi) { document.querySelectorAll(`[data-gprog="${w.id}"]`).forEach((e) => { e.textContent = gi.prog; }); const bar = document.querySelector(`[data-gbar="${w.id}"]`); if (bar) bar.style.width = gi.pc + '%'; } });
  }

  function renderCategories(scr) {
    scr.open = scr.open || {};
    const block = (type) => S.categories.filter((c) => c.type === type && !c.parent).map((p) => {
      const subs = S.categories.filter((s) => s.parent === p.id);
      const open = !!scr.open[p.id];
      return `
      <div class="card" style="gap:6px">
        <div class="row" style="gap:4px"><button class="acctrow grow" style="padding:0;min-height:48px" data-act="catEdit" data-id="${p.id}"><span class="ic" style="width:40px;height:40px;border-radius:14px;background:${p.color};display:flex;align-items:center;justify-content:center">${svg(p.icon, 20, '#fff')}</span><span class="grow" style="display:flex;flex-direction:column;align-items:flex-start"><b style="font-size:16px">${esc(p.name)}</b>${subs.length ? `<span class="muted small">${subs.length} subcategor${subs.length === 1 ? 'y' : 'ies'}</span>` : ''}</span></button>
        <button class="iconbtn bchev" data-act="catToggle" data-id="${p.id}" aria-expanded="${open}" aria-label="${open ? 'Hide' : 'Show'} ${esc(p.name)} subcategories">${svg(open ? 'chevUp' : 'chevDown', 18, 'var(--muted)')}</button></div>
        ${open ? subs.map((s) => `<button class="acctrow" style="padding:0 0 0 24px;min-height:44px" data-act="catEdit" data-id="${s.id}"><span style="width:30px;height:30px;border-radius:10px;background:${s.color};display:flex;align-items:center;justify-content:center">${svg(s.icon, 16, '#fff')}</span><span class="grow" style="font-weight:700">${esc(s.name)}</span></button>`).join('') + `<button class="chip" style="height:36px;align-self:flex-start;margin-left:24px" data-act="catNew" data-parent="${p.id}">+ Subcategory</button>` : ''}
      </div>`;
    }).join('');
    return `<section class="screen sub">${header('Categories', { right: `<button class="iconbtn" data-act="open" data-v="reorder" data-k="categories" aria-label="Order categories">${svg('sortIc', 20)}</button><button class="iconbtn" data-act="catNew" data-type="expense" aria-label="Add category">${svg('plus', 22)}</button>` })}
      <p class="muted small" style="margin:0">Tap a category or subcategory to change its name, icon or tile colour.</p>
      <h2>Expense</h2>${block('expense')}<h2>Income</h2>${block('income')}
    </section>`;
  }
  function renderCatForm(scr) {
    const c = scr.cat;
    return `<section class="screen sub">${header(scr.isNew ? (c.parent ? 'Add Subcategory' : 'Add Category') : 'Edit Category', scr.isNew ? {} : { right: `<button class="iconbtn" data-act="catDelete" aria-label="Delete category">${svg('trash', 22, 'var(--red)')}</button>` })}
      <div class="row" style="justify-content:center"><span style="width:80px;height:80px;border-radius:26px;background:${c.color};display:flex;align-items:center;justify-content:center">${svg(c.icon, 40, '#fff', 1.8)}</span></div>
      <label class="field"><span class="lbl">Name</span><input value="${esc(c.name)}" data-cbind="name" placeholder="Name"></label>
      ${scr.isNew ? `<h2>Type</h2><div class="seg" role="group" aria-label="Category type">${['expense', 'income'].map((t) => `<button class="${c.type === t ? 'on' : ''}" data-act="catType" data-v="${t}" aria-pressed="${c.type === t}" style="padding:0 16px">${t === 'expense' ? 'Expense' : 'Income'}</button>`).join('')}</div>
      <h2>Subcategory of</h2><div class="hscroll row" style="gap:8px"><button class="chip ${!c.parent ? 'on' : ''}" data-act="catParent" data-v="">None</button>${S.categories.filter((x) => x.type === c.type && !x.parent).map((x) => `<button class="chip ${c.parent === x.id ? 'on' : ''}" data-act="catParent" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : ''}
      <section class="card collapser">
        <button class="row catrow collapsebar" data-act="coloursToggle" aria-expanded="${!!scr.coloursOpen}"><b class="grow">${scr.coloursOpen ? 'Hide colours' : 'View colours'}</b>${svg(scr.coloursOpen ? 'chevUp' : 'chevDown', 18, 'var(--muted)', 2.5)}</button>
        ${scr.coloursOpen ? (() => {
          const sw = (col) => `<button style="background:${col}" class="${c.color.toLowerCase() === col.toLowerCase() ? 'on' : ''}" data-act="catColor" data-v="${col}" aria-label="Colour ${col}"></button>`;
          const custom = (S.settings.customColors || []).filter((x) => !COLOR_CHOICES.some((y) => y.toLowerCase() === x.toLowerCase()));
          const isCustom = ![...COLOR_CHOICES, ...(S.settings.customColors || [])].some((x) => x.toLowerCase() === c.color.toLowerCase());
          return `<div class="collapsebody">
            <div class="swgrid">${COLOR_FAMILIES.map((f) => f.map(sw).join('')).join('')}</div>
            <div class="swatches">${custom.map(sw).join('')}<label class="swcustom ${isCustom ? 'on' : ''}" title="Custom colour" style="--c:${c.color}"><input type="color" value="${c.color}" data-cbind="color" data-rerender="1" aria-label="Pick a custom colour"></label></div>
            <p class="muted small" style="margin:0">Tap the rainbow circle to pick any colour. Custom colours you save are added to this palette.</p>
          </div>`; })() : ''}
      </section>
      <section class="card collapser">
        <button class="row catrow collapsebar" data-act="iconsToggle" aria-expanded="${!!scr.iconsOpen}"><b class="grow">${scr.iconsOpen ? 'Hide icons' : 'View icons'}</b>${svg(scr.iconsOpen ? 'chevUp' : 'chevDown', 18, 'var(--muted)', 2.5)}</button>
        ${scr.iconsOpen ? `<div class="collapsebody">${ICON_GROUPS.map(([g, list]) => `<h3 class="icongrp">${g}</h3><div class="grid4">${list.map((i) => `<button class="cattile ${c.icon === i ? 'on' : ''}" data-act="catIcon" data-v="${i}" aria-label="${i}"><span class="t" style="background:${c.color}">${svg(i, 26, '#fff')}</span></button>`).join('')}</div>`).join('')}</div>` : ''}
      </section>
      <p class="warn" id="cwarn" style="margin:0"></p>
      <button class="btn primary" data-act="catSave">Save</button>
    </section>`;
  }

  const FREQ_LABEL = { semimonthly: 'Twice a month', monthly: 'Monthly', biweekly: 'Every 2 weeks', weekly: 'Weekly' };
  const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const dayName = (d) => (Number(d) >= 31 ? 'last day' : ord(Number(d)));
  const schedText = (x) => x.frequency === 'semimonthly' ? `Twice a month · ${dayName(x.day1)} & ${dayName(x.day2)}` : x.frequency === 'monthly' ? `Monthly · ${dayName(x.day1)}` : `${FREQ_LABEL[x.frequency]} · from ${E.fmtShort(x.anchor)}`;
  function renderSettings(scr) {
    if (!scr.sc) { const { history, ...cur } = S.schedule; scr.sc = { ...cur, effectiveFrom: TODAY < S.settings.startDate ? S.settings.startDate : TODAY }; }
    const sc = scr.sc;
    const segs = E.segments(S.schedule).slice().reverse();
    const yrs = [...new Set(S.holidays.map((h) => h.date.slice(0, 4)))];
    const t = th();
    const segRow = (label, key, opts) => `<div class="between" style="gap:10px;min-height:48px"><span style="font-weight:800">${label}</span><div class="seg" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button class="${t[key] === v ? 'on' : ''}" data-act="themeSet" data-k="${key}" data-v="${v}" aria-pressed="${t[key] === v}" style="padding:0 12px;min-width:0">${l}</button>`).join('')}</div></div>`;
    const sample = { id: 'sample', date: TODAY, type: 'expense', category: (S.categories.find((c) => c.name === 'Food') || S.categories[0] || {}).id, sub: null, title: 'Dinner out', note: 'Preview', amount: 42.5, wallet: (S.wallets.find((w) => w.type === 'credit') || S.wallets[0] || {}).name, tags: ['date night'] };
    return `<section class="screen sub">${header('Theme & Style')}
      <div class="card" style="gap:10px" aria-label="Preview">
        <span class="ml2">Preview</span>
        <div class="previewtx">${txView(sample).replace(/data-act="[^"]*"/g, 'tabindex="-1"')}</div>
        <div class="bar3" style="font-size:16px"><span class="green">▴ ${money(2150)}</span><span class="red">▾ ${money(642.18)}</span><span>= ${money(1507.82)}</span></div>
        ${bar(64, 'var(--pink)', 10)}
      </div>
      <div class="card" style="gap:4px">
        ${segRow('Theme', 'mode', [['system', 'System'], ['dark', 'Dark'], ['light', 'Light']])}
        <div style="display:flex;flex-direction:column;gap:8px;padding:6px 0"><span style="font-weight:800">Accent colour</span><div class="swatches">${ACCENTS.map(([n, d]) => `<button style="background:${d}" class="${t.accent === n ? 'on' : ''}" data-act="themeSet" data-k="accent" data-v="${n}" aria-label="${n}"></button>`).join('')}<label class="swcustom ${t.accent === 'custom' ? 'on' : ''}" title="Custom colour" style="--c:${t.accentCustom || '#EFA2B5'}"><input type="color" value="${t.accentCustom || '#EFA2B5'}" data-accent="1" aria-label="Pick a custom accent colour"></label></div></div>
        ${segRow('Text size', 'font', [['s', 'S'], ['m', 'M'], ['l', 'L']])}
        ${segRow('Icon shape', 'shape', [['rounded', 'Rounded'], ['circle', 'Circle']])}
        ${segRow('Transactions', 'layout', [['expanded', 'Expanded'], ['compact', 'Compact']])}
        ${segRow('Net totals', 'net', [['colourful', 'Colourful'], ['simple', 'Simple']])}
        ${segRow('Progress bars', 'bars', [['simple', 'Simple'], ['wavy', 'Wavy']])}
        <div class="between" style="min-height:48px"><span style="font-weight:800">Animations</span><button class="switch ${t.anim ? 'on' : ''}" role="switch" aria-checked="${t.anim}" data-act="themeSet" data-k="anim" data-v="${t.anim ? '' : '1'}" aria-label="Animations"></button></div>
      </div>
      <div class="card"><h2>Pay schedule</h2>
        <div class="field" style="background:var(--card2)"><label for="freq">Frequency</label><select id="freq" data-sbind="frequency" data-rerender="1">${[['semimonthly', 'Twice a month'], ['monthly', 'Monthly'], ['biweekly', 'Every 2 weeks'], ['weekly', 'Weekly']].map(([v, l]) => `<option value="${v}" ${sc.frequency === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        ${sc.frequency === 'semimonthly' || sc.frequency === 'monthly' ? `<div class="field" style="background:var(--card2)"><label for="day1">Pay 1 day</label><select id="day1" data-sbind="day1">${Array.from({ length: 30 }, (_, i) => i + 1).concat([31]).map((d) => `<option value="${d}" ${Number(sc.day1) === d ? 'selected' : ''}>${d === 31 ? 'Last day of month' : ord(d)}</option>`).join('')}</select></div>` : ''}
        ${sc.frequency === 'semimonthly' ? `<div class="field" style="background:var(--card2)"><label for="day2">Pay 2 day</label><select id="day2" data-sbind="day2">${Array.from({ length: 30 }, (_, i) => i + 1).concat([31]).map((d) => `<option value="${d}" ${Number(sc.day2) === d ? 'selected' : ''}>${d === 31 ? 'Last day of month' : ord(d)}</option>`).join('')}</select></div>` : ''}
        ${sc.frequency === 'biweekly' || sc.frequency === 'weekly' ? `<label class="field" style="background:var(--card2)"><span class="lbl">Any payday</span><input type="date" value="${sc.anchor}" data-sbind="anchor"></label>` : ''}
        <label class="field" style="background:var(--card2)"><span class="lbl">Starts from</span><input type="date" value="${sc.effectiveFrom}" data-sbind="effectiveFrom"></label>
        <p class="muted small" style="margin:0">Changes apply from the first payday on or after this date. Earlier months keep their pay dates. Paydays on a weekend or holiday move to the business day before.</p>
        <button class="btn primary" data-act="scheduleSave">Save pay schedule</button>
        <h2 style="margin-top:6px">History</h2>
        ${segs.map((x, i) => `<div class="between" style="font-size:14px;padding:4px 0"><span>${esc(schedText(x))}</span><span class="muted">${i === 0 ? 'since' : 'from'} ${E.fmtShort(x.effectiveFrom || S.settings.startDate)}${x.effectiveFrom ? ' ' + x.effectiveFrom.slice(0, 4) : ''}</span></div>`).join('')}
      </div>
      <div class="card"><h2>Bank holidays</h2>
        ${yrs.map((y) => `<details><summary style="font-weight:800;padding:6px 0">${y}</summary>${S.holidays.filter((h) => h.date.startsWith(y)).sort((a, b) => a.date.localeCompare(b.date)).map((h) => `<div class="between" style="padding:6px 0"><span>${E.fmtDay(h.date)} · ${esc(h.name)}</span><button class="chip" style="height:32px" data-act="holDel" data-v="${h.date}|${esc(h.name)}">Remove</button></div>`).join('')}</details>`).join('')}
        <div class="row" style="min-width:0"><input type="date" id="holDate" class="field" style="min-height:44px;flex:1;min-width:0;width:0"><input id="holName" class="field" placeholder="Name" style="min-height:44px;flex:1;min-width:0;width:0"></div>
        <button class="btn" data-act="holAdd">Add holiday</button>
      </div>
    </section>`;
  }


  // ---------- closed months ----------
  const closedKeys = () => S.settings.closed || [];
  // a date belongs to the budget month it falls in (Dec 31 is January's when January's pay lands that day)
  const lockKey = (date) => E.monthKeyFor(S.schedule, date, hs());
  const isLocked = (date) => !!date && closedKeys().includes(lockKey(date));
  const lockMsg = (date) => `${monthLabel(lockKey(date))} is closed. Reopen it in More → Close Month to change it.`;
  const shortName = (n) => (n || '').replace(/^\[[^\]]+\]\s*/, '');

  // ---------- account detail ----------
  function renderAcct(scr) {
    const w = S.wallets.find((x) => x.id === scr.id);
    if (!w) return `<section class="screen sub">${header('Account')}<div class="empty">This account was deleted.</div></section>`;
    const bal = E.balances(S, TODAY)[w.name] || 0;
    const owed = w.type === 'credit' || w.type === 'loan';
    const list = E.transactionsInRange(S, w.openingDate || '2000-01-01', E.addDays(TODAY, 62)).filter((t) => t.wallet === w.name || t.toWallet === w.name).sort((a, b) => (a.date < b.date ? 1 : -1));
    const shown = list.slice(0, scr.more ? 1000 : 60);
    const H = hs(), curK = E.monthKeyFor(S.schedule, TODAY, H), bm = E.budgetMonth(S.schedule, curK, H);
    const pay = bm.pays.find((p) => TODAY >= p.start && TODAY <= p.end) || bm.pays[0];
    const charged = pay ? list.filter((t) => t.type === 'expense' && t.wallet === w.name && t.date >= pay.start && t.date <= pay.end).reduce((x, t) => x + Number(t.amount), 0) : 0;
    const nd = (w.type === 'credit' || w.type === 'loan') ? E.nextDue(w, TODAY) : null; const due = nd ? E.diffDays(TODAY, nd) : null;
    const color = TYPE_COLOR[w.type];
    return `<section class="screen sub">${header(shortName(w.name) || w.name, { right: `<button class="iconbtn" data-act="walletEdit" data-id="${w.id}" aria-label="Edit account">${svg('pencil', 20)}</button>` })}
      <div class="card" style="gap:6px;border-left:4px solid ${color}">
        <span class="muted small">${esc(w.name)} · ${TYPE_LABEL[w.type].replace(/s$/, '')}</span>
        <span style="font-size:32px;font-weight:800" class="${bal === 0 ? '' : owed ? (bal > 0 ? 'red' : 'green') : (bal > 0 ? 'green' : 'red')}">${owed && bal > 0 ? 'Owing ' : ''}${signed(owed ? Math.abs(bal) : bal)}</span>
        ${due != null ? `<span class="small ${due <= 3 ? 'red' : 'muted'}">Payment due ${E.fmtDay(nd)} · in ${due} day${due === 1 ? '' : 's'}</span>` : ''}
        ${(w.type === 'credit' || w.type === 'loan') && Number(w.limit) > 0 ? (() => { const lim = Number(w.limit), owe = Math.max(0, bal), pc = Math.round(owe / lim * 100); return `<div style="display:flex;flex-direction:column;gap:4px;margin-top:4px">${bar(pc, pc >= 90 ? 'var(--red)' : w.type === 'loan' ? 'var(--loan)' : 'var(--credit)', 8)}<div class="between muted" style="font-size:12px"><span>${pc}% of ${money(lim)} limit</span><span>${money(Math.max(0, lim - owe))} available</span></div></div>`; })() : ''}
        ${owed && pay ? `<span class="muted small">To be paid · ${pay.label} (${E.fmtShort(pay.start)} – ${E.fmtShort(pay.end)}): <b style="color:var(--text)">${money(charged)}</b></span>` : ''}
      </div>
      <div class="grid2">
        <button class="btn" data-act="correctOpen" data-id="${w.id}">Correct balance</button>
        ${owed ? `<button class="btn" data-act="payOpen" data-id="${w.id}">Pay ${w.type === 'loan' ? 'loan' : 'card'}</button>` : `<button class="btn" data-act="addFor" data-id="${w.id}">Add transaction</button>`}
      </div>
      ${owed ? `<button class="btn outline" data-act="addFor" data-id="${w.id}">Add transaction (e.g. interest as Bills &amp; Fees)</button>` : ''}
      <h2 style="margin:4px 0 0">Transactions</h2>
      ${shown.length ? dayGroups(shown, []) : `<div class="empty">No transactions on this account yet.</div>`}
      ${list.length > shown.length ? `<button class="btn outline" data-act="acctMore">Show all ${list.length}</button>` : ''}
    </section>`;
  }

  // ---------- close month ----------
  function firstOpenMonth() {
    const H = hs();
    let k = E.monthKeyFor(S.schedule, S.settings.startDate, H);
    const cur = E.monthKeyFor(S.schedule, TODAY, H);
    while (closedKeys().includes(k) && k < cur) k = E.shiftKey(k, 1);
    return k;
  }
  // Close Month bank check: the bank balance you type for each account, kept per month on the screen
  const reconVal = (scr, mk, w) => { const v = ((scr.bank || {})[mk + '|' + w.id]); if (v == null || String(v).trim() === '') return null; const n = parseFloat(String(v).replace(/[$,\s]/g, '')); return isNaN(n) ? null : r2(n); };
  const reconDiff = (scr, mk, w, endBal) => { const v = reconVal(scr, mk, w); if (v == null) return null; const d = r2(v - (endBal[w.name] || 0)); return Math.abs(d) < 0.005 ? 0 : d; };
  function reconStat(scr, mk, w, endBal) {
    const d = reconDiff(scr, mk, w, endBal), owed = w.type === 'credit' || w.type === 'loan';
    if (d == null) return { text: '', cls: '', hint: '' };
    if (d === 0) return { text: '✓ Matches', cls: 'green', hint: '' };
    const hint = owed ? (d < 0 ? "The app thinks you owe more. Look for a payment that's missing, dated later, or has From and To swapped." : 'Your bank says you owe more. Look for a purchase that is missing from the app.')
      : (d > 0 ? 'Your bank has more than the app. Look for missing income or an expense entered twice.' : 'The app has more than your bank. Look for a purchase or transfer that is missing from the app.');
    return { text: `Off by ${money(Math.abs(d))}`, cls: 'red', hint };
  }
  function reconRow(scr, mk, w, endBal, asOf, closed) {
    const st = reconStat(scr, mk, w, endBal), owed = w.type === 'credit' || w.type === 'loan', v = (scr.bank || {})[mk + '|' + w.id] || '';
    return `<div style="display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--line)">
      <div class="between"><b>${esc(w.name)}</b><span class="small ${st.cls}" style="font-weight:800" data-rstat="${w.id}">${st.text}</span></div>
      <div class="row" style="gap:10px"><span class="muted small grow">App ${money(endBal[w.name] || 0)}${owed ? ' owed' : ''}</span>
        <label class="field grow" style="background:var(--card2);min-height:44px;padding:0 12px"><span class="muted small">Bank</span><input inputmode="decimal" placeholder="—" value="${esc(v)}" data-rbind="${mk}|${w.id}" data-rerender="1" aria-label="${esc(w.name)} balance at your bank" style="text-align:right"></label></div>
      ${st.hint ? `<p class="muted small" style="margin:0">${st.hint}</p>
      <div class="row" style="gap:8px"><button class="btn outline grow" style="min-height:44px" data-act="reconSee" data-v="${esc(w.name)}">See entries</button>${closed ? '' : `<button class="btn grow" style="min-height:44px" data-act="correctOpen" data-id="${w.id}" data-v="${asOf}">Add a correction</button>`}</div>` : ''}
    </div>`;
  }
  function renderClose(scr) {
    scr.month = scr.month || firstOpenMonth();
    const H = hs(), mk = scr.month, bm = E.budgetMonth(S.schedule, mk, H);
    const closed = closedKeys().includes(mk);
    const asOf = bm.end < TODAY ? bm.end : TODAY;
    const endBal = E.balances(S, asOf), startBal = E.balances(S, E.addDays(bm.start, -1));
    const inMonth = S.transactions.filter((t) => !t.deleted && t.date >= bm.start && t.date <= bm.end);
    const inv = S.wallets.filter((w) => w.type === 'savings');
    const debts = S.wallets.filter((w) => w.type === 'credit' || w.type === 'loan');
    // Net balance = carryover + charges so far + charges still scheduled this month − payments made so far.
    // Payments (and credits) only count once their date arrives; scheduled charges count right away.
    const monthAll = E.transactionsInRange(S, bm.start, bm.end);
    const card = (w) => {
      let charges = 0, sched = 0, pays = 0;
      monthAll.forEach((t) => {
        if (t.date < (w.openingDate || '0000')) return;
        const a = Number(t.amount) || 0, later = t.date > asOf;
        if (t.wallet === w.name) {
          if (t.type === 'expense' || t.type === 'transfer') { if (later) sched += a; else charges += a; } // purchases, or money moved out of the card
          else if (later) return;
          else if (t.type === 'income') pays += a; // refunds or income landing on the card
          else if (t.type === 'adjustment') { if (a > 0) pays += a; else charges -= a; }
        }
        if (t.type === 'transfer' && t.toWallet === w.name && !later) pays += a;
      });
      charges = r2(charges); sched = r2(sched); pays = r2(pays);
      const carry = startBal[w.name] || 0;
      return { w, carry, charges, sched, pays, end: r2(carry + charges + sched - pays) };
    };
    const cards = debts.map(card);
    const carryTotal = cards.reduce((x, c) => x + Math.max(0, c.end), 0);
    const ended = bm.end < TODAY;
    return `<section class="screen sub">${header('Close Month')}
      ${monthChips(mk, 'closeMonth')}
      <p class="muted" style="margin:0;font-size:13px">${E.fmtShort(bm.start)} – ${E.fmtShort(bm.end)} · ${closed ? '<b class="green">Closed</b>' : ended ? 'Ready to close' : `Ends ${E.fmtDay(bm.end)}`}</p>
      <section class="card" style="gap:10px">
        ${(() => { const all = S.wallets.filter((w) => ['bank', 'savings', 'credit', 'loan'].includes(w.type)); const typed = all.filter((w) => reconVal(scr, mk, w) != null); const ok = typed.filter((w) => reconDiff(scr, mk, w, endBal) === 0);
          return `<div class="between" style="align-items:baseline"><h2 class="ctitle">1 · Check with your bank</h2>${typed.length ? `<span class="small ${ok.length === typed.length ? 'green' : 'red'}" style="font-weight:800">${ok.length} of ${typed.length} match</span>` : ''}</div>
        <p class="muted small" style="margin:0">Type each balance from your bank on ${E.fmtShort(asOf)}${all.some((w) => w.type === 'credit' || w.type === 'loan') ? ' (for cards and loans, what you owe)' : ''}.</p>
        ${all.map((w) => reconRow(scr, mk, w, endBal, asOf, closed)).join('')}`; })()}
      </section>
      <section class="card" style="gap:10px">
        <h2 class="ctitle">2 · Cards &amp; loans</h2>
        ${ended ? '' : `<p class="muted small" style="margin:0">Net balance = carryover + charges (including ones still scheduled this month) − payments made so far. Scheduled payments count on their date.</p>`}
        ${(() => { const owed = cards.reduce((x, c) => x + Math.max(0, c.carry + c.charges + c.sched), 0), paid = cards.reduce((x, c) => x + Math.min(c.pays, Math.max(0, c.carry + c.charges + c.sched)), 0); const pc = owed > 0 ? Math.round(paid / owed * 100) : 100;
          return owed > 0.004 ? `<div style="display:flex;flex-direction:column;gap:6px;padding-bottom:8px;border-bottom:1px solid var(--line)"><div class="between" style="align-items:baseline"><span class="muted small">Paid this month</span><span><b class="${pc >= 100 ? 'green' : ''}" style="font-size:20px">${money(paid)}</b><span class="muted"> of ${money(owed)} · ${pc}%</span></span></div>${bar(pc, 'var(--green)', 10)}<span class="muted" style="font-size:12px">${pc >= 100 ? 'Every card and loan is paid off for the month.' : `${money(owed - paid)} still owing across your cards and loans.`}</span></div>` : ''; })()}
        ${cards.map((c) => { const due = Math.max(0, c.carry + c.charges + c.sched), pc = due > 0 ? Math.min(100, Math.round(c.pays / due * 100)) : 100; return `<div style="display:flex;flex-direction:column;gap:4px">
          <div class="between"><b>${esc(c.w.name)}</b>${!closed && c.end > 0.004 ? `<button class="chip" style="height:36px" data-act="payOpen" data-id="${c.w.id}">Pay</button>` : due > 0.004 ? '<span class="green small" style="font-weight:800">Paid off</span>' : ''}</div>
          ${due > 0.004 ? `${bar(pc, 'var(--green)', 6)}<span class="muted" style="font-size:12px">${money(Math.min(c.pays, due))} of ${money(due)} paid · ${pc}%</span>` : ''}
          <div class="lines" style="font-size:13px">
            <span class="between"><span>Carryover from last month</span><span>${money(c.carry)}</span></span>
            <span class="between"><span>${ended ? 'Charges this month' : 'Charges so far'}</span><span class="red">+ ${money(c.charges)}</span></span>
            ${c.sched > 0.004 ? `<span class="between"><span>Scheduled charges</span><span class="red">+ ${money(c.sched)}</span></span>` : ''}
            <span class="between"><span>${ended ? 'Payments &amp; credits' : 'Payments so far'}</span><span class="green">− ${money(c.pays)}</span></span>
            <span class="between" style="color:var(--text);font-weight:800;border-top:1px solid var(--line);padding-top:4px"><span>${c.end > 0.004 ? 'Net balance' : c.end < -0.004 ? 'Credit on the card' : c.carry + c.charges + c.sched > 0.004 ? 'Paid off' : 'Nothing owing'}</span><span>${money(Math.abs(c.end))}</span></span>
          </div></div>`; }).join('') || '<p class="muted small" style="margin:0">No cards or loans.</p>'}
      </section>
      <section class="card" style="gap:8px">
        <h2 class="ctitle">3 · ${closed ? 'Closed' : 'Close'}</h2>
        <p class="muted small" style="margin:0">${closed ? `${monthLabel(mk)} is locked so it can't be changed by accident. ${money(carryTotal)} carried over on cards and loans.` : `Closing locks ${monthLabel(mk)} against edits. ${money(carryTotal)} on cards and loans carries into ${monthLabel(E.shiftKey(mk, 1))} automatically.`}</p>
        ${closed ? `<button class="btn outline" data-act="reopenMonth" data-v="${mk}">Reopen ${monthLabel(mk)}</button>` : `<button class="btn primary" data-act="closeIt" data-v="${mk}">${ended ? '' : 'Close early · '}Close ${monthLabel(mk)}</button>`}
      </section>
    </section>`;
  }

  // ---------- calendar ----------
  function renderCalendar(scr) {
    scr.month = scr.month || ui.month;
    const H = hs(), mk = scr.month, bm = E.budgetMonth(S.schedule, mk, H);
    const list = E.transactionsInRange(S, bm.start, bm.end);
    const net = {}, inc = {}, out = {}, xfer = {};
    list.forEach((t) => {
      const a = Number(t.amount) || 0, d = t.date;
      const add = (o, v) => { o[d] = (o[d] || 0) + v; };
      if (t.type === 'income') { add(inc, a); add(net, a); }
      else if (t.type === 'expense') { add(out, a); add(net, -a); }
      else if (t.type === 'transfer') {
        const k = E.classify(S, t), sv = k.savings, ln = k.debt;
        if (ln) { add(out, ln); add(net, -ln); if (a - ln > 0.004) add(xfer, a - ln); } // paying an old card/loan balance: money out
        else if (sv > 0) { add(out, sv); add(net, -sv); }   // into savings: money out
        else if (sv < 0) { add(inc, -sv); add(net, -sv); }  // out of savings: money back
        else add(xfer, a);                                  // card/loan payment or other move: shown, not counted
      }
    });
    const tIn = Object.values(inc).reduce((x, v) => x + v, 0), tOut = Object.values(out).reduce((x, v) => x + v, 0);
    // grid from the Sunday on/before the start to the Saturday on/after the end
    let d = E.addDays(bm.start, -E.dow(bm.start));
    const last = E.addDays(bm.end, 6 - E.dow(bm.end));
    const cells = [];
    for (; d <= last; d = E.addDays(d, 1)) cells.push(d);
    const sel = scr.day && scr.day >= bm.start && scr.day <= bm.end ? scr.day : null;
    const kf = (n) => { const a = Math.abs(n); return a >= 1000 ? (Math.round(a / 100) / 10).toString().replace(/\.0$/, '') + 'k' : Math.round(a).toString(); };
    return `<section class="screen sub">${header('Calendar')}
      ${monthChips(mk, 'calMonth')}
      <div class="card" style="padding:10px 12px"><div class="bar3" style="font-size:16px"><span class="green">▴ ${money(tIn)}</span><span class="red">▾ ${money(tOut)}</span><span>= ${signed(tIn - tOut)}</span></div></div>
      <div class="calgrid" role="grid" aria-label="${monthLabel(mk)}">
        ${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => `<span class="calhd" aria-hidden="true">${x}</span>`).join('')}
        ${cells.map((c) => { const inM = c >= bm.start && c <= bm.end; const n = net[c] || 0; const has = inc[c] || out[c]; const xo = !has && xfer[c];
          return `<button class="calday ${inM ? '' : 'off'} ${c === TODAY ? 'today' : ''} ${c === sel ? 'sel' : ''}" ${inM ? `data-act="calDay" data-v="${c}"` : 'disabled'} aria-label="${E.fmtDay(c)}${has ? `, net ${signed(n)}` : ''}${inM && xfer[c] ? ', card payment or transfer' : ''}"><span class="dn">${Number(c.slice(8))}</span>${inM && has ? `<span class="dv ${n > 0.004 ? 'green' : n < -0.004 ? 'red' : 'muted'}">${n > 0.004 ? '+' : n < -0.004 ? '−' : ''}${kf(n)}</span>` : ''}${inM && xfer[c] ? `<span class="dx${xo ? ' solo' : ''}" aria-hidden="true">⇄</span>` : ''}</button>`; }).join('')}
      </div>
      ${sel ? (() => { const day = list.filter((t) => t.date === sel).sort((a, b) => (a.type > b.type ? 1 : -1)); return day.length ? dayGroups(day, []) : `<div class="empty">Nothing on ${E.fmtDay(sel)}.</div>`; })() : '<p class="muted small" style="margin:0;text-align:center">Tap a day to see its transactions. Savings moves and loan payments count toward a day’s net. ⇄ marks card payments and other transfers, which don’t count.</p>'}
    </section>`;
  }

  // ---------- search ----------
  function renderSearch(scr) {
    const q = (scr.q || '').trim().toLowerCase();
    let list = S.transactions.filter((t) => !t.deleted);
    let title = 'Search';
    if (scr.catId) {
      const c = cat(scr.catId); title = c ? c.name : 'Category';
      const bm = scr.month ? E.budgetMonth(S.schedule, scr.month, hs()) : null;
      list = (bm ? E.transactionsInRange(S, bm.start, bm.end) : list).filter((t) => t.type === 'expense' && (t.category === scr.catId || t.sub === scr.catId || (cat(t.category) || {}).parent === scr.catId) && (!scr.range || (t.date >= scr.range[0] && t.date <= scr.range[1])));
    }
    if (q) {
      const num = parseFloat(q.replace(/[$,]/g, ''));
      list = list.filter((t) => {
        const c = cat(t.category), sb = cat(t.sub);
        const hay = [t.title, t.note, c && c.name, sb && sb.name, t.wallet, t.toWallet, (t.tags || []).map((g) => '#' + g).join(' ')].join(' ').toLowerCase();
        return hay.includes(q) || (!isNaN(num) && Math.abs(Number(t.amount) - num) < 0.005);
      });
    }
    list = list.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 200);
    const total = list.filter((t) => t.type === 'expense').reduce((x, t) => x + Number(t.amount), 0);
    return `<section class="screen sub">${header(title)}
      <label class="field"><span class="sr">Search</span>${svg('search', 18, 'var(--muted)')}<input id="searchbox" type="search" placeholder="${scr.catId ? 'Filter' : 'Search title, note, #tag, category, account or amount'}" value="${esc(scr.q || '')}" data-qbind="1" autocomplete="off"></label>
      ${scr.catId && scr.month ? `<p class="muted" style="margin:0;font-size:13px">${monthLabel(scr.month)} · ${list.length} transaction${list.length === 1 ? '' : 's'} · <span class="red">${money(total)}</span></p>` : ''}
      <div id="searchres">${q || scr.catId ? (list.length ? dayGroups(list, []) : '<div class="empty">No matches.</div>') : '<div class="empty">Type to search every transaction.</div>'}</div>
    </section>`;
  }

  // ---------- data sync & export ----------
  const SYNC_TABLES = ['transactions', 'rules', 'skips', 'wallets', 'categories', 'budgets', 'holidays', 'settings'];
  const dirty = () => { try { return JSON.parse(localStorage.getItem('bt-dirty') || '[]'); } catch (e) { return []; } };
  const setDirty = (arr) => { try { localStorage.setItem('bt-dirty', JSON.stringify(arr)); } catch (e) { /* storage blocked */ } };
  function markDirty(table) { if (!SYNC_TABLES.includes(table)) return; const d = dirty(); if (!d.includes(table)) { d.push(table); setDirty(d); } scheduleSync(); }
  let syncTimer = null, syncing = false;
  function scheduleSync() {
    const cfg = S.settings.sync || {};
    if (!cfg.url || !cfg.key) return;
    clearTimeout(syncTimer); syncTimer = setTimeout(() => { if (navigator.onLine) syncNow(true); }, 4000);
  }
  async function callScript(payload) {
    const cfg = S.settings.sync || {};
    const res = await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: cfg.key, ...payload }) });
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || 'The script said no');
    return j;
  }
  const tableRows = (t) => (t === 'settings' ? [{ id: 'settings', ...S.settings }] : S[t]);
  async function syncNow(quiet) {
    if (syncing) return;
    const cfg = S.settings.sync || {};
    if (!cfg.url || !cfg.key) { if (!quiet) toast('Add your script URL and key first'); return; }
    const d = dirty();
    const tables = quiet ? d : SYNC_TABLES;
    if (!tables.length) { if (!quiet) toast('Already up to date'); return; }
    syncing = true; if (!quiet) render();
    try {
      const body = {}; tables.forEach((t) => { body[t] = tableRows(t); });
      await callScript({ action: 'sync', tables: body });
      setDirty(dirty().filter((t) => !tables.includes(t)));
      S.settings.sync = { ...cfg, lastSync: new Date().toISOString(), lastError: null };
      await DBH.save('settings');
      if (!quiet) toast('Synced to Google Sheets');
    } catch (err) {
      S.settings.sync = { ...cfg, lastError: String(err.message || err) };
      await DBH.save('settings');
      if (!quiet) toast('Sync failed — check the URL and key');
    }
    syncing = false;
    const top = ui.stack[ui.stack.length - 1]; if (top && top.name === 'sync') render();
  }
  function renderSync(scr) {
    const cfg = S.settings.sync || {};
    scr.url = scr.url != null ? scr.url : (cfg.url || ''); scr.key = scr.key != null ? scr.key : (cfg.key || '');
    const pend = dirty();
    return `<section class="screen sub">${header('Data Sync')}
      <section class="card" style="gap:10px">
        <h2 class="ctitle">Google Sheets backup</h2>
        <p class="muted small" style="margin:0">Your data lives on this phone. Changes copy one way to your Sheet a few seconds after you make them, whenever you're online.</p>
        <label class="field" style="background:var(--card2)"><span class="lbl">Script URL</span><input value="${esc(scr.url)}" data-ybind="url" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"></label>
        <div class="field" style="background:var(--card2)"><label for="synckey" class="lbl">Access key</label><input id="synckey" type="${scr.showKey ? 'text' : 'password'}" value="${esc(scr.key)}" data-ybind="key" placeholder="The key in your script" autocomplete="off" autocapitalize="off" spellcheck="false" style="min-width:0"><button class="linkbtn" data-act="toggleKey" aria-pressed="${!!scr.showKey}" style="flex:none">${scr.showKey ? 'Hide' : 'Show'}</button></div>
        <button class="btn outline" data-act="syncSaveCfg">Save connection</button>
        <div class="lines" style="font-size:13px">
          <span class="between"><span>Last sync</span><span>${cfg.lastSync ? new Date(cfg.lastSync).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never'}</span></span>
          <span class="between"><span>Waiting to sync</span><span>${pend.length ? pend.length + ' table' + (pend.length === 1 ? '' : 's') : 'Nothing'}</span></span>
          ${cfg.lastError ? `<span class="red">Last error: ${esc(cfg.lastError)}</span>` : ''}
        </div>
        <button class="btn primary" data-act="syncNow" ${syncing ? 'disabled' : ''}>${syncing ? 'Syncing…' : 'Sync now'}</button>
        <details><summary style="font-weight:800;padding:6px 0">How to set up the Sheet</summary>
          <ol class="muted small" style="margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px">
            <li>Create an empty Google Sheet (e.g. "Budget Tracker").</li>
            <li>Extensions → Apps Script. Delete what's there and paste the script from <b>sheets-sync.gs</b> in the app's files.</li>
            <li>Change the <b>ACCESS_KEY</b> line to a long password only you know.</li>
            <li>Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Copy the URL.</li>
            <li>Paste the URL and your key above, tap Save connection, then Sync now.</li>
          </ol></details>
      </section>
      <section class="card" style="gap:10px">
        <h2 class="ctitle">Restore</h2>
        <p class="muted small" style="margin:0">For a new or wiped phone: replaces everything on this phone with what's in your Sheet.</p>
        <button class="btn outline" data-act="restoreAsk">Restore from Sheet</button>
      </section>
    </section>`;
  }
  const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  function download(name, text) {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function exportCsv(kind, from, to) {
    if (kind === 'transactions') {
      const rows = S.transactions.filter((t) => !t.deleted && (!from || t.date >= from) && (!to || t.date <= to)).sort((a, b) => (a.date > b.date ? 1 : -1));
      const head = ['Date', 'Budget month', 'Type', 'Category', 'Subcategory', 'Title', 'Note', 'Amount', 'From account', 'To account', 'Recurring', 'ID'];
      const lines = [head.join(',')].concat(rows.map((t) => { const c = cat(t.category), sb = cat(t.sub); const pc = c && c.parent ? cat(c.parent) : null;
        return [t.date, monthLabel(E.monthKeyFor(S.schedule, t.date, hs())), t.type, pc ? pc.name : c ? c.name : '', sb ? sb.name : (pc ? c.name : ''), t.title, t.note, Number(t.amount).toFixed(2), t.wallet, t.toWallet || '', t.ruleId ? 'yes' : '', t.id].map(csvCell).join(','); }));
      download(`budget-transactions${from ? '-' + from : ''}.csv`, lines.join('\n'));
    } else {
      const rows = tableRows(kind); const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
      download(`budget-${kind}.csv`, [keys.join(',')].concat(rows.map((r) => keys.map((k) => csvCell(typeof r[k] === 'object' && r[k] !== null ? JSON.stringify(r[k]) : r[k])).join(','))).join('\n'));
    }
  }
  function renderExport(scr) {
    scr.from = scr.from || ''; scr.to = scr.to || '';
    return `<section class="screen sub">${header('Export')}
      <section class="card" style="gap:10px">
        <h2 class="ctitle">Transactions (CSV)</h2>
        <div class="grid2"><label class="field" style="background:var(--card2)"><span class="lbl">From</span><input type="date" value="${scr.from}" data-xbind="from"></label><label class="field" style="background:var(--card2)"><span class="lbl">To</span><input type="date" value="${scr.to}" data-xbind="to"></label></div>
        <p class="muted small" style="margin:0">Leave the dates blank for everything. Opens in Sheets, Excel or Numbers.</p>
        <button class="btn primary" data-act="exportTx">Download transactions</button>
      </section>
      <section class="card" style="gap:8px">
        <h2 class="ctitle">Other tables</h2>
        <div class="grid2">${['budgets', 'categories', 'wallets', 'rules'].map((k) => `<button class="btn outline" data-act="exportTable" data-v="${k}">${{ budgets: 'Budgets', categories: 'Categories', wallets: 'Accounts', rules: 'Recurring' }[k]}</button>`).join('')}</div>
      </section>
    </section>`;
  }


  // ---------- ordering (accounts and categories) ----------
  const WTYPES = ['bank', 'savings', 'credit', 'loan'];
  function applySort(kind, mode) {
    const cmp = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) * (mode === 'za' ? -1 : 1);
    if (kind === 'wallets') S.wallets = WTYPES.flatMap((t) => S.wallets.filter((w) => w.type === t).sort(cmp)).concat(S.wallets.filter((w) => !WTYPES.includes(w.type)));
    else {
      const parents = (type) => S.categories.filter((c) => c.type === type && !c.parent).sort(cmp);
      S.categories = ['expense', 'income'].flatMap((type) => parents(type).flatMap((p) => [p].concat(S.categories.filter((c) => c.parent === p.id).sort(cmp))));
    }
  }
  function renderReorder(scr) {
    const kind = scr.kind, mode = (S.settings.sort || {})[kind] || (kind === 'rules' ? 'date' : 'custom');
    const row = (id, label, sub, color, icon) => `<div class="rrow" data-id="${id}">${icon ? `<span class="ic" style="width:32px;height:32px;border-radius:10px;background:${color};display:flex;align-items:center;justify-content:center;flex:none">${svg(icon, 16, '#fff')}</span>` : `<span class="ring" style="border-color:${color}"></span>`}<span class="grow" style="font-weight:${sub ? 600 : 800}">${esc(label)}</span>${mode === 'custom' ? `<span class="rhandle" role="button" aria-label="Drag to reorder ${esc(label)}">${svg('grip', 20, 'var(--muted)', 3.2)}</span>` : ''}</div>`;
    let lists = '';
    if (kind === 'rules') lists = `<div class="rlist" data-group="r:all">${S.rules.map((r) => { const c = cat(r.template.category); return row(r.id, ruleName(r), false, c ? c.color : '#5C5960', c ? c.icon : 'transfer'); }).join('')}</div>`;
    else if (kind === 'wallets') lists = WTYPES.map((t) => { const items = S.wallets.filter((w) => w.type === t); return items.length ? `<h2 style="margin:4px 0 0">${TYPE_LABEL[t]}</h2><div class="rlist" data-group="w:${t}">${items.map((w) => row(w.id, w.name, false, TYPE_COLOR[t])).join('')}</div>` : ''; }).join('');
    else lists = ['expense', 'income'].map((type) => `<h2 style="margin:4px 0 0">${type === 'expense' ? 'Expense' : 'Income'}</h2><div class="rlist" data-group="c:${type}">${S.categories.filter((c) => c.type === type && !c.parent).map((c) => row(c.id, c.name, false, c.color, c.icon)).join('')}</div>`).join('')
      + (mode === 'custom' ? S.categories.filter((p) => !p.parent && S.categories.some((c) => c.parent === p.id)).map((p) => `<h2 style="margin:4px 0 0">${esc(p.name)} subcategories</h2><div class="rlist" data-group="s:${p.id}">${S.categories.filter((c) => c.parent === p.id).map((c) => row(c.id, c.name, true, c.color, c.icon)).join('')}</div>`).join('') : '');
    return `<section class="screen sub">${header(kind === 'wallets' ? 'Order accounts' : kind === 'rules' ? 'Order subscriptions' : 'Order categories')}
      <div class="seg full" role="group" aria-label="Sort">${(kind === 'rules' ? [['date', 'Next date'], ['az', 'A–Z'], ['za', 'Z–A'], ['custom', 'Custom']] : [['az', 'A–Z'], ['za', 'Z–A'], ['custom', 'Custom']]).map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" data-act="sortMode" data-v="${k}" aria-pressed="${mode === k}">${l}</button>`).join('')}</div>
      <p class="muted small" style="margin:0">${mode === 'custom' ? 'Drag the handle to move a row. The order is used everywhere in the app.' : mode === 'date' ? 'Sorted by the next payment date, soonest first. Choose Custom to drag rows into your own order.' : 'Sorted alphabetically. Choose Custom to drag rows into your own order.'}</p>
      ${lists}
    </section>`;
  }
  // drag to reorder: pointer events on .rhandle, rows swap as the dragged row passes their midpoint
  (function setupDrag() {
    let drag = null;
    document.addEventListener('pointerdown', (e) => {
      const h = e.target.closest('.rhandle'); if (!h) return;
      const rowEl = h.closest('.rrow'), list = rowEl.parentElement;
      e.preventDefault(); h.setPointerCapture(e.pointerId);
      const r = rowEl.getBoundingClientRect();
      drag = { rowEl, list, startY: e.clientY, offset: 0, h: r.height + 6 };
      rowEl.classList.add('dragging');
    });
    document.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dy = e.clientY - drag.startY;
      drag.rowEl.style.transform = `translateY(${dy - drag.offset}px)`;
      const prev = drag.rowEl.previousElementSibling, next = drag.rowEl.nextElementSibling;
      if (dy - drag.offset > drag.h / 2 && next) { drag.list.insertBefore(next, drag.rowEl); drag.offset += drag.h; drag.rowEl.style.transform = `translateY(${dy - drag.offset}px)`; }
      else if (dy - drag.offset < -drag.h / 2 && prev) { drag.list.insertBefore(drag.rowEl, prev); drag.offset -= drag.h; drag.rowEl.style.transform = `translateY(${dy - drag.offset}px)`; }
    });
    const end = async () => {
      if (!drag) return;
      const { rowEl, list } = drag; drag = null;
      rowEl.classList.remove('dragging'); rowEl.style.transform = '';
      const ids = [...list.querySelectorAll('.rrow')].map((x) => x.dataset.id);
      const [g] = list.dataset.group.split(':');
      const arr = g === 'w' ? S.wallets : g === 'r' ? S.rules : S.categories;
      const pos = arr.map((x, i) => (ids.includes(x.id) ? i : -1)).filter((i) => i >= 0);
      const moved = ids.map((id) => arr.find((x) => x.id === id));
      if (g === 'c') {
        // parents move together with their subcategories
        const type = list.dataset.group.split(':')[1];
        const others = S.categories.filter((c) => (c.parent ? (cat(c.parent) || {}).type : c.type) !== type);
        S.categories = moved.flatMap((p) => [p].concat(S.categories.filter((c) => c.parent === p.id))).concat(others);
      } else pos.forEach((p, i) => { arr[p] = moved[i]; });
      await save(g === 'w' ? 'wallets' : g === 'r' ? 'rules' : 'categories');
    };
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  })();
  const SCREENS = {
    add: renderAdd,
    accounts: renderAccounts, wallet: renderWalletForm, subs: renderSubs, budgets: renderBudgets, categories: renderCategories, cat: renderCatForm, settings: renderSettings,
    calendar: renderCalendar, help: renderHelp, reorder: renderReorder, close: renderClose, sync: renderSync, export: renderExport, acct: renderAcct, search: renderSearch,
    placeholder: placeholder('Coming soon', '')
  };

  // ---------- sheets ----------
  const SHEETS = {
    unskip: (sh) => {
      const r = S.rules.find((x) => x.id === sh.ruleId); const name = r ? (r.template.title || (cat(r.template.category) || {}).name || 'Recurring') : 'Recurring';
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Skipped payment" data-stop="1">
        <div class="between"><div style="display:flex;flex-direction:column;gap:2px"><h3 style="margin:0">${esc(name)}</h3><span class="muted small">Skipped · ${E.fmtDay(sh.date)}, ${sh.date.slice(0, 4)}</span></div><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <button class="btn primary" data-act="unskipOne" data-id="${sh.ruleId}" data-v="${sh.date}">Undo skip</button>
      </div></div>`;
    },
    sumWallet: () => `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Filter by account" data-stop="1">
        <div class="between"><h3>Show account</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <div class="acctgroup" style="border-color:var(--pink)"><button class="acctrow" data-act="sumWalletSet" data-v="" role="radio" aria-checked="${!ui.sumWallet}"><span class="ring" style="border-color:var(--pink);background:${!ui.sumWallet ? 'var(--pink)' : 'transparent'}"></span><b class="grow" style="text-align:left">All accounts</b></button></div>
        ${WTYPES.map((t) => { const items = S.wallets.filter((w) => w.type === t); return items.length ? `<div class="acctgroup" style="border-color:${TYPE_COLOR[t]}">${items.map((w) => `<button class="acctrow" data-act="sumWalletSet" data-v="${esc(w.name)}" role="radio" aria-checked="${ui.sumWallet === w.name}"><span class="ring" style="border-color:${TYPE_COLOR[t]};background:${ui.sumWallet === w.name ? TYPE_COLOR[t] : 'transparent'}"></span><b class="grow" style="text-align:left">${esc(w.name)}</b></button>`).join('')}</div>` : ''; }).join('')}
      </div></div>`,
    presets: () => `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Presets" data-stop="1">
        <div class="between"><h3>Presets</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <p class="muted small" style="margin:0">Tap a preset on Add Transaction to fill in everything but the date. Make one with “Save as preset”.</p>
        ${(S.settings.presets || []).map((pr) => `<div class="between" style="min-height:48px"><span><b>${esc(pr.name)}</b> <span class="muted">· ${money(pr.tmpl.amount)} · ${esc(pr.tmpl.wallet || '')}</span></span><button class="iconbtn" style="background:transparent" data-act="presetDel" data-id="${pr.id}" aria-label="Delete ${esc(pr.name)}">${svg('trash', 20, 'var(--red)')}</button></div>`).join('')}
      </div></div>`,
    correct: (sh) => {
      const w = S.wallets.find((x) => x.id === sh.id);
      const cur = E.balances(S, sh.date)[w.name] || 0;
      const owed = w.type === 'credit' || w.type === 'loan';
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Correct balance" data-stop="1">
        <div class="between"><h3>Correct ${esc(shortName(w.name))}</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <p class="muted small" style="margin:0">${w.openingDate && sh.date <= w.openingDate ? `This account starts tracking on ${E.fmtDay(w.openingDate)}. Type its ${owed ? 'amount owing' : 'balance'} on that day and it becomes the starting balance.` : `The app has ${money(cur)}${owed ? ' owing' : ''} on ${E.fmtShort(sh.date)}. Type the real ${owed ? 'amount owing' : 'balance'}; the difference is saved as a balance correction.`}</p>
        <label class="field" style="background:var(--card2)"><span class="lbl">Real ${owed ? 'owing' : 'balance'}</span><span class="muted">$</span><input id="realbal" inputmode="decimal" placeholder="${cur.toFixed(2)}" autocomplete="off"></label>
        <p class="warn" id="cbwarn" style="margin:0"></p>
        <button class="btn primary" data-act="correctSave" data-id="${w.id}" data-v="${sh.date}">Save correction</button>
      </div></div>`;
    },
    pay: (sh) => {
      const w = S.wallets.find((x) => x.id === sh.id);
      const owe = Math.max(0, E.balances(S, TODAY)[w.name] || 0);
      const from = S.wallets.filter((x) => x.type === 'bank' || x.type === 'savings');
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Pay" data-stop="1">
        <div class="between"><h3>Pay ${esc(shortName(w.name))}</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <p class="muted small" style="margin:0">Owing ${money(owe)}. This saves a transfer from the account below to ${esc(shortName(w.name))}. Paying for purchases you've entered doesn't count as spend again; paying a balance from before you started the app does.</p>
        <label class="field" style="background:var(--card2)"><span class="lbl">Amount</span><span class="muted">$</span><input id="payamt" inputmode="decimal" value="${owe ? owe.toFixed(2) : ''}" autocomplete="off"></label>
        <div class="field" style="background:var(--card2)"><label for="payfrom">From</label><select id="payfrom">${from.map((x) => `<option value="${esc(x.name)}" ${x === from.find((y) => y.type === 'bank') ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
        <label class="field" style="background:var(--card2)"><span class="lbl">Date</span><input id="paydate" type="date" value="${w.openingDate && TODAY < w.openingDate ? w.openingDate : TODAY}" ${w.openingDate ? `min="${w.openingDate}"` : ''}></label>
        ${w.openingDate && TODAY < w.openingDate ? `<p class="muted small" style="margin:-4px 0 0">This card's balance starts ${E.fmtShort(w.openingDate)}, so payments need to be on or after that date.</p>` : ''}
        <p class="warn" id="paywarn" style="margin:0"></p>
        <button class="btn primary" data-act="paySave" data-id="${w.id}">Save payment</button>
      </div></div>`;
    },
    perPick: () => {
      const bm = E.budgetMonth(S.schedule, ui.month, hs()), rx = sumRange();
      const tab = ui.perTab || (rx ? (rx.kind === 'custom' ? 'custom' : 'year') : 'month');
      const cur = rx ? null : ui.sumPeriod != null && ui.sumPeriod < bm.pays.length ? ui.sumPeriod : 'all';
      const dot = (on) => `<span class="ring" style="border-color:var(--pink);background:${on ? 'var(--pink)' : 'transparent'}"></span>`;
      const opt = (act, v, on, label, a, b) => `<button class="acctrow" data-act="${act}" data-v="${v}" role="radio" aria-checked="${on}">${dot(on)}<b class="grow" style="text-align:left">${label}</b><span class="muted">${a ? `${E.fmtShort(a)} – ${E.fmtShort(b)}` : ''}</span></button>`;
      const seg = `<div class="seg full" role="tablist" aria-label="Range type" style="background:var(--bg)">${[['month', 'Month'], ['year', 'Year'], ['custom', 'Custom']].map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-act="perTab" data-v="${k}">${l}</button>`).join('')}</div>`;
      let body = '';
      if (tab === 'month') {
        body = `<span class="ml2" style="margin:0 4px -6px">${esc(monthName(ui.month))} budget month</span>
        <div class="acctgroup" style="border-color:var(--pink)" role="radiogroup">${opt('sumPeriod', 'all', cur === 'all', 'Budget month', bm.start, bm.end)}${bm.pays.map((p, i) => opt('sumPeriod', i, cur === i, p.label, p.start, p.end)).join('')}</div>
        <p class="muted" style="margin:0;font-size:13px">Change the month with the month buttons at the top of Summary.</p>`;
      } else if (tab === 'year') {
        const now = budgetYearNow(), y = ui.perYear || (rx && rx.year) || now, sp = yearSpan(y);
        const pick = rx && rx.kind !== 'custom' && rx.year === y ? rx.kind : null;
        body = `<div class="hscroll" role="radiogroup" aria-label="Year">${sumYears().map((v) => `<button class="chip ${v === y ? 'on' : ''}" role="radio" aria-checked="${v === y}" data-act="perYear" data-v="${v}">${v}</button>`).join('')}</div>
        <div class="acctgroup" style="border-color:var(--pink)" role="radiogroup">${y === now ? opt('rangeSet', 'ytd|' + y, pick === 'ytd', 'Year to date', sp.start, TODAY < sp.end ? TODAY : sp.end) : ''}${opt('rangeSet', 'year|' + y, pick === 'year', 'Full year', sp.start, sp.end)}</div>
        <p class="muted" style="margin:0;font-size:13px">${y} runs from the January budget month to the December budget month.</p>`;
      } else {
        const c = rx && rx.kind === 'custom' ? rx : null, back = (n) => { const p = E.parse(TODAY); let m = p.m - n, yy = p.y; while (m < 1) { m += 12; yy -= 1; } return E.addDays(E.ymd(yy, m, Math.min(p.d, E.daysInMonth(yy, m))), 1); };
        body = `<div class="row" style="gap:10px;align-items:flex-end">
          <label class="field stackfield grow" style="background:var(--card2)"><span class="lbl">From</span><input id="rgfrom" style="width:100%" type="date" value="${c ? c.start : back(3)}"></label>
          <label class="field stackfield grow" style="background:var(--card2)"><span class="lbl">To</span><input id="rgto" style="width:100%" type="date" value="${c ? c.end : TODAY}"></label></div>
        <div class="row" style="gap:8px;flex-wrap:wrap">${[3, 6, 12].map((n) => `<button class="chip" data-act="rangePreset" data-v="${back(n)}">Last ${n} months</button>`).join('')}</div>
        <p class="warn" id="rgwarn" style="margin:0"></p>
        <button class="btn primary" data-act="rangeCustom">Show this range</button>`;
      }
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Choose period" data-stop="1">
        <div class="between"><h3>Show</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        ${seg}${body}
      </div></div>`;
    },
    roomPick: () => { const regs = savW().filter((w) => walletKind(w) !== 'regular'); return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Contribution room accounts" data-stop="1">
        <div class="between"><h3>Contribution Room Accounts</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <p class="muted small" style="margin:0">Accounts of the same type share one contribution room.</p>
        ${regs.length ? ['tfsa', 'rrsp', 'fhsa'].map((k) => { const items = regs.filter((w) => walletKind(w) === k); return items.length ? `<div class="acctgroup" style="border-color:var(--savings)"><span class="muted small" style="padding:4px 16px 0;font-weight:700">${KIND_LABEL[k]}${roomFor(k) ? ` · ${money(roomFor(k))} room` : ''}</span>${items.map((w) => `<button class="acctrow" data-act="roomToggle" data-id="${w.id}" role="switch" aria-checked="${inRoom(w)}"><b class="grow" style="text-align:left">${esc(w.name)}</b><span class="switch ${inRoom(w) ? 'on' : ''}" aria-hidden="true"></span></button>`).join('')}</div>` : ''; }).join('') : '<p class="muted small" style="margin:0">No TFSA, RRSP or FHSA accounts yet. Set an account type in More → Accounts.</p>'}
      </div></div>`; },
    nwPick: () => `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Net worth accounts" data-stop="1">
        <div class="between"><h3>Net Worth Accounts</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <p class="muted small" style="margin:0">Cards and loans are subtracted.</p>
        ${['bank', 'savings', 'credit', 'loan'].map((t) => { const items = S.wallets.filter((w) => w.type === t); return items.length ? `<div class="acctgroup" style="border-color:${TYPE_COLOR[t]}">${items.map((w) => `<button class="acctrow" data-act="nwToggle" data-id="${w.id}" role="switch" aria-checked="${!!w.inNetWorth}"><b class="grow" style="text-align:left">${esc(w.name)}</b><span class="switch ${w.inNetWorth ? 'on' : ''}" aria-hidden="true"></span></button>`).join('')}</div>` : ''; }).join('')}
      </div></div>`,
    txMore: (sh) => {
      const isProj = sh.id.startsWith('proj:');
      const t = isProj ? null : S.transactions.find((x) => x.id === sh.id);
      const ruleId = isProj ? sh.id.slice(5).split('|')[0] : t && t.ruleId;
      const date = isProj ? sh.id.slice(5).split('|')[1] : t.date;
      const opts = isProj
        ? `<button class="btn" data-act="skipOne" data-id="${ruleId}" data-v="${date}">Skip this payment</button><button class="btn" data-act="editRule" data-id="${ruleId}">Edit recurring</button>`
        : ruleId
          ? `<button class="btn" data-act="editTx" data-id="${t.id}">Edit this payment</button>${S.rules.some((r) => r.id === ruleId) ? `<button class="btn" data-act="editRule" data-id="${ruleId}">Edit recurring</button>` : ''}`
          : `<button class="btn" data-act="makeRecurring" data-id="${t.id}">Set as recurring</button><button class="btn" data-act="editTx" data-id="${t.id}">Edit</button>`;
      const dup = !isProj && t && t.type !== 'adjustment' ? `<button class="btn" data-act="duplicate" data-id="${t.id}">Duplicate</button>` : '';
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="More" data-stop="1">
        <div class="between"><h3>More</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>${opts}${dup}</div></div>`;
    },
    confirm: (sh) => `<div class="scrim" data-act="closeSheet"><div class="sheet" role="alertdialog" aria-label="Confirm" data-stop="1">
        <h3>${esc(sh.message)}</h3>
        <div class="row"><button class="btn grow" data-act="closeSheet">${esc(sh.noLabel || 'No')}</button><button class="btn ${sh.plain ? '' : 'danger '}grow" data-act="confirmYes">${esc(sh.yesLabel)}</button></div>
      </div></div>`,
    txFilter: () => {
      const tf = ui.txFilter || {}, fc = tf.cats || [], fa = tf.accts || [];
      const chip = (k, v, label, on, color) => `<button class="chip ${on ? 'on' : ''}" aria-pressed="${on}" data-act="txFilterTog" data-k="${k}" data-v="${esc(v)}">${color ? `<span class="dot" style="background:${color};width:10px;height:10px"></span>` : ''}${esc(label)}</button>`;
      const grp = (title, items) => items.length ? `<span class="muted small" style="font-weight:700">${title}</span><div class="row" style="gap:8px;flex-wrap:wrap">${items.join('')}</div>` : '';
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Filter transactions" data-stop="1">
        <div class="between"><h3>Filter</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <h2 style="margin:0">Category</h2>
        ${grp('Expense', S.categories.filter((c) => c.type === 'expense' && !c.parent).map((c) => chip('cats', c.id, c.name, fc.includes(c.id), c.color)))}
        ${grp('Income', S.categories.filter((c) => c.type === 'income' && !c.parent).map((c) => chip('cats', c.id, c.name, fc.includes(c.id), c.color)))}
        ${grp('Other', [chip('cats', 'transfer', 'Transfers', fc.includes('transfer'))])}
        <h2 style="margin:6px 0 0">Account</h2>
        ${['bank', 'savings', 'credit', 'loan'].map((t) => grp(GROUP_NAME[t], S.wallets.filter((w) => w.type === t).map((w) => chip('accts', w.name, w.name, fa.includes(w.name), TYPE_COLOR[t])))).join('')}
        <p class="muted small" style="margin:0">Pick several to see any of them. Category and account filters combine.</p>
        <div class="row" style="gap:10px"><button class="btn" style="flex:1" data-act="txFilterClear">Clear</button><button class="btn primary" style="flex:1" data-act="closeSheet">Done</button></div>
      </div></div>`;
    },
    wiz: (sh) => {
      const f = ui.form; if (!f) return '';
      const back = sh.hist && sh.hist.length ? `<button class="iconbtn" style="background:transparent" data-act="wizBack" aria-label="Back">${svg('back', 22)}</button>` : '';
      const head = (t) => `<div class="between"><span class="row" style="gap:4px">${back}<h3>${t}</h3></span><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>`;
      const tile = (act, id, name, icon, color, on) => `<button class="cattile ${on ? 'on' : ''}" data-act="${act}" data-v="${id}"><span class="t" style="background:${color}">${svg(icon, 28, '#fff')}</span>${esc(name)}</button>`;
      let body = '';
      if (sh.step === 'cat') {
        const list = S.categories.filter((c) => c.type === f.type && !c.parent);
        body = head('Select Category') + `<div class="seg wizseg" role="group" aria-label="Transaction type">${[['expense', 'Expense', 'chevDown', 'var(--red)'], ['income', 'Income', 'chevUp', 'var(--green)'], ['transfer', 'Transfer', 'transfer', 'currentColor']].map(([k, l, ic, col]) => `<button class="${f.type === k ? 'on' : ''}" aria-pressed="${f.type === k}" data-act="wizType" data-v="${k}">${svg(ic, 16, col, 2.6)}${l}</button>`).join('')}</div>
          <div class="grid4">${list.map((c) => tile('wizCat', c.id, c.name, c.icon, c.color, c.id === f.catId)).join('')}<button class="cattile" data-act="open" data-v="categories"><span class="t" style="background:#5E5A62">${svg('plus', 28, '#fff')}</span>Add</button></div>`;
      } else if (sh.step === 'sub') {
        const p = cat(f.catId), subs = S.categories.filter((c) => c.parent === f.catId);
        body = head('Select Subcategory') + `<p class="muted small" style="margin:0">${esc(p ? p.name : '')}</p><div class="grid4">${tile('wizSub', '', 'None', 'close', '#5E5A62', !f.subId)}${subs.map((c) => tile('wizSub', c.id, c.name, c.icon || (p && p.icon), c.color || (p && p.color), f.subId === c.id)).join('')}</div>`;
      } else if (sh.step === 'acct' || sh.step === 'to') {
        const field = sh.step === 'to' ? 'toWallet' : 'wallet', bal = E.balances(S, TODAY);
        const title = f.type === 'transfer' ? (sh.step === 'to' ? 'To Account' : 'From Account') : 'Select Account';
        body = head(title) + ['bank', 'savings', 'credit', 'loan'].map((t) => { const items = S.wallets.filter((w) => w.type === t && !(sh.step === 'to' && w.name === f.wallet)); return items.length ? `<div class="acctgroup" style="border-color:${TYPE_COLOR[t]}">${items.map((w) => { const b = bal[w.name] || 0, owed = t === 'credit' || t === 'loan'; const v = owed ? -b : b; return `<button class="acctrow" data-act="wizAcct" data-f="${field}" data-v="${esc(w.name)}"><span class="ring" style="border-color:${TYPE_COLOR[t]};background:${f[field] === w.name ? TYPE_COLOR[t] : 'transparent'}"></span><b class="grow" style="text-align:left">${esc(w.name)}</b><span class="muted">${v < -0.004 ? '−' : ''}${money(Math.abs(v))}</span></button>`; }).join('')}</div>` : ''; }).join('');
      } else if (sh.step === 'amt') {
        const ex = sh.expr || '', val = calcExpr(ex), hasOp = /[÷×−+]/.test(ex);
        const keys = ['1', '2', '3', '÷', '4', '5', '6', '×', '7', '8', '9', '−', '.', '0', 'del', '+'];
        body = head('Enter Amount') + `<div class="wizamt" aria-live="polite"><span class="muted small">${hasOp ? esc(ex) : '&nbsp;'}</span><b>${ex ? money(val == null ? 0 : val) : '$0'}</b></div>
          <div class="keypad">${keys.map((k) => `<button data-act="wizKey" data-v="${k}" aria-label="${k === 'del' ? 'Delete' : k}" class="${/[÷×−+]/.test(k) ? 'op' : ''}">${k === 'del' ? svg('back', 22) : k}</button>`).join('')}</div>
          <button class="btn primary" data-act="wizDone" ${val > 0 ? '' : 'disabled'}>Review Transaction</button>`;
      }
      return `<div class="scrim" data-act="closeSheet"><div class="sheet wizsheet" role="dialog" aria-label="Add transaction" data-stop="1">${body}</div></div>`;
    },
    cats: () => {
      const f = ui.form;
      const list = S.categories.filter((c) => c.type === f.type && !c.parent);
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Select category" data-stop="1">
        <div class="between"><h3>Select Category</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <div class="grid4">${list.map((c) => `<button class="cattile ${c.id === f.catId ? 'on' : ''}" data-act="cat" data-v="${c.id}"><span class="t" style="background:${c.color}">${svg(c.icon, 28, '#fff')}</span>${esc(c.name)}</button>`).join('')}
        <button class="cattile" data-act="open" data-v="categories"><span class="t" style="background:#5E5A62">${svg('plus', 28, '#fff')}</span>Add</button></div>
      </div></div>`;
    },
    accts: (sh) => {
      const f = ui.form;
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Select account" data-stop="1">
        <div class="between"><h3>Select Account</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        ${['bank', 'savings', 'credit', 'loan'].map((t) => { const items = S.wallets.filter((w) => w.type === t); return items.length ? `<div class="acctgroup" style="border-color:${TYPE_COLOR[t]}">${items.map((w) => `<button class="acctrow" data-act="walletPick" data-f="${sh.field}" data-v="${esc(w.name)}"><span class="ring" style="border-color:${TYPE_COLOR[t]};background:${f[sh.field] === w.name ? TYPE_COLOR[t] : 'transparent'}"></span><b>${esc(w.name)}</b></button>`).join('')}</div>` : ''; }).join('')}
      </div></div>`;
    },
    savEdit: (sh) => {
      const top = ui.stack[ui.stack.length - 1], d = top && top.d; if (!d) return '';
      const w = S.wallets.find((x) => x.id === sh.id); if (!w) return '';
      const mk = top.month, k = budgetCalc(d, mk), m = d.gmode[w.id] || 'month', sp = d.gsplit[w.id] || 'opt', af = (d.gafter || {})[w.id] || 'stop', yr = mk.slice(0, 4);
      const seg = (act, cur, opts) => `<div class="seg wizseg" role="group">${opts.map(([v, l]) => `<button class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}" data-act="${act}" data-id="${w.id}" data-v="${v}">${l}</button>`).join('')}</div>`;
      const fld = (id, label) => `<label class="field"><span class="lbl">${label}</span><span class="muted">$</span><input inputmode="decimal" placeholder="—" value="${esc(d.vals[id] || '')}" data-bv="${id}"></label>`;
      const g = m !== 'month' ? savGoalInfo(d, k, w, mk) : null;
      const rs = k.R.sav[w.name] || 0;
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Savings goal for ${esc(w.name)}" data-stop="1">
        <div class="between"><h3>${esc(w.name)}</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <span class="muted small" style="font-weight:700">Goal type</span>${seg('savMode', m, [['month', 'Monthly'], ['in', 'Yearly total'], ['custom', 'Custom']])}
        ${m === 'month' ? `${fld('wallet:' + w.id, 'Each month')}${rs ? `<p class="muted small" style="margin:-4px 0 0">Scheduled recurring transfers this month: ${money(rs)}.</p>` : ''}` : `
          ${fld('goal:' + w.id, m === 'custom' ? 'Target balance' : `Put in during ${yr}`)}
          ${m === 'custom' ? (() => {
            const date = (d.gdate || {})[w.id] || `${yr}-12-31`, ye = `${yr}-12-31`, isYE = date === ye && !(d.gpick || {})[w.id];
            const tk = goalKey(date), ml = Math.max(0, keyDiff(mk, tk) + 1);
            const chip = (act, v, label, on) => `<button class="chip ${on ? 'on' : ''}" aria-pressed="${on}" data-act="${act}" data-id="${w.id}" data-v="${v}">${label}</button>`;
            const inM = (n) => { const t = new Date(Date.UTC(Number(TODAY.slice(0, 4)), Number(TODAY.slice(5, 7)) - 1 + n, 1)); return monthEndISO(t.getUTCFullYear(), t.getUTCMonth() + 1); };
            return `<span class="muted small" style="font-weight:700">By</span>
            <div class="row" style="gap:8px;flex-wrap:wrap">${chip('savDate', ye, `Year end (Dec ${yr})`, isYE)}${chip('savPick', '', 'Pick a date', !isYE)}</div>
            ${!isYE ? `<div class="row" style="gap:8px;flex-wrap:wrap">${[[6, 'In 6 months'], [12, 'In 1 year'], [24, 'In 2 years']].map(([n, l]) => chip('savDate', inM(n), l, date === inM(n))).join('')}</div>
            <label class="field"><span class="lbl">Date</span><input type="date" value="${esc(date)}" min="${E.budgetMonth(S.schedule, mk, hs()).start}" data-gdate="${w.id}" aria-label="Target date, opens a calendar"></label>
            <label class="field"><span class="lbl">Or type it</span><input placeholder="e.g. Jun 2028" value="" data-gdtext="${w.id}" aria-label="Type a target date"></label>` : ''}
            <p class="muted small" style="margin:-4px 0 0">${fmtDate(date)} · ${ml ? `${ml} budget month${ml === 1 ? '' : 's'} from ${E.MONTHS[Number(mk.slice(5)) - 1]}` : 'this date has passed'}</p>`; })() : ''}
          <span class="muted small" style="font-weight:700">Set aside each month</span>${seg('savSplit', sp, [['opt', 'Optimized'], ['even', 'Even split'], ['manual', 'Manual']])}
          <p class="muted small" style="margin:-4px 0 0">${GOAL_OPTS.split.find((o) => o[0] === sp)[2]}.</p>
          ${sp === 'manual' ? fld('wallet:' + w.id, 'Monthly amount') : `<div class="between" style="min-height:48px;gap:12px"><span style="display:flex;flex-direction:column"><b>Keep saving after the goal</b><span class="muted small">${af === 'keep' ? 'Switches to a set monthly amount once reached' : 'Off: the monthly amount drops to $0 once reached'}</span></span><button class="switch ${af === 'keep' ? 'on' : ''}" role="switch" aria-checked="${af === 'keep'}" data-act="savAfter" data-id="${w.id}" aria-label="Keep saving after the goal"></button></div>
          ${af === 'keep' ? fld('wallet:' + w.id, 'Monthly amount once reached') : ''}`}
          <div class="savprev"><div class="between" style="align-items:baseline"><span class="muted small" style="font-weight:700">${E.MONTHS[Number(mk.slice(5)) - 1]}</span><b class="green" style="font-size:26px" data-gshare="${w.id}">${money(k.share[w.id] || 0)}</b></div>
            <span class="savbar" aria-hidden="true"><span data-gbar="${w.id}" style="width:${g.pc}%"></span></span><span class="muted small" data-ghint="${w.id}">${goalHint(d, k, w, mk)}</span>${(() => { if (m !== 'custom' || !g.amount) return ''; const dg = draftGoal(d, w, mk), tk = goalKey(dg.date), dec = `${yr}-12`; if (tk <= dec || mk > dec) return ''; const sb = g.ys.have, pace = (k.share[w.id] || 0); return `<span class="small">On track by Dec ${yr}: <b>${money(r2(sb + pace * (keyDiff(mk, dec) + 1)))}</b></span>`; })()}</div>`}
        <button class="btn primary" data-act="closeSheet">Done</button>
      </div></div>`;
    },
    goalPick: (sh) => {
      const top = ui.stack[ui.stack.length - 1], d = top && top.d; if (!d) return '';
      const w = S.wallets.find((x) => x.id === sh.id) || {};
      const cur = sh.kind === 'mode' ? (d.gmode[sh.id] || 'month') : sh.kind === 'split' ? (d.gsplit[sh.id] || 'opt') : ((d.gafter || {})[sh.id] || 'stop');
      const title = { mode: 'Goal', split: 'Each month', after: 'Once reached' }[sh.kind];
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="${title}" data-stop="1">
        <div class="between"><h3>${title} · ${esc(w.name || '')}</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <div class="acctgroup" style="border-color:var(--savings)">${GOAL_OPTS[sh.kind].map(([v, l, desc]) => `<button class="acctrow" style="padding:8px 16px" role="radio" aria-checked="${cur === v}" data-act="goalPickSet" data-id="${sh.id}" data-k="${sh.kind}" data-v="${v}"><span class="ring" style="border-color:var(--savings);background:${cur === v ? 'var(--savings)' : 'transparent'}"></span><span style="display:flex;flex-direction:column"><b>${l}</b><span class="muted small">${desc}</span></span></button>`).join('')}</div>
      </div></div>`;
    },
    delRec: (sh) => {
      const r = S.rules.find((x) => x.id === sh.ruleId);
      const name = r ? (r.template.title || (cat(r.template.category) || {}).name || 'Recurring') : 'Recurring';
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Delete recurring payment" data-stop="1">
        <div class="between"><h3>Delete ${esc(name)} · ${E.fmtShort(sh.date)}?</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <p class="muted small" style="margin:0">This is a recurring payment. <b>Delete all</b> removes this payment and every one after it. Earlier payments stay.</p>
        <button class="btn" data-act="delThis">Delete entry</button>
        <button class="btn danger" data-act="delFollowing">Delete all</button>
      </div></div>`;
    },
    occ: (sh) => {
      const r = S.rules.find((x) => x.id === sh.ruleId);
      const name = r.template.title || (cat(r.template.category) || {}).name || 'Recurring';
      // an upcoming payment skips from its own date; a posted one skips from the next payment due
      const skipStart = sh.txId ? (E.occurrences(r, E.addDays(sh.date > TODAY ? sh.date : TODAY, 1), E.addDays(TODAY, 4000), E.ctxOf(S))[0] || null) : sh.date;
      if (sh.step === 'skip') {
        return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Skip payments" data-stop="1">
        <div class="between"><div style="display:flex;flex-direction:column;gap:2px"><h3 style="margin:0">Skip ${esc(name)}</h3><span class="muted small">Starting ${E.fmtDay(skipStart)}, ${skipStart.slice(0, 4)}</span></div><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        <label class="field" style="background:var(--card2)"><span class="lbl">Skip</span><input id="skipCount" type="number" min="1" inputmode="numeric" value="1" style="width:70px"><span class="muted">payment(s)</span></label>
        <p class="muted small" style="margin:0">Skips this payment and the next ones in a row. Undo any time from More → Subscriptions.</p>
        <div class="row"><button class="btn grow" data-act="occBack">Back</button><button class="btn primary grow" data-act="skipFrom" data-id="${r.id}" data-v="${skipStart}">Skip</button></div>
      </div></div>`;
      }
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Upcoming payment" data-stop="1">
        <div class="row" style="gap:10px;align-items:center">
          <div class="grow" style="display:flex;flex-direction:column;gap:2px;min-width:0"><h3 style="margin:0">${esc(name)}</h3><span class="muted small">${E.fmtDay(sh.date)}, ${sh.date.slice(0, 4)}</span></div>
          <button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button>
        </div>
        ${sh.txId ? `<button class="btn" data-act="editTx" data-id="${sh.txId}">Edit this payment</button>` : `<button class="btn" data-act="occEditOne" data-id="${r.id}" data-v="${sh.date}">Edit this payment</button>`}
        <button class="btn" data-act="occEditFuture" data-id="${r.id}" data-v="${sh.date}">Edit this and all future</button>
        ${sh.txId ? `<button class="btn" data-act="duplicate" data-id="${sh.txId}">Duplicate</button>` : ''}
        ${skipStart ? `<button class="btn" data-act="occSkip">Skip recurring payment</button>` : ''}
        <button class="btn danger" data-act="occDeleteAll" data-id="${r.id}" data-v="${sh.date}">Delete all</button>
      </div></div>`;
    },
    ruleMenu: (sh) => {
      const r = S.rules.find((x) => x.id === sh.ruleId);
      const next = nextOcc(r);
      return `<div class="scrim" data-act="closeSheet"><div class="sheet" role="dialog" aria-label="Recurring options" data-stop="1">
        <div class="between"><h3>${esc(r.template.title || (cat(r.template.category) || {}).name || 'Recurring')}</h3><button class="iconbtn" style="background:transparent" data-act="closeSheet" aria-label="Close">${svg('close')}</button></div>
        ${next ? `<div class="row"><span class="grow" style="font-weight:700">Skip the next</span><input id="skipN" type="number" min="1" value="1" class="field" style="width:80px;min-height:44px"><button class="btn" data-act="skipN" data-id="${r.id}">Skip</button></div>` : ''}
        <button class="btn" data-act="editRule" data-id="${r.id}">Edit</button>
        <button class="btn" data-act="pauseRule" data-id="${r.id}">${r.active === false ? 'Resume' : 'Pause'}</button>
        ${S.skips.some((s) => s.ruleId === r.id && s.date >= TODAY) ? `<button class="btn" data-act="unskip" data-id="${r.id}">Undo upcoming skips</button>` : ''}
      </div></div>`;
    }
  };

  // ---------- events ----------
  const setPath = (obj, path, v) => { const ks = path.split('.'); let o = obj; ks.slice(0, -1).forEach((k) => { o = o[k]; }); o[ks[ks.length - 1]] = v; };
  document.addEventListener('input', (e) => {
    const el = e.target;
    clearTimeout(saveNav.t); saveNav.t = setTimeout(saveNav, 300);
    if (el.dataset.accent) { document.documentElement.style.setProperty('--pink', el.value); return; }
    if (el.dataset.bind && ui.form) { setPath(ui.form, el.dataset.bind, el.value); if (el.dataset.rerender) render(); }
    const top = ui.stack[ui.stack.length - 1];
    if (el.dataset.wbind && top) { const [a, b] = el.dataset.wbind.split('.'); if (b) { top.wallet[a] = { ...(top.wallet[a] || {}), [b]: el.value }; } else top.wallet[a] = el.value; if (el.dataset.rerender && el.tagName !== 'INPUT') render(); }
    if (el.dataset.cbind && top) top.cat[el.dataset.cbind] = el.value;
    if (el.dataset.ybind && top) top[el.dataset.ybind] = el.value;
    if (el.dataset.xbind && top) top[el.dataset.xbind] = el.value;
    if (el.dataset.rbind && top) { top.bank = top.bank || {}; top.bank[el.dataset.rbind] = el.value; const [mk, wid] = el.dataset.rbind.split('|'), w = S.wallets.find((x) => x.id === wid), out = document.querySelector(`[data-rstat="${wid}"]`); if (w && out) { const asOf = (() => { const bm = E.budgetMonth(S.schedule, mk, hs()); return bm.end < TODAY ? bm.end : TODAY; })(); const st = reconStat(top, mk, w, E.balances(S, asOf)); out.textContent = st.text; out.className = 'small ' + st.cls; } }
    if (el.dataset.qbind && top) { top.q = el.value; const pos = el.selectionStart; render(); const b = document.getElementById('searchbox'); if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) { /* type=search */ } } }
    if (el.dataset.bv && top && top.d) { top.d.vals[el.dataset.bv] = el.value; top.d.dirty = true; budgetRefresh(top); }
    if (el.dataset.gdate && top && top.d && /^\d{4}-\d{2}-\d{2}$/.test(el.value)) { top.d.gdate = top.d.gdate || {}; top.d.gdate[el.dataset.gdate] = el.value; top.d.dirty = true; }
    if (el.dataset.sbind && top && top.sc) { const k = el.dataset.sbind; top.sc[k] = (k === 'day1' || k === 'day2') ? Number(el.value) : el.value; if (el.dataset.rerender) render(); }
  });
  // typed goal dates: 2028-06-30, Jun 2028, June 30 2028, 6/2028
  function parseGoalDate(txt) {
    const t = String(txt || '').trim().toLowerCase().replace(/,/g, ' ').replace(/\s+/g, ' ');
    let m = t.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/); if (m) return m[3] ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : monthEndISO(+m[1], +m[2]);
    m = t.match(/^(\d{1,2})\/(\d{4})$/); if (m && +m[1] >= 1 && +m[1] <= 12) return monthEndISO(+m[2], +m[1]);
    m = t.match(/^([a-z]{3,9}) (?:(\d{1,2}) )?(\d{4})$/); if (m) { const mi = MON3.findIndex((x) => m[1].startsWith(x.toLowerCase())); if (mi >= 0) { if (!m[2]) return monthEndISO(+m[3], mi + 1); const dd = Math.min(+m[2], Number(monthEndISO(+m[3], mi + 1).slice(8))); return `${m[3]}-${String(mi + 1).padStart(2, '0')}-${String(dd).padStart(2, '0')}`; } }
    return null;
  }
  document.addEventListener('change', async (e) => {
    { const el = e.target, top = ui.stack[ui.stack.length - 1];
      if ((el.dataset.gdate || el.dataset.gdtext) && top && top.d) { const id = el.dataset.gdate || el.dataset.gdtext; const v = el.dataset.gdate ? el.value : parseGoalDate(el.value); if (!v) { toast('Try a date like Jun 2028 or 2028-06-30'); return; } top.d.gdate = top.d.gdate || {}; top.d.gdate[id] = v; top.d.gpick = top.d.gpick || {}; top.d.gpick[id] = true; top.d.dirty = true; render(); return; } }
    if (e.target.dataset.homeyear) { ui.homeYear = e.target.value; render(); return; }
    if (e.target.dataset.accent) { S.settings.theme = { ...th(), accent: 'custom', accentCustom: e.target.value }; applyTheme(); render(); await save('settings'); return; } if (e.target.dataset.rerender) render(); });
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.dataset.act === 'closeSheet' && e.target.closest('[data-stop]') && !e.target.closest('button[data-act="closeSheet"]')) return;
    const a = el.dataset.act, v = el.dataset.v, id = el.dataset.id;
    const top = ui.stack[ui.stack.length - 1];
    const f = ui.form;
    switch (a) {
      case 'tab': ui.tab = v; ui.stack = []; ui.recenter = true; render(); window.scrollTo(0, 0); break;
      case 'month': ui.month = v; ui.sumRange = null; render(); break;
      case 'sumView': S.settings.summaryView = v; render(); save('settings'); break;
      case 'editBudgets': push({ name: 'budgets', month: v }); break;
      case 'sumPeriod': ui.sumPeriod = v === 'all' ? null : Number(v); ui.sumRange = null; ui.sheet = null; render(); break;
      case 'perTab': ui.perTab = v; render(); break;
      case 'perYear': ui.perYear = v; render(); break;
      case 'rangeSet': { const [kind, year] = v.split('|'); ui.sumRange = { kind, year }; ui.sheet = null; render(); break; }
      case 'rangeYear': ui.sumRange = { kind: v === budgetYearNow() ? 'ytd' : 'year', year: v }; render(); break;
      case 'rangePreset': ui.sumRange = { kind: 'custom', start: v, end: TODAY }; ui.sheet = null; render(); break;
      case 'rangeCustom': {
        const a = document.getElementById('rgfrom').value, b = document.getElementById('rgto').value, w = document.getElementById('rgwarn');
        if (!a || !b) { w.textContent = 'Pick both dates.'; break; }
        if (a > b) { w.textContent = 'From needs to be on or before To.'; break; }
        ui.sumRange = { kind: 'custom', start: a, end: b }; ui.sheet = null; render(); break;
      }
      case 'perPick': ui.perTab = null; ui.perYear = null; ui.sheet = { name: 'perPick' }; render(); break;
      case 'acctOpen': push({ name: 'acct', id }); break;
      case 'acctMore': top.more = true; render(); break;
      case 'addFor': { const w = S.wallets.find((x) => x.id === id); ui.form = newForm({}); ui.form.wallet = w.name; if (w.type === 'savings') ui.form.type = 'income'; push({ name: 'add' }); break; }
      case 'correctOpen': ui.sheet = { name: 'correct', id, date: v || TODAY }; render(); break;
      case 'correctSave': {
        const w = S.wallets.find((x) => x.id === id), date = v;
        const raw = document.getElementById('realbal').value.replace(/[$,\s]/g, '');
        const real = parseFloat(raw);
        if (raw === '' || isNaN(real)) { document.getElementById('cbwarn').textContent = 'Type the real balance.'; break; }
        if (isLocked(date)) { document.getElementById('cbwarn').textContent = lockMsg(date); break; }
        // Before the account's start date there is nothing to correct yet: set its starting balance instead.
        if (w.openingDate && date <= w.openingDate) {
          const hadBefore = S.transactions.some((t) => t.type === 'adjustment' && t.wallet === w.name && t.date < w.openingDate && !t.deleted);
          if (hadBefore) { S.transactions.forEach((t) => { if (t.type === 'adjustment' && t.wallet === w.name && t.date < w.openingDate) { t.deleted = true; t.updatedAt = new Date().toISOString(); } }); await save('transactions'); }
          w.opening = Math.round(real * 100) / 100;
          ui.sheet = null; await save('wallets'); toast(`Starting balance set for ${E.fmtShort(w.openingDate)}`); render(); break;
        }
        const cur = E.balances(S, date)[w.name] || 0;
        const owed = w.type === 'credit' || w.type === 'loan';
        const delta = Math.round((owed ? cur - real : real - cur) * 100) / 100;
        ui.sheet = null;
        if (Math.abs(delta) < 0.005) { toast('Already matches'); render(); break; }
        const now = new Date().toISOString();
        S.transactions.push({ id: DB.uid(), date, type: 'adjustment', category: null, sub: null, title: 'Balance correction', note: `${money(cur)} → ${money(real)}`, amount: delta, wallet: w.name, toWallet: null, ruleId: null, counts: 'entry', createdAt: now, updatedAt: now });
        await save('transactions'); toast('Balance corrected'); render(); break;
      }
      case 'reconSee': ui.txFilter = { cats: [], accts: [v] }; ui.month = (ui.stack[ui.stack.length - 1] || {}).month || ui.month; ui.stack = []; ui.tab = 'transactions'; render(); break;
      case 'payOpen': ui.sheet = { name: 'pay', id }; render(); break;
      case 'paySave': {
        const w = S.wallets.find((x) => x.id === id);
        const amt = Math.round(parseFloat(document.getElementById('payamt').value.replace(/[$,\s]/g, '')) * 100) / 100;
        if (!(amt > 0)) { document.getElementById('paywarn').textContent = 'Enter an amount above $0.'; break; }
        const pdate = document.getElementById('paydate').value || TODAY;
        if (w.openingDate && pdate < w.openingDate) { document.getElementById('paywarn').textContent = `Pick ${E.fmtShort(w.openingDate)} or later. Earlier dates are before this card's starting balance, so the payment wouldn't count.`; break; }
        const fromW = S.wallets.find((x) => x.name === document.getElementById('payfrom').value);
        if (fromW && fromW.openingDate && pdate < fromW.openingDate) { document.getElementById('paywarn').textContent = `Pick ${E.fmtShort(fromW.openingDate)} or later. ${esc(shortName(fromW.name))}'s balance starts then.`; break; }
        if (isLocked(pdate)) { document.getElementById('paywarn').textContent = lockMsg(pdate); break; }
        const now = new Date().toISOString();
        S.transactions.push({ id: DB.uid(), date: pdate, type: 'transfer', category: null, sub: null, title: `Pay ${shortName(w.name)}`, note: '', amount: amt, wallet: document.getElementById('payfrom').value, toWallet: w.name, ruleId: null, counts: 'entry', createdAt: now, updatedAt: now });
        ui.sheet = null; await save('transactions'); toast(`Payment of ${money(amt)} saved for ${E.fmtShort(pdate)}`); render(); break;
      }
      case 'closeMonth': top.month = v; render(); break;
      case 'closeIt': ask(`Close ${monthLabel(v)}? You can reopen it later.`, 'Close', async () => { S.settings.closed = [...new Set(closedKeys().concat(v))].sort(); await save('settings'); toast(`${monthLabel(v)} closed`); }); break;
      case 'reopenMonth': S.settings.closed = closedKeys().filter((k) => k !== v); await save('settings'); toast(`${monthLabel(v)} reopened`); render(); break;
      case 'calMonth': top.month = v; top.day = null; render(); break;
      case 'calDay': top.day = top.day === v ? null : v; render(); break;
      case 'search': push({ name: 'search', q: '' }); setTimeout(() => { const b = document.getElementById('searchbox'); if (b) b.focus(); }, 50); break;
      case 'catTx': push({ name: 'search', q: '', catId: id, month: ui.month, range: el.dataset.r ? el.dataset.r.split('|') : null }); break;
      case 'syncSaveCfg': S.settings.sync = { ...(S.settings.sync || {}), url: (top.url || '').trim(), key: (top.key || '').trim() }; await DBH.save('settings'); toast('Connection saved'); render(); break;
      case 'syncNow': await syncNow(false); break;
      case 'restoreAsk': ask('Replace everything on this phone with your Sheet?', 'Restore', async () => {
        try {
          const j = await callScript({ action: 'restore' });
          const tbl = j.tables || {};
          if (!tbl.wallets || !tbl.categories) throw new Error('The Sheet has no backup yet');
          const NUM = ['amount', 'opening', 'room', 'dueDay', 'every', 'pct', 'limit'];
          Object.keys(tbl).forEach((t) => { if (Array.isArray(tbl[t])) tbl[t].forEach((r) => NUM.forEach((k) => { if (r[k] != null && r[k] !== '') r[k] = Number(r[k]); })); });
          SYNC_TABLES.forEach((t) => { if (!tbl[t]) return; if (t === 'settings') { const { id: _x, ...st } = tbl.settings[0] || {}; S.settings = { ...st, sync: S.settings.sync }; S.schedule = S.settings.schedule; } else S[t] = tbl[t]; });
          await DBH.saveAll(); setDirty([]); toast('Restored from Sheet');
        } catch (err) { toast('Restore failed: ' + (err.message || err)); }
      }); break;
      case 'exportTx': exportCsv('transactions', top.from, top.to); toast('Downloading'); break;
      case 'exportTable': exportCsv(v); toast('Downloading'); break;
      case 'subsFilter': top.filter = v; render(); break;
      case 'sortMode': { const st = { ...(S.settings.sort || {}) }; st[top.kind] = v; S.settings.sort = st; if (v !== 'custom' && top.kind !== 'rules') { applySort(top.kind, v); await save(top.kind); }
        if (top.kind === 'rules' && v !== 'custom' && v !== 'date') { S.rules.sort((a, b) => ruleName(a).localeCompare(ruleName(b), 'en', { sensitivity: 'base' }) * (v === 'za' ? -1 : 1)); await save('rules'); }
        if (top.kind === 'rules' && v === 'date') { S.rules.sort((a, b) => (nextOcc(a) || '9999').localeCompare(nextOcc(b) || '9999')); await save('rules'); } await save('settings'); render(); break; }
      case 'presetSave': {
        const amount = Math.round(parseFloat(String(f.amount).replace(/[$,\s]/g, '')) * 100) / 100;
        if (!(amount > 0)) { document.getElementById('formwarn').textContent = 'Enter an amount first.'; break; }
        const c = cat(f.subId) || cat(f.catId);
        const pr = { id: DB.uid(), name: f.title.trim() || (f.type === 'transfer' ? 'Transfer' : c ? c.name : 'Preset'), tmpl: { type: f.type, category: f.type === 'transfer' ? null : f.catId, sub: f.type === 'transfer' ? null : (f.subId || null), title: f.title.trim(), amount, wallet: f.wallet, toWallet: f.type === 'transfer' ? f.toWallet : null, tags: f.tags || '' } };
        S.settings.presets = (S.settings.presets || []).concat(pr); await save('settings'); toast(`Saved preset “${pr.name}”`); render(); break;
      }
      case 'presetUse': { const pr = (S.settings.presets || []).find((x) => x.id === id); if (!pr) break; const t = pr.tmpl; Object.assign(f, { type: t.type, catId: t.category || f.catId, subId: t.sub || null, title: t.title || '', amount: String(t.amount), wallet: t.wallet || f.wallet, toWallet: t.toWallet || f.toWallet, tags: t.tags || '' }); render(); break; }
      case 'presetManage': ui.sheet = { name: 'presets' }; render(); break;
      case 'presetDel': S.settings.presets = (S.settings.presets || []).filter((x) => x.id !== id); await save('settings'); if (!S.settings.presets.length) ui.sheet = null; render(); break;
      case 'walletPickSum': ui.sheet = { name: 'sumWallet' }; render(); break;
      case 'sumWalletSet': ui.sumWallet = v || null; ui.sheet = null; render(); break;
      case 'undo': { const fn = undoFn; undoFn = null; ui.toast = null; if (fn) await fn(); break; }
      case 'duplicate': { const t = S.transactions.find((x) => x.id === id); if (!t) break; ui.sheet = null; ui.form = newForm({ edit: t }); Object.assign(ui.form, { editId: null, ruleId: null, mode: 'default', date: TODAY }); if (top && top.name === 'add') render(); else push({ name: 'add' }); toast('Copied with today’s date'); break; }
      case 'addRecurring': ui.form = newForm({}); ui.form.mode = 'recurring'; push({ name: 'add' }); break;
      case 'homeYear': ui.homeYear = v; render(); break;
      case 'delRecOpen': ui.sheet = { name: 'delRec', ruleId: id, date: v }; render(); break;
      case 'delThis': case 'delFollowing': {
        await delRecAction(a === 'delThis'); break;
      }
      case 'toggleUp': ui.upOpen = !ui.upOpen; render(); break;
      case 'txFilter': ui.sheet = { name: 'txFilter' }; render(); break;
      case 'txFilterTog': { const k = el.dataset.k; ui.txFilter = ui.txFilter || {}; const a = ui.txFilter[k] = ui.txFilter[k] || []; const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); render(); break; }
      case 'txFilterDrop': { const k = el.dataset.k; ui.txFilter = ui.txFilter || {}; ui.txFilter[k] = (ui.txFilter[k] || []).filter((x) => x !== v); render(); break; }
      case 'txFilterClear': ui.txFilter = {}; if (ui.sheet && ui.sheet.name === 'txFilter') ui.sheet = null; render(); break;
      case 'sumAcct': ui.sumAcctOpen = !ui.sumAcctOpen; render(); break;
      case 'subsCatToggle': ui.subsCatOpen = !ui.subsCatOpen; render(); break;
      case 'subsMonth': top.month = v; render(); break;
      case 'subsCat': top.catOpen = top.catOpen || {}; top.catOpen[id] = !top.catOpen[id]; render(); break;
      case 'nwPick': ui.sheet = { name: 'nwPick' }; render(); break;
      case 'roomPick': ui.sheet = { name: 'roomPick' }; render(); break;
      case 'roomToggle': { const w = S.wallets.find((x) => x.id === id); w.inRoom = !inRoom(w); await save('wallets'); render(); break; }
      case 'wMore': top.moreOpen = !top.moreOpen; render(); break;
      case 'grpColorOpen': top.colorOpen = !top.colorOpen; render(); break;
      case 'grpColor': top.grpColor = v || 'default'; top.colorOpen = false; render(); break;
      case 'nwToggle': { const w = S.wallets.find((x) => x.id === id); w.inNetWorth = !w.inNetWorth; await save('wallets'); render(); break; }
      case 'togglePays': ui.paysOpen = !ui.paysOpen; render(); break;
      case 'toggleFuture': ui.futureOpen = !ui.futureOpen; render(); break;
      case 'togglePast': ui.pastOpen = !ui.pastOpen; render(); break;
      case 'toggleUpList': ui.upListOpen = !ui.upListOpen; render(); break;
      case 'add': openForm({}); ui.form.catId = null; ui.form.subId = null; ui.sheet = { name: 'wiz', step: 'cat', hist: [] }; render(); break;
      case 'wizType': { f.type = v; f.catId = null; f.subId = null; if (v === 'transfer') { ui.sheet.hist = ['cat']; ui.sheet.step = 'acct'; } render(); break; }
      case 'wizCat': f.catId = v; f.subId = null; wizGo(S.categories.some((c) => c.parent === v) ? 'sub' : 'acct'); break;
      case 'wizSub': f.subId = v || null; wizGo('acct'); break;
      case 'wizAcct': f[el.dataset.f] = v; if (el.dataset.f === 'wallet' && f.type === 'transfer') { if (f.toWallet === v) f.toWallet = (S.wallets.find((w) => w.name !== v) || {}).name; wizGo('to'); } else { ui.sheet.expr = f.amount && Number(f.amount) ? String(f.amount) : ''; wizGo('amt'); } break;
      case 'wizBack': { const sh = ui.sheet; sh.step = sh.hist.pop(); if (sh.step === 'cat' && f.type === 'transfer') f.type = 'expense'; render(); break; }
      case 'wizKey': {
        const sh = ui.sheet; let ex = sh.expr || '';
        if (v === 'del') ex = ex.slice(0, -1);
        else if (/[÷×−+]/.test(v)) { if (!ex) break; ex = /[÷×−+]$/.test(ex) ? ex.slice(0, -1) + v : ex + v; }
        else if (v === '.') { const last = ex.split(/[÷×−+]/).pop(); if (last.includes('.')) break; ex += last ? '.' : '0.'; }
        else { const last = ex.split(/[÷×−+]/).pop(); if (/\.\d\d$/.test(last)) break; ex = (last === '0' ? ex.slice(0, -1) : ex) + v; }
        sh.expr = ex.slice(0, 40); render(); break;
      }
      case 'wizDone': { const val = calcExpr(ui.sheet.expr); if (!(val > 0)) break; f.amount = String(val); ui.sheet = null; render(); break; }
      case 'back': goBack(); break;
      case 'edit': { const adj = S.transactions.find((x) => x.id === id); if (adj && adj.type === 'adjustment') { if (isLocked(adj.date)) { toast(lockMsg(adj.date)); break; } ask(`Delete this balance correction (${adj.note || money(adj.amount)})?`, 'Delete', async () => { adj.deleted = true; adj.updatedAt = new Date().toISOString(); await save('transactions'); toast('Deleted', async () => { adj.deleted = false; await save('transactions'); toast('Restored'); }); }); break; } }
      case 'editX': { const t = S.transactions.find((x) => x.id === id); if (t && t.ruleId && S.rules.some((r) => r.id === t.ruleId)) { ui.sheet = { name: 'occ', ruleId: t.ruleId, date: t.date, txId: t.id }; render(); break; } if (t) openForm({ edit: t }); break; }
      case 'occ': { const [rid, date] = id.slice(5).split('|'); ui.sheet = { name: 'occ', ruleId: rid, date }; render(); break; }
      case 'type': { f.type = v; if (v !== 'transfer') { const c = cat(f.catId); if (!c || c.type !== v) { const first = S.categories.find((x) => x.type === v && !x.parent); f.catId = first && first.id; f.subId = null; } } render(); break; }
      case 'pickcat': ui.sheet = { name: 'cats' }; render(); break;
      case 'cat': f.catId = v; f.subId = null; ui.sheet = null; render(); break;
      case 'sub': f.subId = v || null; render(); break;
      case 'mode': f.mode = v; render(); break;
      case 'wallet': f[el.dataset.f] = v; render(); break;
      case 'acctlist': ui.sheet = { name: 'accts', field: el.dataset.f }; render(); break;
      case 'walletPick': f[el.dataset.f] = v; ui.sheet = null; render(); break;
      case 'closeSheet': ui.sheet = null; render(); break;
      case 'save': await saveForm(); break;
      case 'delete': {
        if (f.editId && !f.ruleId) { const t = S.transactions.find((x) => x.id === f.editId); if (t && t.ruleId && S.rules.some((r) => r.id === t.ruleId)) { if (isLocked(t.date)) { toast(lockMsg(t.date)); break; } ui.sheet = { name: 'delRec', ruleId: t.ruleId, date: t.date, txId: t.id, fromForm: true }; render(); break; } }
        ask(f.ruleId ? 'Delete recurring transaction? Payments already made stay.' : 'Delete transaction?', 'Yes', deleteForm); break;
      }
      case 'txDelete': {
        if (id.startsWith('proj:')) { const [rid, date] = id.slice(5).split('|'); if (S.rules.some((r) => r.id === rid)) { ui.sheet = { name: 'delRec', ruleId: rid, date }; render(); break; } ask('Delete this upcoming payment? The recurring transaction stays.', 'Yes', async () => { S.skips.push({ ruleId: rid, date }); await save('skips'); toast('Deleted', async () => { S.skips = S.skips.filter((k) => !(k.ruleId === rid && k.date === date)); await save('skips'); toast('Restored'); }); }); break; }
        { const lt = S.transactions.find((x) => x.id === id); if (lt && isLocked(lt.date)) { toast(lockMsg(lt.date)); break; } }
        { const rt = S.transactions.find((x) => x.id === id); if (rt && rt.ruleId && S.rules.some((r) => r.id === rt.ruleId)) { ui.sheet = { name: 'delRec', ruleId: rt.ruleId, date: rt.date, txId: rt.id }; render(); break; } }
        ask('Delete transaction?', 'Yes', async () => { const t = S.transactions.find((x) => x.id === id); t.deleted = true; t.updatedAt = new Date().toISOString(); await save('transactions'); toast('Deleted', async () => { t.deleted = false; t.updatedAt = new Date().toISOString(); await save('transactions'); toast('Restored'); }); });
        break;
      }
      case 'txMore': {
        // recurring payments (upcoming or already posted) get the recurring menu; one-off transactions keep the simple menu
        if (id.startsWith('proj:')) { const [rid, date] = id.slice(5).split('|'); if (S.rules.some((r) => r.id === rid)) { ui.sheet = { name: 'occ', ruleId: rid, date }; render(); break; } }
        else { const t = S.transactions.find((x) => x.id === id); if (t && t.ruleId && S.rules.some((r) => r.id === t.ruleId)) { ui.sheet = { name: 'occ', ruleId: t.ruleId, date: t.date, txId: t.id }; render(); break; } }
        ui.sheet = { name: 'txMore', id }; render(); break;
      }
      case 'makeRecurring': { const t = S.transactions.find((x) => x.id === id); ui.sheet = null; ui.form = newForm({ edit: t }); ui.form.mode = 'recurring'; push({ name: 'add' }); break; }
      case 'editTx': { const t = S.transactions.find((x) => x.id === id); ui.sheet = null; openForm({ edit: t }); break; }
      case 'confirmYes': { const fn = ui.sheet && ui.sheet.onYes; ui.sheet = null; if (fn) await fn(); render(); break; }
      case 'open': ui.sheet = null; push(el.dataset.k ? { name: v, kind: el.dataset.k } : { name: v }); break;
      // recurring actions
      case 'unskipAsk': { const [rid, date] = id.slice(5).split('|'); ui.sheet = { name: 'unskip', ruleId: rid, date }; render(); break; }
      case 'unskipOne': { S.skips = S.skips.filter((k) => !(k.ruleId === id && k.date === v)); await save('skips'); ui.sheet = null; toast('Payment restored', async () => { S.skips.push({ ruleId: id, date: v }); await save('skips'); toast('Skipped again'); }); break; }
      case 'toggleKey': top.showKey = !top.showKey; render(); break;
      case 'occSkip': ui.sheet = { ...ui.sheet, step: 'skip' }; render(); setTimeout(() => { const i = document.getElementById('skipCount'); if (i) i.select(); }, 30); break;
      case 'occBack': ui.sheet = { ...ui.sheet, step: null }; render(); break;
      case 'skipFrom': {
        const n = Math.max(1, Math.floor(Number(document.getElementById('skipCount').value) || 1));
        const r = S.rules.find((x) => x.id === id);
        const dates = E.occurrences(r, v, E.addDays(v, 4000), E.ctxOf(S)).filter((d) => d >= v).slice(0, n);
        dates.forEach((d) => S.skips.push({ ruleId: id, date: d }));
        await save('skips'); ui.sheet = null;
        toast(`Skipped ${dates.length} payment${dates.length === 1 ? '' : 's'}`, async () => { S.skips = S.skips.filter((k) => !(k.ruleId === id && dates.includes(k.date))); await save('skips'); toast('Restored'); });
        break;
      }
      case 'occDeleteAll': ui.sheet = { name: 'delRec', ruleId: id, date: v }; await delRecAction(false); break;
      case 'skipOne': S.skips.push({ ruleId: id, date: v }); await save('skips'); ui.sheet = null; toast('Skipped'); break;
      case 'skipN': {
        const n = Math.max(1, Number(document.getElementById('skipN').value) || 1);
        const r = S.rules.find((x) => x.id === id);
        E.occurrences(r, TODAY, E.addDays(TODAY, 1500), E.ctxOf(S)).slice(0, n).forEach((d) => S.skips.push({ ruleId: id, date: d }));
        await save('skips'); ui.sheet = null; toast(`Skipped ${n}`); break;
      }
      case 'unskip': S.skips = S.skips.filter((s) => !(s.ruleId === id && s.date >= TODAY)); await save('skips'); ui.sheet = null; toast('Skips removed'); break;
      case 'occEditOne': case 'occEditFuture': {
        const r = S.rules.find((x) => x.id === id); if (!r) break;
        if (isLocked(v)) { toast(lockMsg(v)); break; }
        ui.sheet = null; ui.form = newForm({ rule: r }); ui.form.date = v;
        if (a === 'occEditOne') { ui.form.mode = 'default'; ui.form.ruleId = null; ui.form.occ = { ruleId: r.id, date: v }; }
        else { ui.form.split = { ruleId: r.id, from: v }; ui.form.ruleId = v > r.start ? null : r.id; }
        push({ name: 'add' }); break;
      }
      case 'editRule': { const r = S.rules.find((x) => x.id === id); ui.sheet = null; openForm({ rule: r }); break; }
      case 'pauseRule': { const r = S.rules.find((x) => x.id === id); r.active = r.active === false; await save('rules'); ui.sheet = null; toast(r.active ? 'Resumed' : 'Paused'); break; }
      case 'ruleMenu': ui.sheet = { name: 'ruleMenu', ruleId: id }; render(); break;
      // wallets
      case 'walletNew': push({ name: 'wallet', isNew: true, wallet: { id: DB.uid(), name: '', type: 'bank', opening: 0, openingDate: S.settings.startDate, inNetWorth: false, dueDay: null } }); break;
      case 'walletEdit': { const w = S.wallets.find((x) => x.id === id); push({ name: 'wallet', isNew: false, wallet: { ...w }, oldName: w.name }); break; }
      case 'wtoggle': top.wallet[el.dataset.k] = !top.wallet[el.dataset.k]; render(); break;
      case 'walletSave': {
        const w = top.wallet; w.name = (w.name || '').trim();
        if (!w.name) { document.getElementById('wwarn').textContent = 'Give the account a name.'; break; }
        if (S.wallets.some((x) => x.name === w.name && x.id !== w.id)) { document.getElementById('wwarn').textContent = 'You already have an account with that name.'; break; }
        w.opening = Number(String(w.opening).replace(/[$,\s]/g, '')) || 0; w.room = null;
        if (top.grpColor) { S.settings.typeColors = { ...(S.settings.typeColors || {}) }; if (top.grpColor === 'default') delete S.settings.typeColors[w.type]; else S.settings.typeColors[w.type] = top.grpColor; await save('settings'); }
        if (w.type === 'savings') {
          w.kind = w.kind || walletKind(w); w.inRoom = w.kind === 'regular' ? true : inRoom(w);
          if (w.kind !== 'regular') w.limit = null;
          if (w.kind !== 'regular' && top.roomVal != null) { const rv = Number(String(top.roomVal).replace(/[$,\s]/g, '')); S.settings.roomByKind = { ...(S.settings.roomByKind || {}) }; if (rv > 0) S.settings.roomByKind[w.kind] = rv; else delete S.settings.roomByKind[w.kind]; await save('settings'); }
        } else { w.inRoom = null; } w.limit = Number(String(w.limit || '').replace(/[$,\s]/g, '')) > 0 ? Number(String(w.limit).replace(/[$,\s]/g, '')) : null;
        if ((w.type === 'credit' || w.type === 'loan') && w.due && w.due.start) { w.due = { start: w.due.start, every: Math.max(1, Number(w.due.every) || 1), unit: w.due.unit || 'month' }; w.dueDay = null; } else if (w.type !== 'credit' && w.type !== 'loan') { w.due = null; w.dueDay = null; } else if (w.due && !w.due.start) w.due = null;
        const i = S.wallets.findIndex((x) => x.id === w.id);
        if (i >= 0) {
          if (top.oldName && top.oldName !== w.name) {
            S.transactions.forEach((t) => { if (t.wallet === top.oldName) t.wallet = w.name; if (t.toWallet === top.oldName) t.toWallet = w.name; });
            S.rules.forEach((r) => { if (r.template.wallet === top.oldName) r.template.wallet = w.name; if (r.template.toWallet === top.oldName) r.template.toWallet = w.name; });
            await save('transactions'); await save('rules');
          }
          S.wallets[i] = w;
        } else S.wallets.push(w);
        { const m = (S.settings.sort || {}).wallets; if (m === 'az' || m === 'za') applySort('wallets', m); }
        await save('wallets'); goBack(); toast('Saved'); break;
      }
      case 'walletDelete': {
        const w = top.wallet;
        if (S.transactions.some((t) => !t.deleted && (t.wallet === top.oldName || t.toWallet === top.oldName)) || S.rules.some((r) => r.template.wallet === top.oldName || r.template.toWallet === top.oldName)) { document.getElementById('wwarn').textContent = 'This account has transactions, so it can’t be deleted.'; break; }
        ask('Delete this account?', 'Delete', async () => { S.wallets = S.wallets.filter((x) => x.id !== w.id); S.budgets = S.budgets.filter((b) => b.id !== 'wallet:' + w.id); await save('wallets'); await save('budgets'); goBack(); toast('Deleted'); }); break;
      }
      // budgets
      case 'budgetRepeat': top.d.rep[id] = !top.d.rep[id]; top.d.dirty = true; render(); break;
      case 'budgetMonth': {
        if (v === top.month) break;
        const go = () => { top.month = v; const basis = top.d.basis; top.d = { basis, open: top.d.open, dirty: false, ...loadBudgetVals(v, basis) }; render(); };
        if (top.d.dirty) ask('Discard unsaved budget changes?', 'Discard', async () => go()); else go();
        break;
      }
      case 'budgetCopy': {
        const c = loadBudgetVals(E.shiftKey(top.month, -1), top.d.basis);
        top.d.vals = c.vals; top.d.rep = c.rep; top.d.gmode = c.gmode; top.d.gsplit = c.gsplit; top.d.gafter = c.gafter; top.d.gdate = c.gdate; top.d.gpick = c.gpick; top.d.dirty = true; render(); toast('Copied — tap Save to keep'); break;
      }
      case 'bsecToggle': ui.bcol = ui.bcol || {}; ui.bcol[v] = !ui.bcol[v]; render(); break;
      case 'budgetToggle': top.d.open[id] = !top.d.open[id]; render(); break;
      case 'savEdit': ui.sheet = { name: 'savEdit', id }; render(); break;
      case 'savMode': top.d.gmode[id] = v; top.d.dirty = true; render(); break;
      case 'savDate': top.d.gdate = top.d.gdate || {}; top.d.gdate[id] = v; top.d.gpick = top.d.gpick || {}; top.d.gpick[id] = v !== `${top.month.slice(0, 4)}-12-31`; top.d.dirty = true; render(); break;
      case 'savPick': top.d.gpick = top.d.gpick || {}; top.d.gpick[id] = true; top.d.dirty = true; render(); break;
      case 'savSplit': top.d.gsplit[id] = v; top.d.dirty = true; render(); break;
      case 'savAfter': top.d.gafter = top.d.gafter || {}; top.d.gafter[id] = top.d.gafter[id] === 'keep' ? 'stop' : 'keep'; top.d.dirty = true; render(); break;
      case 'goalPickOpen': ui.sheet = { name: 'goalPick', id, kind: v }; render(); break;
      case 'goalPickSet': { top.d.gafter = top.d.gafter || {}; ({ mode: top.d.gmode, split: top.d.gsplit, after: top.d.gafter })[el.dataset.k][id] = v; top.d.dirty = true; ui.sheet = null; render(); break; }
      case 'budgetBasis': {
        const d = top.d; if (d.basis === v) break;
        const k = budgetCalc(d, top.month);
        S.categories.filter((c) => c.type === 'expense').forEach((c) => {
          if (!bnum(d.vals[c.id])) return;
          d.vals[c.id] = v === 'pct' ? String(Math.round(k.pct[c.id] * 10) / 10) : (k.amt[c.id] ? String(k.amt[c.id]) : '');
        });
        d.basis = v; render(); break;
      }
      case 'budgetSave': {
        const d = top.d, k = budgetCalc(d, top.month);
        const problems = [];
        const parents = S.categories.filter((c) => c.type === 'expense' && !c.parent);
        const anyCat = S.categories.some((c) => c.type === 'expense' && bnum(d.vals[c.id]));
        if (d.basis === 'pct' && anyCat && !(k.overall > 0)) problems.push('Add your income (and leave some after savings and debt) to budget by %.');
        if (k.inc && k.overall < -0.004) problems.push(`Savings and debt add up to ${money(k.sav + k.debt)}, more than income of ${money(k.inc)}.`);
        else if (k.inc && k.unAmt < -0.004) problems.push(`Recurring bills (${money(k.rec)}) and categories (${money(k.sumAmt)}) add up to more than your allocated spend of ${money(k.overall)}.`);
        savW().forEach((w) => { const m = d.gmode[w.id] || 'month'; if (m !== 'month' && !bnum(d.vals['goal:' + w.id])) problems.push(`${w.name}: enter ${m === 'custom' ? 'a target balance' : 'a goal for the year'}, or switch it back to Monthly.`); });
        parents.forEach((p) => {
          const subs = S.categories.filter((s) => s.parent === p.id && bnum(d.vals[s.id]));
          if (!subs.length) return;
          if (!bnum(d.vals[p.id])) { if (d.basis === 'pct') problems.push(`${p.name}: in % mode, set ${p.name} first; subcategories are a percent of it. Or switch to $ to have ${p.name} total its subcategories.`); }
          else if (k.left(p.id).amt < -0.004) problems.push(`${p.name}: subcategories add up to more than ${p.name}.`);
        });
        incCatsTop().forEach((p) => { if (bnum(d.vals[p.id]) && k.incSub[p.id] > k.incAmt[p.id] + 0.004) problems.push(`${p.name}: income subcategories add up to more than ${p.name}.`); });
        if (problems.length) { document.getElementById('bwarn').innerHTML = problems.map(esc).join('<br>'); break; }
        const mk = top.month, out = {};
        if (!k.inc && bnum(d.vals.overall)) out.overall = { amount: r2(bnum(d.vals.overall)) }; // older typed-in overall stays until income is set
        S.categories.forEach((c) => {
          if (c.type === 'expense') { if (k.amt[c.id]) out[c.id] = { amount: k.amt[c.id], pct: d.basis === 'pct' ? bnum(d.vals[c.id]) : null }; }
          else if (bnum(d.vals[c.id])) out[c.id] = { amount: r2(bnum(d.vals[c.id])) };
        });
        savW().forEach((w) => { const m = d.gmode[w.id] || 'month', sp = d.gsplit[w.id] || 'opt'; const n = bnum(d.vals['wallet:' + w.id]); const af = (d.gafter || {})[w.id] || 'stop'; if (n && (m === 'month' || sp === 'manual' || af === 'keep')) out['wallet:' + w.id] = { amount: r2(n) }; });
        debtW().forEach((w) => { const n = bnum(d.vals['debt:' + w.id]); if (n) out['debt:' + w.id] = { amount: r2(n) }; });
        // yearly savings goals are saved for the whole budget year
        const yr = top.month.slice(0, 4);
        S.settings.savingsGoals = S.settings.savingsGoals || {};
        const yg = {};
        savW().forEach((w) => { const m = d.gmode[w.id] || 'month'; const n = bnum(d.vals['goal:' + w.id]); if (m === 'in' && n) yg[w.id] = { mode: m, amount: r2(n), split: d.gsplit[w.id] || 'opt', after: (d.gafter || {})[w.id] || 'stop' }; });
        S.settings.customGoals = { ...(S.settings.customGoals || {}) };
        savW().forEach((w) => { const m = d.gmode[w.id] || 'month'; const n = bnum(d.vals['goal:' + w.id]); if (m === 'custom' && n) { const g = draftGoal(d, w, top.month); S.settings.customGoals[w.id] = { amount: r2(n), date: g.date, split: g.split, after: g.after, setAt: g.setAt }; } else delete S.settings.customGoals[w.id]; });
        if (Object.keys(yg).length) S.settings.savingsGoals[yr] = yg; else delete S.settings.savingsGoals[yr];
        // a changed amount set to repeat replaces what later months had for it
        const was = loadBudgetVals(mk, d.basis);
        const changed = (bid) => String(was.vals[bid] || '') !== String(d.vals[bid] || '') || !!was.rep[bid] !== !!d.rep[bid];
        const roll = new Set(budgetIds().filter((bid) => out[bid] && d.rep[bid] && changed(bid)));
        const replaced = new Set(S.budgets.filter((x) => roll.has(x.id) && x.month && x.month > mk).map((x) => x.month));
        const others = S.budgets.filter((x) => x.month !== mk && !(roll.has(x.id) && x.month && x.month > mk));
        const mine = [];
        budgetIds().forEach((bid) => {
          if (out[bid]) { mine.push({ id: bid, month: mk, pct: null, ...out[bid], repeat: !!d.rep[bid] }); return; }
          // cleared: if a repeating budget would flow into this month, stop it here
          const before = E.budgetFor(others, bid, mk);
          if (before) mine.push({ id: bid, month: mk, amount: 0, pct: null, repeat: false });
        });
        S.budgets = others.concat(mine);
        d.dirty = false;
        S.settings.budgetBasis = d.basis;
        document.getElementById('bwarn').textContent = '';
        await save('budgets'); await save('settings'); toast(replaced.size ? `Budgets saved · also updated ${replaced.size} later month${replaced.size === 1 ? '' : 's'}` : 'Budgets saved'); break;
      }
      // categories
      case 'catEdit': { const c = cat(id); push({ name: 'cat', isNew: false, cat: { ...c } }); break; }
      case 'catNew': {
        const parent = el.dataset.parent ? cat(el.dataset.parent) : null;
        push({ name: 'cat', isNew: true, cat: { id: DB.uid(), name: '', icon: parent ? parent.icon : 'star', color: parent ? parent.color : COLOR_CHOICES[0], type: parent ? parent.type : (el.dataset.type || 'expense'), parent: parent ? parent.id : null } });
        break;
      }
      case 'catToggle': top.open[id] = !top.open[id]; render(); break;
      case 'catType': top.cat.type = v; top.cat.parent = null; render(); break;
      case 'catParent': { const pc = v ? cat(v) : null; top.cat.parent = pc ? pc.id : null; if (pc && !top.cat.name) { top.cat.color = pc.color; top.cat.icon = pc.icon; } render(); break; }
      case 'catColor': top.cat.color = v; render(); break;
      case 'catIcon': top.cat.icon = v; render(); break;
      case 'iconsToggle': top.iconsOpen = !top.iconsOpen; render(); break;
      case 'coloursToggle': top.coloursOpen = !top.coloursOpen; render(); break;
      case 'catSave': {
        const c = top.cat; c.name = (c.name || '').trim();
        if (!c.name) { document.getElementById('cwarn').textContent = 'Give it a name.'; break; }
        const i = S.categories.findIndex((x) => x.id === c.id);
        if (i >= 0) S.categories[i] = c; else S.categories.push(c);
        { const m = (S.settings.sort || {}).categories; if (m === 'az' || m === 'za') applySort('categories', m); }
        if (!COLOR_CHOICES.some((x) => x.toLowerCase() === c.color.toLowerCase())) { const cc = (S.settings.customColors || []).filter((x) => x.toLowerCase() !== c.color.toLowerCase()); S.settings.customColors = [c.color].concat(cc).slice(0, 12); await save('settings'); }
        await save('categories'); goBack(); toast('Saved'); break;
      }
      case 'catDelete': {
        const c = top.cat;
        const nTx = S.transactions.filter((t) => !t.deleted && (t.category === c.id || t.sub === c.id)).length + S.rules.filter((r) => r.template.category === c.id || r.template.sub === c.id).length;
        const nSub = S.categories.filter((s) => s.parent === c.id).length;
        if (nSub) { document.getElementById('cwarn').textContent = `Delete its ${nSub} subcategor${nSub === 1 ? 'y' : 'ies'} first.`; break; }
        if (nTx) { document.getElementById('cwarn').textContent = `${nTx} transaction${nTx === 1 ? ' uses' : 's use'} this category. Change ${nTx === 1 ? 'it' : 'them'} to another category first.`; break; }
        ask('Delete this category?', 'Delete', async () => { S.categories = S.categories.filter((x) => x.id !== c.id); S.budgets = S.budgets.filter((b) => b.id !== c.id); await save('categories'); await save('budgets'); goBack(); toast('Deleted'); }); break;
      }
      // settings
      case 'themeSet': { const k = el.dataset.k; const val = k === 'anim' ? v === '1' : v; S.settings.theme = { ...th(), [k]: val }; applyTheme(); render(); await save('settings'); break; }
      case 'scheduleSave': {
        const d = top.sc;
        const ns = { frequency: d.frequency, day1: Number(d.day1) || 30, day2: Number(d.day2) || 15, anchor: d.anchor || TODAY, effectiveFrom: d.effectiveFrom || TODAY };
        if (ns.effectiveFrom < S.settings.startDate) ns.effectiveFrom = S.settings.startDate;
        // keep schedules that started before this one; anything starting on or after it is replaced
        const kept = E.segments(S.schedule).filter((x) => (x.effectiveFrom || '0000-00-00') < ns.effectiveFrom).map(({ history, ...x }) => x);
        S.schedule = { ...ns, history: kept };
        S.settings.schedule = S.schedule; await save('settings');
        top.sc = null;
        ui.month = clampMonth(E.monthKeyFor(S.schedule, TODAY, hs())); toast('Pay schedule saved'); render(); break;
      }
      case 'holDel': { const [d, n] = v.split('|'); S.holidays = S.holidays.filter((h) => !(h.date === d && h.name === n)); await save('holidays'); render(); break; }
      case 'holAdd': { const d = document.getElementById('holDate').value, n = document.getElementById('holName').value.trim() || 'Holiday'; if (d) { S.holidays.push({ date: d, name: n }); await save('holidays'); render(); } break; }
    }
  });


  // ---------- swipe rows (Gmail-style) ----------
  const OPEN = 128;
  let drag = null, suppressClick = false, openRow = null;
  const setX = (row, x, animate) => { const tx = row.querySelector('.tx'); tx.style.transition = animate ? 'transform .18s' : 'none'; tx.style.transform = x ? `translateX(${x}px)` : ''; row.dataset.x = x; };
  const closeOpen = () => { if (openRow && document.body.contains(openRow)) setX(openRow, 0, true); openRow = null; };
  document.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.swipe');
    if (e.target.closest('.acts')) return;
    if (openRow && openRow !== row) closeOpen();
    if (!row) return;
    drag = { row, x0: e.clientX, y0: e.clientY, base: Number(row.dataset.x || 0), moving: false };
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moving) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) drag.moving = true; else if (Math.abs(dy) > 10) { drag = null; return; } else return; }
    setX(drag.row, Math.max(-OPEN - 20, Math.min(OPEN + 20, drag.base + dx)), false);
  });
  const endDrag = () => {
    if (!drag) return;
    if (drag.moving) {
      const x = Number(drag.row.dataset.x || 0);
      const snap = x > OPEN / 2 ? OPEN : x < -OPEN / 2 ? -OPEN : 0;
      setX(drag.row, snap, true);
      openRow = snap ? drag.row : null;
      suppressClick = true; setTimeout(() => { suppressClick = false; }, 300);
    }
    drag = null;
  };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener('click', (e) => {
    if (suppressClick && e.target.closest('.swipe .tx')) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (openRow && e.target.closest('.swipe .tx')) { closeOpen(); e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  function clampMonth(key) {
    const first = E.monthKeyFor(S.schedule, S.settings.startDate, hs());
    return key < first ? first : key;
  }

  // ---------- start ----------
  const ACCENTS = [['Pink', '#EFA2B5', '#B8456E'], ['Lavender', '#C9B1F5', '#6B48B8'], ['Mint', '#8FD9C0', '#22795F'], ['Sky', '#8EC5F5', '#2F6FB8'], ['Peach', '#F5B98E', '#A85A22'], ['Lemon', '#EFD98A', '#7E6A10'], ['Coral', '#F59A92', '#B83A30'], ['Silver', '#C9C5CB', '#55505A']];
  const TH_DEFAULT = { mode: 'dark', accent: 'Pink', font: 'm', shape: 'rounded', layout: 'expanded', net: 'colourful', bars: 'simple', anim: true };
  const th = () => ({ ...TH_DEFAULT, ...(S.settings.theme || {}) });
  let sysQuery = null;
  function applyTheme() {
    const t = th(), root = document.documentElement;
    if (!sysQuery && window.matchMedia) { sysQuery = window.matchMedia('(prefers-color-scheme: light)'); sysQuery.addEventListener && sysQuery.addEventListener('change', () => { if (th().mode === 'system') { applyTheme(); render(); } }); }
    const mode = t.mode === 'system' ? (sysQuery && sysQuery.matches ? 'light' : 'dark') : t.mode === 'light' ? 'light' : 'dark';
    root.dataset.theme = mode;
    const acc = t.accent === 'custom' && t.accentCustom ? ['custom', t.accentCustom] : (ACCENTS.find((x) => x[0] === t.accent) || ACCENTS[0]);
    root.style.setProperty('--pink', acc[1]);
    root.dataset.shape = t.shape; root.dataset.net = t.net; root.dataset.layout = t.layout; root.dataset.bars = t.bars; root.dataset.anim = t.anim ? 'on' : 'off';
    const app = document.getElementById('app'); if (app) app.style.zoom = { s: 0.92, m: 1, l: 1.1 }[t.font] || 1;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', mode === 'light' ? '#F7F3F5' : '#1F1E22');
  }
  async function start() {
    DBH = await DB.load();
    S = DBH.state;
    TODAY = todayStr();
    applyTheme();
    await postDue();
    ui.month = clampMonth(E.monthKeyFor(S.schedule, TODAY, hs()));
    history.replaceState({ d: 0 }, '');
    const addShortcut = new URLSearchParams(location.search).get('add') === '1';
    if (!addShortcut) restoreNav();
    render();
    if (addShortcut) { history.replaceState({ d: 0 }, '', location.pathname); openForm({}); }
    window.addEventListener('online', () => scheduleSync());
    if (dirty().length) scheduleSync();
  }
  start().catch((err) => { $app().innerHTML = `<section class="screen"><h1>Something went wrong</h1><p class="muted">${esc(err && err.message)}</p></section>`; });
})();
