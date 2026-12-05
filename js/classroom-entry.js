document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.catalog-review-track');
  document.querySelectorAll('[data-review-direction]').forEach(button => button.addEventListener('click', () => {
    const step = (track.querySelector('a')?.getBoundingClientRect().width || 300) + 20;
    track.scrollBy({ left: step * Number(button.dataset.reviewDirection), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }));
  // Reuse the existing first-party review feed after it refreshes; never fabricate ratings.
  document.addEventListener('reviews:updated', () => {
    const source = document.querySelector('#one-day-review-belt .home-belt-group');
    if (!source || !track) return;
    const cards = [...source.querySelectorAll('a')].slice(0,12).map(item => {
      const card = item.cloneNode(true); card.className = 'catalog-review-card';
      return card;
    });
    if (cards.length) track.replaceChildren(...cards);
  });
});
