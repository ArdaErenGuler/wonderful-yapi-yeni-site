import './style.css';
import './photos.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './pages.css';
// Sayfaya özel modüller yalnızca o sayfada ilgili bölüm varsa yüklenir
const initHero = async (rm) => (await import('./hero.js')).initHero(rm);
const initProcess = async (rm) => (await import('./process.js')).initProcess(rm);
const initViewer = async (rm) => (await import('./viewer.js')).initViewer(rm);
// Harita three.js kullanır; ilk açılışı hızlandırmak için ayrı dosyada yüklenir
const initMap = async (rm) => (await import('./map.js')).initMap(rm);
const initGallery = async () => (await import('./gallery.js')).initGallery();
import photos from './photos.json';

// Fotoğrafları manifestten yerleştir (gerçek fotoğraflar için src/photos.json yeterli)
const base = import.meta.env.BASE_URL;
document.querySelectorAll('[data-photo]').forEach((el) => {
  const p = photos[el.dataset.photo]; if (!p) return;
  el.src = base + p.src; if (!el.alt) el.alt = p.alt || '';
});
const cl = document.getElementById('credits');
if (cl) {
  const seen = new Set();
  Object.values(photos).filter((p) => p.placeholder && p.credit && !seen.has(p.src) && seen.add(p.src))
    .forEach((p) => { const li = document.createElement('li'); li.innerHTML = '<a href="' + p.page + '" target="_blank" rel="noopener">' + p.alt + '</a> — ' + p.credit; cl.appendChild(li); });
}

gsap.registerPlugin(ScrollTrigger);

// ?motion=1 → "hareketi azalt" ayarı açık cihazlarda da animasyonları test etmek için
const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('motion');
if (rm) document.documentElement.classList.add('rm');

// Her 3D bölüm bağımsız; biri başarısız olursa sayfa yine çalışır.
const modules = [['#hero', initHero], ['#surec', initProcess], ['#projList', initViewer], ['#mapCanvas', initMap], ['.gallery', initGallery]]
  .filter(([sel]) => document.querySelector(sel));
Promise.all(modules.map(async ([name, fn]) => {
  try { await fn(rm); } catch (e) {
    console.warn('3D bölüm yüklenemedi: ' + name, e);
    document.documentElement.classList.add('no-webgl');
  }
})).then(() => ScrollTrigger.refresh());

// Gösterim animasyonları
if (!rm) {
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(el, { y: 28, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}

// Sayaçlar
document.querySelectorAll('[data-count]').forEach((el) => {
  const end = Number(el.dataset.count);
  const fmt = (n) => Math.round(n).toLocaleString('tr-TR');
  if (rm) { el.textContent = fmt(end); return; }
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: el, start: 'top 90%', once: true,
    onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: () => (el.textContent = fmt(o.v)) }),
  });
});

// Mobil / tablet menü (tam ekran panel)
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menuBtn');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
window.matchMedia('(min-width: 1100px)').addEventListener('change', (m) => m.matches && setMenu(false));

// Üst menü: kaydırınca koyu, ince zemin
const head = document.querySelector('.site-head');
const onScroll = () => head.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
// #bölüm bağlantısıyla açılışta ve geri gelindiğinde tarayıcı kaydırmayı sonradan uygular
['load', 'pageshow', 'hashchange'].forEach((ev) => window.addEventListener(ev, () => requestAnimationFrame(onScroll)));

// Ön değerlendirme hesaplayıcı
const form = document.getElementById('calc');
const out = document.getElementById('calcOut');
// WhatsApp: şimdilik Veysel Kaya'nın kişisel hattı. Şirket WhatsApp hattı gelince bu numara ile
// partials/footer.html, index.html ve iletisim.html içindeki wa.me/905365143836 bağlantıları değiştirilecek.
const WA = '905365143836';
if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  const yil = Number(f.yil);
  const notlar = [];
  if (yil && yil <= 2000) notlar.push('Yapı 2000 öncesi; güncel deprem yönetmeliği öncesinde yapılmış olabilir. Riskli yapı tespiti değerlendirmesi öncelikli olarak önerilir.');
  else if (yil && yil <= 2018) notlar.push('2000–2018 arası yapılar için mevcut durum ve zemin koşullarına göre tespit değerlendirmesi önerilir.');
  else if (yil) notlar.push('Yapı yaşı nispeten yeni; yine de zemin ve proje durumu için yerinde keşif yapılabilir.');
  if (f.tur === 'gecekondu') notlar.push('Müstakil/gecekondu türü yapılarda tapu ve mevcut hak durumunun ayrıca incelenmesi gerekir.');
  if (Number(f.kat) >= 5) notlar.push('Kat sayısı yüksek; statik inceleme kapsamı ve malik sayısı süreç planını etkiler.');
  notlar.push('Bu bölüm bilgilendirme amaçlıdır; resmi sonuç niteliği taşımaz. Kesin değerlendirme için ekibimiz yerinde keşif yapar.');
  const msg = `Merhaba, kentsel dönüşüm ön değerlendirmesi istiyorum.\nİlçe: ${f.ilce}\nYapı türü: ${f.tur === 'gecekondu' ? 'Müstakil / gecekondu' : 'Apartman'}\nYapı yılı: ${f.yil || '-'}\nKat: ${f.kat || '-'}\nAda/Parsel: ${f.ada || '-'}\nAd Soyad: ${f.ad}`;
  out.hidden = false;
  out.innerHTML = `<h4>Ön değerlendirme</h4><ul>${notlar.map((n) => `<li>${n}</li>`).join('')}</ul>
    <a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">Bilgileri WhatsApp ile gönder</a>
    <p class="fine">Bilgiler bu sayfadan sunucuya gönderilmez; yalnızca WhatsApp'ı açtığınızda mesaj metni olarak taşınır.</p>`;
  out.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'nearest' });
});

// Harita: Google'a ancak ziyaretçi isterse bağlanılır
document.querySelectorAll('[data-map]').forEach((box) => box.querySelector('button').addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.title = 'Wonderful Yapı ofis konumu';
  frame.src = box.dataset.map;
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  box.replaceWith(frame);
}));

// Hizmetler: yan içindekiler listesinde görünen hizmeti vurgula
const toc = document.querySelector('.svc-toc');
if (toc) {
  const tl = [...toc.querySelectorAll('a')];
  const so = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) tl.forEach((a) => a.classList.toggle('on', a.hash === '#' + en.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('.svc').forEach((s) => so.observe(s));
}
