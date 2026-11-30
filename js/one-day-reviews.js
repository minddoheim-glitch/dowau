// The server reads only public posts from cafe board 20; static cards remain on failure.
document.addEventListener('DOMContentLoaded', () => {
  const belt = document.getElementById('one-day-review-belt');
  if (!belt) return;
  let signature = '';
  async function update() {
    if (document.hidden) return;
    try {
      const response = await fetch('/api/reviews');
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data.items) || !data.items.length) return;
      const pins = [776, 773, 767, 248, 258];
      const seen = new Set();
      const items = [...pins.map(id => data.items.find(item => item.id === id)).filter(Boolean), ...data.items]
        .filter(item => {
          if (seen.has(item.id) || !Number.isInteger(item.id) || typeof item.title !== 'string') return false;
          seen.add(item.id); return true;
        });
      const next = JSON.stringify(items);
      if (next === signature) return;
      signature = next;
      const group = belt.querySelector('.home-belt-group');
      const cards = items.map(item => {
        const card = document.createElement('a');
        card.className = 'home-belt-card one-day-review-card';
        card.href = `https://cafe.naver.com/f-e/cafes/31547366/articles/${item.id}?menuid=20&referrerAllArticles=false`;
        card.target = '_blank'; card.rel = 'noopener noreferrer';
        const copy = document.createElement('div'); copy.className = 'home-belt-copy';
        const label = document.createElement('span'); label.className = 'one-day-review-label'; label.textContent = `수강생 후기 · ${item.date || ''}`;
        const title = document.createElement('h3'); title.textContent = item.title;
        const excerpt = document.createElement('p'); excerpt.textContent = item.excerpt || '';
        const link = document.createElement('span'); link.className = 'one-day-review-link'; link.textContent = '카페에서 후기 읽기 ↗';
        copy.append(label, title, excerpt, link); card.append(copy); return card;
      });
      group.replaceChildren(...cards);
      belt.style.setProperty('--one-day-belt-duration', `${items.length * 7}s`);
      document.dispatchEvent(new Event('reviews:updated'));
    } catch (_) { /* Keep readable, linked fallback cards when Naver is unavailable. */ }
  }
  update();
  setInterval(update, 300000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
});
