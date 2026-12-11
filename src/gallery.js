// Fotoğraf galerisi: küçük kareye tıklayınca büyük görüntüleyici açılır.
// JavaScript çalışmazsa bağlantılar fotoğrafı doğrudan açar.
export function initGallery() {
  const all = [...document.querySelectorAll('.gallery .g-item:not(.g-more)')];
  if (!all.length || !window.HTMLDialogElement) return;
  // Her galeri (ör. her proje) kendi fotoğrafları arasında gezinir
  let items = all;

  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Fotoğraf görüntüleyici');
  box.innerHTML = `
    <img alt="" />
    <button type="button" class="lb-btn lb-close" aria-label="Kapat">×</button>
    <button type="button" class="lb-btn lb-prev" aria-label="Önceki fotoğraf">‹</button>
    <button type="button" class="lb-btn lb-next" aria-label="Sonraki fotoğraf">›</button>
    <p class="lb-count" aria-live="polite"></p>`;
  document.body.appendChild(box);
  const img = box.querySelector('img');
  const count = box.querySelector('.lb-count');
  let i = 0;

  const show = (n) => {
    i = (n + items.length) % items.length;
    img.src = items[i].href;
    img.alt = items[i].querySelector('img').alt;
    count.textContent = `${i + 1} / ${items.length}`;
  };
  const close = () => box.close();

  all.forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    items = [...a.closest('.gallery').querySelectorAll('.g-item:not(.g-more)')];
    show(items.indexOf(a));
    box.showModal();
    document.documentElement.style.overflow = 'hidden';
  }));
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });

  // Telefonda parmakla kaydırma; boş alana dokununca kapanır
  let x0 = null;
  let swiped = false;
  box.addEventListener('pointerdown', (e) => { x0 = e.clientX; swiped = false; });
  box.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { swiped = true; show(i + (dx < 0 ? 1 : -1)); }
  });
  box.addEventListener('click', (e) => { if (e.target === box && !swiped) close(); });
}
