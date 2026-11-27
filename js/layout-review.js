// Temporary layout labels: available only in an explicitly opened local preview.
document.addEventListener('DOMContentLoaded', () => {
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(location.hostname) || new URLSearchParams(location.search).get('layout') !== '1') return;
  const sections = [
    ['#home > .home-hero', '첫 화면'],
    ['#home-coach', '도와쌤 소개 · 가치증명'],
    ['#home-difference', '코칭 방식 비교'],
    [null, '소개 영상은 후기 벨트에 통합'],
    [null, '통합 후기 벨트에 포함'],
    ['#home-student-videos', '수강생 리얼 후기 · 영상 + 글'],
    ['#home-student-channels', '수강생 채널 소개 벨트'],
    ['#home-customer-concerns', '상담 전 고객 고민'],
    ['#home-coaching', '코칭 진행 방식'],
    ['#home-offers', '프로그램 · 무료 자료'],
    ['#home-youtube', '도와쌤 최신 유튜브 영상'],
    ['#home-faq', '자주 묻는 질문'],
    ['#home > .home-flow-final', '마지막 무료 강의 신청 안내'],
  ];
  document.body.classList.add('layout-review-mode');
  sections.forEach(([selector, title], index) => {
    if (!selector) return;
    const target = document.querySelector(selector);
    if (!target) return;
    const label = document.createElement('div');
    label.className = 'layout-order-label';
    label.textContent = `${index + 1} · ${title}`;
    target.classList.add('layout-numbered-section');
    target.prepend(label);
  });
});
