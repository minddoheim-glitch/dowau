/* Public content is rendered as text/attributes only. Editing requires the classroom admin RPC. */
document.addEventListener('DOMContentLoaded', () => {
  let pending = false;
  let fingerprint = '';
  function safeImage(value) {
    if (typeof value !== 'string' || value.length > 260000) return false;
    if (/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(value)) return true;
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
  }
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function apply(catalog) {
    const ids = ['challenge', 'free', 'canvas', 'one-day'];
    if (!catalog || catalog.version !== 1 || !Array.isArray(catalog.lessons) || catalog.lessons.length > 60) throw new Error('Invalid catalog');
    ids.forEach(id => { const offer = catalog.offers?.[id]; if (!offer || typeof offer.title !== 'string' || typeof offer.introduction !== 'string' || !safeImage(offer.cover)) throw new Error('Invalid offer'); });
    if (catalog.lessons.some(l => typeof l.title !== 'string' || typeof l.chapter !== 'string' || !/^[\w-]{11}$/.test(l.videoId))) throw new Error('Invalid lesson');
    const value = JSON.stringify(catalog);
    if (fingerprint === value) return;
    ids.forEach(id => {
      const offer = catalog.offers[id];
      const card = document.querySelector(`#catalog [data-course="${id}"]`);
      if (!card) return;
      card.querySelector('.course-title').textContent = offer.title;
      const cover = card.querySelector('img'); cover.src = offer.cover; cover.alt = offer.title;
      card.querySelector('.course-thumbnail a').setAttribute('aria-label', `${offer.title} 자세히 보기`);
      card.querySelector('.course-save').setAttribute('aria-label', `${offer.title} 찜하기`);
    });
    const free = catalog.offers.free;
    document.querySelector('#free-class h1').textContent = free.title;
    const freeCover = node('img'); freeCover.src = free.cover; freeCover.alt = free.title;
    freeCover.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain';
    const coverContainer = document.querySelector('.free-class-cover');
    coverContainer.replaceChildren(freeCover); coverContainer.classList.add('edited-cover');
    const intro = document.querySelector('#free-panel-intro');
    const introText = node('p', free.introduction); introText.style.whiteSpace = 'pre-line';
    intro.replaceChildren(node('h2', free.title), introText, node('div', '로그인 후 카카오 채널 안내를 거쳐 무료 강의실에 입장할 수 있습니다. 정규 유료 과정의 수강권과는 별도입니다.', 'free-class-notice'));
    const content = document.querySelector('#free-panel-content');
    content.replaceChildren(node('h2', '콘텐츠'));
    let chapter = '';
    catalog.lessons.forEach((lesson, index) => {
      if (chapter !== lesson.chapter) { content.append(node('h3', lesson.chapter)); chapter = lesson.chapter; }
      const row = node('div', undefined, 'free-class-lesson');
      const icon = node('span', '▷'); icon.setAttribute('aria-hidden', 'true');
      const copy = node('div'); copy.append(node('strong', `${index + 1}. ${lesson.title}`), node('p', '도와쌤 · 온라인 강의'));
      row.append(icon, copy); content.append(row);
    });
    if (!catalog.lessons.length) content.append(node('p', '강의 영상을 준비하고 있습니다.'));
    const count = `동영상 ${catalog.lessons.length}개`;
    document.querySelectorAll('#free-class dd').forEach(dd => { if (/^동영상 \d+개$/.test(dd.textContent.trim())) dd.textContent = count; });
    document.querySelector('#catalog [data-course="free"] .course-product-note').textContent = `무료 · 현재 영상 ${catalog.lessons.length}개`;
    [['challenge', '#challenge-class'], ['one-day', '#one-day-class']].forEach(([id, selector]) => {
      document.querySelector(`${selector} h1`).textContent = catalog.offers[id].title;
      const image = document.querySelector(`${selector} .class-offer-cover`); image.src = catalog.offers[id].cover; image.alt = catalog.offers[id].title;
      const lead = document.querySelector(`${selector} .class-offer-lead`); lead.textContent = catalog.offers[id].introduction; lead.style.whiteSpace = 'pre-line';
    });
    document.querySelector('#program .canvas-purchase-summary h2').textContent = catalog.offers.canvas.title;
    const summary = document.querySelector('#program .canvas-purchase-summary > div > p'); summary.textContent = catalog.offers.canvas.introduction; summary.style.whiteSpace = 'pre-line';
    fingerprint = value;
  }
  async function refresh() {
    if (pending || document.hidden) return;
    pending = true;
    try {
      const response = await fetch('https://class.outlierlabs.kr/api/classroom/catalog', { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('Catalog unavailable');
      apply((await response.json()).catalog);
    } catch { /* Preserve the last known published view during a temporary connection error. */ }
    finally { pending = false; }
  }
  void refresh();
  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.setInterval(refresh, 15000);
});
