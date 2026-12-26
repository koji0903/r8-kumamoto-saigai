// 市町の「暮らしの支援」ガイド共通：折りたたんだカードの補助。
// - 検索した言葉が折りたたんだ中だけにあるときは、そのカードを開く
// - しぼり込んだときに「結果を見る」リンクを出す
// - 印刷するときは、すべてのカードを開く
// JavaScriptが動かないときも、カードはブラウザの機能だけで開ける。
(() => {
  'use strict';
  const link = document.getElementById('utoResultLink');
  const mores = () => [...document.querySelectorAll('.uto-card-more')];
  const visible = element => element.style.display !== 'none';

  document.addEventListener('living-support:filtered', event => {
    const { query, count, filtered } = event.detail;
    if (link) {
      link.hidden = !filtered || count === 0;
      link.textContent = `${count}件の結果を見る ↓`;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    for (const more of mores()) {
      const card = more.closest('.uto-card');
      if (more.dataset.autoOpened) {
        more.open = false;
        delete more.dataset.autoOpened;
      }
      if (!terms.length || !visible(card) || more.open) continue;
      const all = card.textContent.toLowerCase();
      const inside = more.textContent.toLowerCase();
      const outside = all.replace(inside, '');
      if (terms.some(term => inside.includes(term) && !outside.includes(term))) {
        more.open = true;
        more.dataset.autoOpened = 'true';
      }
    }
  });

  link?.addEventListener('click', event => {
    const section = [...document.querySelectorAll('.uto-sup-section')].find(visible);
    const heading = section?.querySelector('h2');
    if (!heading) return;
    event.preventDefault();
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  });

  document.getElementById('utoSupSearch')?.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && link && !link.hidden) link.click();
  });

  let openedForPrint = [];
  window.addEventListener('beforeprint', () => {
    openedForPrint = mores().filter(more => !more.open);
    openedForPrint.forEach(more => { more.open = true; });
  });
  window.addEventListener('afterprint', () => {
    openedForPrint.forEach(more => { more.open = false; });
    openedForPrint = [];
  });
})();
