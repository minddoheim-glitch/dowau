document.addEventListener('DOMContentLoaded', () => {
  const tabs = [...document.querySelectorAll('[data-student-panel]')];
  function select(tab) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.dataset.studentPanel).hidden = !selected;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
      if (next === null) return;
      event.preventDefault(); select(tabs[next]); tabs[next].focus();
    });
  });
  const source = document.querySelector('#catalog .catalog-review-track');
  const destination = document.querySelector('.student-written-reviews');
  if (!source || !destination) return;
  // Reuse the same genuine Naver reviews, including refreshed feed results.
  function sync() {
    const cards = [...source.querySelectorAll('.catalog-review-group:first-child .catalog-review-card')];
    destination.replaceChildren(...cards.map(card => card.cloneNode(true)));
  }
  sync();
  new MutationObserver(sync).observe(source, { childList: true, subtree: true });
});
