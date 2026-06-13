import { ArrowLeft, Camera, Crop, Eraser, Printer, Wallet, ShieldCheck, Zap, CheckCircle2, HelpCircle } from 'lucide-react'

// 증명사진 메이커 — 소개 + 사용법 페이지. App 헤더의 '사용법' 버튼으로 토글(라우터 없음).
export default function Guide({ onBack }) {
  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <header className="border-b border-slate-800/80 px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="text-brand-400" size={22} />
            <span className="font-bold text-slate-100">증명사진 메이커 · 사용법</span>
          </div>
          <button onClick={onBack}
            className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700">
            <ArrowLeft size={14} /> 만들기로
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        {/* 광고 — 매력 포인트 */}
        <section className="mt-6 rounded-2xl border border-brand-500/30 bg-brand-500/5 p-6 text-center">
          <h1 className="text-2xl font-bold text-slate-100">사진관 안 가도, 30초면 끝.</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            여권·민증·비자·이력서 사진을 <b className="text-brand-400">집에서 무료로</b> 만듭니다.
            규격에 딱 맞게 자르고, 배경을 깨끗하게 지우고, <b className="text-brand-400">인화용 4×6 한 장에 여러 장</b>으로 배열까지.
            편의점·집 프린터로 바로 뽑으면 사진관 비용이 0원이 됩니다.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <Badge icon={Wallet} title="비용 0원">사진관 1만~3만원 절약</Badge>
            <Badge icon={ShieldCheck} title="사진 안 나감">브라우저 안에서만 처리</Badge>
            <Badge icon={Zap} title="30초 완성">업로드→자르기→배경→인쇄</Badge>
          </div>
        </section>

        {/* 이런 분께 */}
        <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <h2 className="mb-2 font-bold text-slate-100">이런 분께 딱이에요</h2>
          <ul className="space-y-1.5 text-sm text-slate-300">
            <li>• 여권·비자 갱신, 자격증·이력서 사진이 갑자기 필요한 분</li>
            <li>• 규격(35×45mm 등)이 헷갈려 사진관에 맡겼던 분</li>
            <li>• 배경이 지저분한 셀카를 깔끔한 흰 배경으로 바꾸고 싶은 분</li>
            <li>• 한 장 값으로 여러 장을 인화하고 싶은 분(4×6 배열)</li>
          </ul>
        </section>

        {/* 사용법 — 4단계 */}
        <section className="mt-5">
          <h2 className="mb-3 text-lg font-bold text-slate-100">사용법 — 4단계</h2>
          <Step n="1" icon={Camera} title="사진 올리기">
            정면을 보고 찍은 사진을 올립니다. 휴대폰 셀카·일반 사진도 괜찮아요. 밝고 그림자 적은 사진일수록 결과가 좋습니다.
          </Step>
          <Step n="2" icon={Crop} title="규격 고르기">
            여권(35×45)·민증·비자·이력서 등 <b className="text-slate-200">미리 정해진 규격</b>을 고르거나,
            <b className="text-slate-200"> mm로 직접 입력</b>(커스텀)합니다. 규격에 맞춰 자동으로 비율이 잡힙니다.
          </Step>
          <Step n="3" icon={Crop} title="얼굴 맞춰 자르기">
            사진을 움직이고 확대/축소해 <b className="text-slate-200">얼굴이 규격 안에 잘 들어오게</b> 맞춥니다.
            기울어졌으면 회전으로 바로잡습니다.
          </Step>
          <Step n="4" icon={Eraser} title="배경 정리 → 인쇄용 배열">
            배경 브러시로 지저분한 배경을 <b className="text-slate-200">깨끗하게(흰 배경 등) 정리</b>합니다(되돌리기·다시하기 지원).
            마지막에 <b className="text-slate-200">4×6 / A4 한 장에 여러 장</b>으로 배열해 PNG로 저장 → 편의점·집 프린터로 인화하세요.
          </Step>
        </section>

        {/* 팁 */}
        <section className="mt-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-100"><CheckCircle2 size={18} className="text-emerald-400" /> 더 잘 나오는 팁</h2>
          <ul className="space-y-1.5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-sm text-slate-300">
            <li>• <b className="text-slate-200">밝은 곳·단색 벽</b> 앞에서 찍으면 배경 정리가 훨씬 쉬워요.</li>
            <li>• 정면을 보고 <b className="text-slate-200">어깨가 수평</b>이 되게. 기울면 회전으로 보정하세요.</li>
            <li>• 안경 반사·머리카락이 눈을 가리지 않게 하면 규격 심사에 안전합니다.</li>
            <li>• 인화는 <b className="text-slate-200">4×6(10×15cm)</b>로 뽑으면 한 장에 여러 컷이 들어가 경제적입니다.</li>
          </ul>
        </section>

        {/* FAQ */}
        <section className="mt-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-100"><HelpCircle size={18} className="text-brand-400" /> 자주 묻는 질문</h2>
          <Faq q="제 사진이 서버로 올라가나요?">
            아니요. <b className="text-slate-200">모든 처리가 브라우저(내 기기) 안에서만</b> 이뤄지고 사진이 밖으로 전송되지 않습니다.
          </Faq>
          <Faq q="여권/비자 규격에 맞나요?">
            대표 규격이 들어 있고, 안 맞으면 mm로 직접 입력할 수 있습니다. 최종 제출 전 해당 기관의 최신 규격(배경색·얼굴 비율)을 한 번 확인하세요.
          </Faq>
          <Faq q="배경을 꼭 흰색으로 해야 하나요?">
            용도에 따라 다릅니다. 여권·비자는 보통 흰/밝은 배경을 요구합니다. 배경 브러시로 원하는 색으로 정리하세요.
          </Faq>
          <Faq q="인쇄는 어떻게 하나요?">
            저장한 PNG(4×6 또는 A4 배열)를 편의점 사진 인화기나 집 프린터로 출력하면 됩니다.
          </Faq>
        </section>

        <div className="mt-6 flex justify-center">
          <button onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-500">
            <Camera size={18} /> 지금 만들어보기
          </button>
        </div>
      </main>
    </div>
  )
}

function Badge({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
      <div className="flex items-center justify-center gap-1.5 text-brand-400"><Icon size={16} /><span className="text-sm font-semibold">{title}</span></div>
      <div className="mt-1 text-[11px] text-slate-400">{children}</div>
    </div>
  )
}

function Step({ n, icon: Icon, title, children }) {
  return (
    <div className="mb-3 flex gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{n}</div>
      <div className="min-w-0">
        <div className="mb-1 flex items-center gap-2 font-semibold text-slate-100"><Icon size={16} className="text-brand-400" /> {title}</div>
        <p className="text-sm leading-relaxed text-slate-400">{children}</p>
      </div>
    </div>
  )
}

function Faq({ q, children }) {
  return (
    <div className="mb-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
      <div className="mb-1 font-semibold text-slate-100">Q. {q}</div>
      <p className="text-sm leading-relaxed text-slate-400">{children}</p>
    </div>
  )
}
