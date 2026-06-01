# 증명사진 메이커 (photo) · Nexis Lab

사진 한 장을 한국 표준 증명사진 규격으로 잘라, 배경을 단색으로 바꾸고,
4×6인치 / A4 한 장에 여러 장 배열해 PNG·PDF로 저장·인쇄하는 웹앱.

## 스택
- Vite + React 18 + JavaScript
- Tailwind CSS 3.4
- lucide-react (아이콘)
- react-easy-crop (크롭/줌/팬)
- @imgly/background-removal (브라우저 WASM 배경 제거 — 무료, API 키 없음)
- jspdf (PDF 출력)

## 아키텍처 원칙
- **100% 클라이언트 전용.** 서버·API 키 없음. 사진은 절대 외부로 전송하지 않음 (개인정보 보호 + 무료).
- 모든 픽셀 계산은 **300 DPI** 기준. mm → px = mm / 25.4 * 300.
- 이미지 합성은 HTML Canvas. 다운로드는 blob, PDF는 jspdf.

## 규격 (src/lib/sizes.js)
- 여권/주민등록증/운전면허/수능: 35×45mm (413×531px)
- 일반 증명/이력서/반명함: 30×40mm (354×472px)
- 명함판(공무원증·자격증): 50×70mm (591×827px)
- 미국 비자(정사각): 50×50mm (591×591px)
- 사용자 정의: mm 직접 입력

## 용지 (src/lib/sheets.js)
- 4×6인치: 101.6×152.4mm (1200×1800px)
- A4: 210×297mm (2480×3508px)

## 마일스톤
- [ ] M0: 셋업 + UI 골격
- [ ] M1: 업로드 + 규격 선택 + 크롭(얼굴 가이드)
- [ ] M2: 배경 단색 변경
- [ ] M3: 시트 배열 + PNG/PDF 출력
- [ ] M4: 배포 (photo.nexis-lab.com)

## 배포
Vercel. 도메인 photo.nexis-lab.com.
git user.email 은 yojosuknam@gmail.com 로 커밋 (Vercel 배포 차단 방지).
