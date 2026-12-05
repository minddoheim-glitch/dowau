document.addEventListener('DOMContentLoaded', () => {
  const belt = document.querySelector('.catalog-review-belt');
  const track = belt?.querySelector('.catalog-review-track');
  const toggle = document.querySelector('.catalog-review-toggle');
  if (!belt || !track || !toggle) return;

  function rebuild(cards) {
    // Update the two identical groups together so the loop never has a gap.
    const group = document.createElement('div');
    group.className = 'catalog-review-group';
    cards.forEach(item => {
      const title = item.querySelector('h3')?.textContent?.trim();
      if (!title) return;
      const card = document.createElement('a');
      card.className = 'catalog-review-card';
      card.href = item.href;
      card.target = '_blank'; card.rel = 'noopener noreferrer';
      const stars = document.createElement('span');
      stars.className = 'catalog-review-stars'; stars.setAttribute('aria-hidden', 'true'); stars.textContent = '★★★★★';
      const heading = document.createElement('h3'); heading.textContent = title;
      const body = document.createElement('p'); body.textContent = item.querySelector('p')?.textContent || '';
      card.append(stars, heading, body); group.append(card);
    });
    if (!group.children.length) return;
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true'); copy.inert = true;
    copy.querySelectorAll('a').forEach(link => link.tabIndex = -1);
    track.replaceChildren(group, copy);
    track.style.setProperty('--catalog-review-duration', `${Math.max(60, group.children.length * 9)}s`);
  }
  rebuild([...track.querySelectorAll('.catalog-review-card')]);
  // Feed refreshes keep the original review words; dates and source captions stay removed.
  document.addEventListener('reviews:updated', () => {
    const source = document.querySelector('#one-day-review-belt .home-belt-group');
    if (source) rebuild([...source.querySelectorAll('a')].slice(0, 20));
  });
  new IntersectionObserver(entries => {
    entries.forEach(entry => belt.classList.toggle('is-visible', entry.isIntersecting));
  }, { threshold: 0.05 }).observe(belt);
  toggle.addEventListener('click', () => {
    const paused = belt.classList.toggle('is-paused');
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? '다시 재생' : '이동 멈추기';
  });
  belt.addEventListener('pointerdown', () => belt.classList.add('is-interacting'));
  ['pointerup', 'pointercancel'].forEach(type => window.addEventListener(type, () => belt.classList.remove('is-interacting')));
  const visibility = () => belt.classList.toggle('is-document-hidden', document.hidden);
  document.addEventListener('visibilitychange', visibility); visibility();
});
