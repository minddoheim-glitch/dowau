document.addEventListener('DOMContentLoaded', () => {
  const prices = document.querySelectorAll('[data-product-price="canvas"]');
  const enrollLinks = document.querySelectorAll('[data-enroll-link]');
  async function refresh() {
    try {
      const response = await fetch('https://class.outlierlabs.kr/api/classroom/offers', { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('상품 조회 실패');
      const data = await response.json();
      const offer = data.offers?.find(item => item.id === 'canvas');
      if (!offer || !Number.isSafeInteger(offer.amount) || offer.amount <= 0 || typeof offer.open !== 'boolean') throw new Error('상품 형식 오류');
      prices.forEach(el => el.textContent = new Intl.NumberFormat('ko-KR').format(offer.amount) + '원');
      document.querySelectorAll('[data-product-note="canvas"]').forEach(el => el.textContent = offer.open ? '12주 · 무제한 컨설팅 · VOD 평생' : '현재 모집 마감');
      enrollLinks.forEach(link => {
        if (offer.open) { link.href = '/enroll'; link.removeAttribute('aria-disabled'); }
        else { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); }
        link.textContent = offer.open ? '로그인하고 수강 신청' : '현재 모집 마감';
      });
      document.querySelectorAll('[data-product-status]').forEach(el => el.textContent = offer.open ? '결제선생 연결 전 · 주문 정보 확인까지 가능합니다.' : '현재 수강 신청이 마감됐습니다.');
    } catch (_) {
      prices.forEach(el => el.textContent = '가격 확인 필요');
      document.querySelectorAll('[data-product-status]').forEach(el => el.textContent = '가격을 불러오지 못했습니다. 주문 확인에서 최신 가격을 다시 확인해주세요.');
    }
  }
  void refresh();
  window.addEventListener('pageshow', event => { if (event.persisted) void refresh(); });
});
