document.addEventListener('DOMContentLoaded', () => {
  const home = document.getElementById('home');
  const player = document.getElementById('home-community-player');
  const play = document.getElementById('home-community-play');
  const stop = document.getElementById('home-community-stop');
  if (!home || !player || !play || !stop) return;
  let iframe;
  function closeVideo(restoreFocus = false) {
    if (iframe) iframe.remove();
    iframe = null;
    play.hidden = false;
    stop.hidden = true;
    if (restoreFocus) play.focus();
  }
  play.addEventListener('click', () => {
    if (iframe) return;
    iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/4rMU0htA4BY?autoplay=1&rel=0';
    iframe.title = '유튜브 비즈니스 캔버스 커뮤니티 소개 영상';
    iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    player.appendChild(iframe);
    play.hidden = true;
    stop.hidden = false;
    iframe.focus();
  });
  stop.addEventListener('click', () => closeVideo(true));
  // SPA navigation hides the home page without unloading it. Stop sound on exit.
  new MutationObserver(() => {
    if (home.style.display === 'none') closeVideo();
  }).observe(home, { attributes: true, attributeFilter: ['style'] });
});
