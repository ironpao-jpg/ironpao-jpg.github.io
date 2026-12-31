'use strict';
(() => {
  const share = document.querySelector('#iy-share');
  const url = document.querySelector('link[rel=canonical]').href;
  const status = document.querySelector('#iy-status');
  if (!navigator.share) share.querySelector('span').textContent = '複製連結';
  share.hidden = false;
  share.onclick = async () => {
    status.textContent = '';
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = '已複製介紹頁連結';
    } catch { window.prompt('請選取並複製介紹頁連結', url); }
  };
  const parts = Array.from(document.querySelectorAll('.iy-cv details'));
  const toggle = document.querySelector('#iy-toggle');
  function update() { toggle.textContent = parts.every(d => d.open) ? '全部收合' : '全部展開'; }
  toggle.hidden = false;
  toggle.onclick = () => {
    const open = parts.some(d => !d.open);
    parts.forEach(d => { d.open = open; });
    update();
  };
  parts.forEach(d => d.addEventListener('toggle',update));
  update();
  function focusPart() {
    const target = parts.find(d => '#' + d.id === location.hash);
    if (target) target.open = true;
  }
  focusPart();
  window.addEventListener('hashchange',focusPart);
  const viewer = document.querySelector('#iy-viewer');
  if (!viewer.showModal) return;
  const pic = viewer.querySelector('img');
  for (const link of document.querySelectorAll('.iy-card, [data-moment]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      pic.alt = link.querySelector('img').alt;
      pic.src = link.href;
      viewer.showModal();
    });
  }
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.addEventListener('click',event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close',() => pic.removeAttribute('src'));
})();