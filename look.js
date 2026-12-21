// Aussehen: wie das Handy (Standard), hell oder dunkel. Läuft vor dem ersten Bild, damit nichts aufblitzt.
const Look = {
  get v() { try { return localStorage.getItem('tonnova:look') || 'auto'; } catch { return 'auto'; } },
  get dark() { const v = Look.v; return v === 'dunkel' || (v === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches); },
  apply() { document.documentElement.dataset.look = Look.v; document.querySelector('meta[name=theme-color]')?.setAttribute('content', Look.dark ? '#0e1211' : '#f4f6f5'); window.TonnovaNative?.bar(Look.dark); },
  set(v) { try { localStorage.setItem('tonnova:look', v); } catch {} Look.apply(); }
};
Look.apply(); matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change', Look.apply);
