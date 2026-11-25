document.addEventListener('DOMContentLoaded', () => {
  const page = document.getElementById('catalog');
  const tabs = [...page.querySelectorAll('[data-course-tab]')];
  const type = page.querySelector('#course-type');
  const scope = page.querySelector('#course-scope');
  const query = page.querySelector('#course-query');
  const cards = [...page.querySelectorAll('[data-course]')];
  let tab = 'all';
  function filter() {
    const term = query.value.trim().toLocaleLowerCase('ko');
    let count = 0;
    cards.forEach(card => {
      const title = card.querySelector('.course-title').textContent;
      const text = scope.value === 'coach' ? '도와쌤' : scope.value === 'title' ? title : title + ' 도와쌤 ' + card.dataset.kind;
      const match = (tab === 'all' || card.dataset.kind === tab) &&
        (type.value === 'all' || card.dataset.kind === type.value) && text.toLocaleLowerCase('ko').includes(term);
      card.hidden = !match;
      if (match) count++;
    });
    page.querySelector('#course-count').textContent = `프로그램 ${count}개`;
    page.querySelector('#course-empty').hidden = count !== 0;
  }
  tabs.forEach(button => button.addEventListener('click', () => {
    tab = button.dataset.courseTab;
    // A tab change starts a fresh product-type selection.
    type.value = 'all';
    tabs.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    filter();
  }));
  type.addEventListener('change', filter);
  scope.addEventListener('change', filter);
  query.addEventListener('input', filter);
  let saved = [];
  try { const value = JSON.parse(localStorage.getItem('canvas-saved-courses') || '[]'); if (Array.isArray(value)) saved = value.filter(id => typeof id === 'string'); } catch (_) {}
  page.querySelectorAll('[data-save]').forEach(button => {
    function render() { const active = saved.includes(button.dataset.save); button.setAttribute('aria-pressed', String(active)); button.querySelector('span').textContent = active ? '♥' : '♡'; }
    render();
    button.addEventListener('click', () => {
      saved = saved.includes(button.dataset.save) ? saved.filter(id => id !== button.dataset.save) : [...saved, button.dataset.save];
      try { localStorage.setItem('canvas-saved-courses', JSON.stringify(saved)); } catch (_) {}
      render();
    });
  });
  filter();
});

// Seamless belts; visual duplicates stay out of keyboard and screen-reader order.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.home-belt-window').forEach(belt => {
    const group = belt.querySelector('.home-belt-group');
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(link => link.setAttribute('tabindex', '-1'));
    belt.querySelector('.home-belt-track').appendChild(copy);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => belt.classList.toggle('is-visible', entry.isIntersecting));
    }, { threshold: 0.1 });
    observer.observe(belt);
    const control = belt.closest('section').querySelector('.home-belt-controls button');
    control.addEventListener('click', () => {
      const paused = belt.classList.toggle('is-paused');
      control.setAttribute('aria-pressed', String(paused));
      control.textContent = paused ? '다시 재생' : '이동 멈추기';
    });
  });
});
