// 웹(CSS)과 영상(Canvas)이 동일한 등장 애니메이션 타이밍을 쓰도록 공통 상수로 관리한다.
// 차분한 느낌을 위해 기존보다 느리게 설정했다.

export const HEADER_DURATION = 1.0; // 헤더 등장(초)
export const CARD_DELAY_BASE = 0.45; // 첫 카드 시작 지연(초)
export const CARD_STAGGER = 0.3; // 카드 간 간격(초)
export const CARD_DURATION = 1.15; // 카드 1장 등장 시간(초)
export const CARD_HOLD = 1.4; // 마지막 카드 등장 후 여운(초)

export const CARD_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
export const CARD_TRANSLATE = 48; // 떠오르는 거리(px, 808 기준)
export const CARD_SCALE_FROM = 0.96;

export function cardDelay(index: number): number {
  return CARD_DELAY_BASE + CARD_STAGGER * index;
}

export function totalDuration(cardCount: number): number {
  const last = cardDelay(Math.max(0, cardCount - 1));
  return last + CARD_DURATION + CARD_HOLD;
}

export function easeOutQuint(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(1 - x, 5);
}
