// Temsili önce/sonra çiftleri (Google Flow ile üretildi; gerçek proje fotoğrafları gelince değiştirilecek).
// "once" boşsa yalnızca dönüşüm sonrası gösterilir.
const PAIRS = {
  apt: { once: 'flow/proje-apt-once.webp', sonra: 'flow/proje-apt-sonra.webp' },
  kose: { once: 'flow/proje-kose-once.webp', sonra: 'flow/proje-kose-sonra.webp' },
  yamac: { once: 'flow/proje-yamac-once.webp', sonra: 'flow/proje-yamac-sonra.webp' },
  site: { once: 'flow/proje-site-once.webp', sonra: 'flow/proje-site-sonra.webp' },
};

// Proje adı veya yer bilgisi içermeyen temsili örnekler (gerçek proje fotoğrafları gelince projeye bağlanabilir).
export const PROJECTS = [
  { id: 1, ad: 'Apartman yenileme', yer: 'Temsili görselleştirme', il: 'Örnek', birim: 'Çok katlı konut', g: 'apt' },
  { id: 2, ad: 'Köşe parsel dönüşümü', yer: 'Temsili görselleştirme', il: 'Örnek', birim: 'Konut + ticari zemin', g: 'kose' },
  { id: 3, ad: 'Yamaç yerleşimi dönüşümü', yer: 'Temsili görselleştirme', il: 'Örnek', birim: 'Gecekondu alanı', g: 'yamac' },
  { id: 4, ad: 'Toplu dönüşüm alanı', yer: 'Temsili görselleştirme', il: 'Örnek', birim: 'Çok bloklu site', g: 'site' },
];

const base = import.meta.env.BASE_URL;

export function initViewer() {
  const list = document.getElementById('projList');
  const slider = document.getElementById('baSlider');
  const line = document.getElementById('baLine');
  const stage = document.querySelector('.v-stage');
  const before = document.getElementById('imgBefore');
  const after = document.getElementById('imgAfter');
  const title = document.getElementById('projTitle');
  const meta = document.getElementById('projMeta');

  const setSplit = () => {
    const v = Number(slider.value);
    line.style.left = `${v}%`;
    after.style.clipPath = `inset(0 0 0 ${v}%)`;
  };
  slider.addEventListener('input', setSplit);

  // Görsel üzerinde sürükleyerek de karşılaştırma
  let drag = false;
  const fromPointer = (e) => {
    const r = stage.getBoundingClientRect();
    slider.value = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    setSplit();
  };
  stage.addEventListener('pointerdown', (e) => { drag = true; stage.setPointerCapture(e.pointerId); fromPointer(e); });
  stage.addEventListener('pointermove', (e) => drag && fromPointer(e));
  stage.addEventListener('pointerup', () => { drag = false; });

  const hasBefore = {};
  const check = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });

  async function select(i) {
    const p = PROJECTS[i];
    const pair = PAIRS[p.g];
    [...list.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    title.textContent = p.ad;
    meta.innerHTML = `<span>${p.yer}</span><b>${p.birim}</b>`;
    after.src = base + pair.sonra;
    after.alt = `${p.ad}: dönüşüm sonrası (temsili)`;
    if (!(p.g in hasBefore)) hasBefore[p.g] = await check(base + pair.once);
    const two = hasBefore[p.g];
    stage.classList.toggle('single', !two);
    slider.closest('.ba').hidden = !two;
    if (two) {
      before.src = base + pair.once;
      before.alt = `${p.ad}: mevcut durum (temsili)`;
      slider.value = 50;
    } else {
      before.removeAttribute('src');
      slider.value = 0;
    }
    setSplit();
  }

  PROJECTS.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span class="n">${String(p.id).padStart(2, '0')}</span><span class="tx"><b>${p.ad}</b><small>${p.birim}</small></span>`;
    b.addEventListener('click', () => select(i));
    list.appendChild(b);
  });
  // projeler.html?p=4 → o projeyle aç (ana sayfadaki proje kartlarından gelinir)
  const q = Number(new URLSearchParams(location.search).get('p'));
  const start = Math.max(0, PROJECTS.findIndex((p) => p.id === q));
  select(start);
  if (q) document.getElementById('karsilastirma')?.scrollIntoView();
}
