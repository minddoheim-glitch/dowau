// Authentication entry is a fixed classroom route; no local mock login/session.
window.FREE_CLASS_AUTH = window.FREE_CLASS_AUTH || { entryUrl: 'https://class.outlierlabs.kr/login?next=%2Fclassroom-welcome' };
document.addEventListener('DOMContentLoaded', () => {
  const dialog = document.getElementById('free-class-login-dialog');
  document.querySelectorAll('[data-free-enroll]').forEach(button => button.addEventListener('click', () => {
    document.getElementById('free-login-status').textContent = '';
    dialog.showModal();
  }));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  const tabs = [...document.querySelectorAll('[data-free-tab]')];
  function selectTab(button, focus = false) {
    tabs.forEach(tab => {
      const selected = tab === button;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById('free-panel-' + tab.dataset.freeTab).hidden = !selected;
    });
    if (focus) button.focus();
  }
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => selectTab(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
    });
  });
  document.querySelectorAll('[data-free-provider]').forEach(button => button.addEventListener('click', () => {
    const entry = window.FREE_CLASS_AUTH.entryUrl;
    if (!entry) {
      document.getElementById('free-login-status').textContent = '로그인 연결을 준비 중입니다. 아직 신청이 접수되지 않았습니다.';
      return;
    }
    const target = new URL(entry, window.location.origin);
    if (target.origin !== 'https://class.outlierlabs.kr' && target.hostname !== '127.0.0.1' && target.hostname !== 'class.localhost') return;
    // The classroom login page handles provider selection and the existing account.
    target.searchParams.delete('provider');
    window.location.assign(target.href);
  }));
});
