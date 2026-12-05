document.addEventListener('DOMContentLoaded', () => {
  const page = document.getElementById('catalog');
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
});

// Seamless belts and a home feed sharing the existing YouTube page's rendered data.
document.addEventListener('DOMContentLoaded', () => {
  const initialized = new WeakSet();
  function refreshBelt(belt) {
    const group = belt.querySelector('.home-belt-group');
    belt.querySelectorAll('.home-belt-group[aria-hidden]').forEach(copy => copy.remove());
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach(link => link.setAttribute('tabindex', '-1'));
    belt.querySelector('.home-belt-track').appendChild(copy);
    if (initialized.has(belt)) return;
    initialized.add(belt);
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
  }
  document.querySelectorAll('.home-belt-window').forEach(refreshBelt);
  document.addEventListener('reviews:updated', () => {
    const belt = document.getElementById('one-day-review-belt');
    if (belt) refreshBelt(belt);
  });
  const homeBelt = document.getElementById('home-youtube-belt');
  if (!homeBelt) return;
  const grids = ['ytGrid2', 'ytGrid'].map(id => document.getElementById(id)).filter(Boolean);
  let lastSignature = '';
  function syncHomeVideos() {
    const seen = new Set();
    const videos = [];
    grids.forEach(grid => grid.querySelectorAll('.yt-card').forEach(card => {
      const href = card.getAttribute('href');
      if (!href || !/^https:\/\/(www\.)?youtube\.com\/watch\?/.test(href) || seen.has(href)) return;
      seen.add(href);
      const img = card.querySelector('.yt-thumb img');
      videos.push({ href, title: card.querySelector('.yt-card-title')?.textContent.trim() || '유튜브 영상',
        meta: card.querySelector('.yt-card-meta')?.textContent.trim() || '도와쌤', src: img?.getAttribute('src') || '' });
    }));
    if (!videos.length) return;
    const signature = JSON.stringify(videos);
    if (signature === lastSignature) return;
    lastSignature = signature;
    const group = homeBelt.querySelector('.home-belt-group');
    group.replaceChildren();
    videos.forEach(video => {
      const card = document.createElement('a');
      card.className = 'home-belt-card home-student-video';
      card.href = video.href; card.target = '_blank'; card.rel = 'noopener noreferrer';
      const thumb = document.createElement('div'); thumb.className = 'home-belt-thumb';
      if (/^https:\/\//.test(video.src)) {
        const img = document.createElement('img'); img.src = video.src.replace('/mqdefault.jpg','/hqdefault.jpg');
        img.alt = video.title + ' 영상 썸네일'; img.loading = 'lazy'; thumb.appendChild(img);
      }
      const play = document.createElement('span'); play.textContent = '▶ 영상 보기'; thumb.appendChild(play);
      const copy = document.createElement('div'); copy.className = 'home-belt-copy';
      const title = document.createElement('h3'); title.textContent = video.title;
      const meta = document.createElement('p'); meta.textContent = video.meta;
      const link = document.createElement('span'); link.textContent = '유튜브에서 보기 ↗';
      copy.append(title, meta, link); card.append(thumb, copy); group.appendChild(card);
    });
    refreshBelt(homeBelt);
  }
  syncHomeVideos();
  const feedObserver = new MutationObserver(syncHomeVideos);
  grids.forEach(grid => feedObserver.observe(grid, { childList:true, subtree:true, characterData:true }));
});
