// 한국 표준 증명사진 규격. 모든 px 는 300 DPI 기준.
export const DPI = 300

export const mmToPx = (mm, dpi = DPI) => Math.round((mm / 25.4) * dpi)

// 출처: 나무위키(사진/규격), Adobe, 우리동네사진관, 외교부 여권안내.
// 2019.2 부터 주민등록증이 여권과 동일 35×45 로 통합됨.
export const SIZES = [
  {
    key: 'passport',
    name: '여권 · 신분증',
    detail: '여권 · 주민등록증 · 운전면허 · 수능',
    w: 35,
    h: 45,
  },
  {
    key: 'resume',
    name: '일반 증명 · 이력서',
    detail: '반명함 · 입사지원 · 학생증',
    w: 30,
    h: 40,
  },
  {
    key: 'business',
    name: '명함판',
    detail: '공무원증 · 자격증 · 택시자격증',
    w: 50,
    h: 70,
  },
  {
    key: 'usvisa',
    name: '미국 비자 (정사각)',
    detail: 'US Visa · 50×50',
    w: 50,
    h: 50,
  },
  {
    key: 'custom',
    name: '사용자 정의',
    detail: 'mm 직접 입력',
    w: 35,
    h: 45,
    custom: true,
  },
]

// 규격 → 픽셀 크기 (사용자 정의 mm 반영)
export function sizePx(size, customW, customH) {
  const w = size.custom ? Number(customW) || size.w : size.w
  const h = size.custom ? Number(customH) || size.h : size.h
  return { wMm: w, hMm: h, wPx: mmToPx(w), hPx: mmToPx(h), aspect: w / h }
}
