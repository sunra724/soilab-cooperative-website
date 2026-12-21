import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { pageMetadata } from "@/lib/site"

const title = "리빙랩 제안요청서, 워크숍 횟수보다 먼저 정할 세 가지"
export const metadata = pageMetadata("/insights/living-lab-brief", title, "공공기관과 대학이 주민 참여 사업을 발주할 때 정해야 할 의사결정 범위, 참여자 모집, 현장 검증 기준을 마을버스 사례와 과업 문장으로 살펴봅니다.")

const decisions = [
  ["누가 무엇을 결정할 수 있나", "시설 소유자와 운영자가 다르면 현장에서 좋은 제안이 나와도 실행이 늦어집니다. 발주 전에 담당 부서와 운영기관이 이번 사업에서 바꿀 수 있는 범위를 한 장에 적어 보세요. 노선은 그대로 두더라도 정류장 안내문과 환승 안내는 시험해 볼 수 있습니다.", "발주기관은 착수 회의에서 변경 가능한 항목과 승인 책임자를 정한다. 범위 밖 제안은 이관할 부서와 회신 시점을 기록한다."],
  ["늘 오던 주민 외에 누구의 경험이 빠졌나", "낮 시간에 회의실로 올 수 있는 사람에게만 물으면 야간에 귀가하는 이용자의 경험은 빠지기 쉽습니다. 안내판을 읽고도 반대편에서 버스를 기다린 사람, 이용을 포기한 사람을 만날 방법도 필요합니다.", "수행기관은 이용 시간대와 이용 경험에 따라 참여자를 모집한다. 만나지 못한 집단과 그로 인해 판단하기 어려운 점을 함께 보고한다."],
  ["결과물을 어디에서 다시 시험할까", "새 안내판을 보고 만족하는지 묻기 전에 처음 온 사람이 목적지로 가는 승차 위치를 찾을 수 있는지 살핍니다. 평가 기준을 정해 두면 시안이 예쁜지에 관한 논쟁을 줄일 수 있습니다.", "기존 안내와 개선 시안을 같은 과제로 검토한다. 도움 없이 완료한 경우, 멈춘 위치와 이유, 수정 후 재확인 결과를 구분해 제출한다."],
]

export default function LivingLabBrief() {
  return <><Header /><main>
    <article className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
      <Link className="text-sm font-semibold text-primary underline underline-offset-4" href="/insights">← 소이랩 인사이트</Link>
      <header className="mt-9 border-b border-border pb-8">
        <p className="text-sm font-semibold text-primary">사업 기획 칼럼　·　<time dateTime="2026-12-21">2026. 12. 21.</time></p>
        <h1 className="mt-4 break-keep font-serif text-3xl font-bold leading-snug sm:text-4xl">{title}</h1>
        <p className="mt-6 text-lg leading-8">“주민 워크숍 4회, 결과보고서 1부.” 이 한 줄을 받아 든 수행기관은 회의실부터 예약할 수 있습니다. 그런데 주민이 버스 노선을 바꿔 달라고 하면 누가 언제 답할까요?</p>
      </header>
      <p className="mt-8 leading-8">행정안전부의 <a className="text-primary underline" href="https://www.mois.go.kr/frt/sub/a06/b16/govServiceDesign/screen.do">국민디자인단 운영 안내</a>는 공공서비스 이용자와 설계 전문가, 담당 공무원이 정책을 만드는 과정에 함께 참여하도록 역할을 나눕니다. 이 원칙을 제안요청서에 옮겨 봅시다. 아래는 가상의 마을버스 안내 개선 사업에 적용한 소이랩의 예시입니다.</p>
      {decisions.map(([question, body, example], i) => <section key={question} className="mt-10">
        <h2 className="break-keep font-serif text-2xl font-bold leading-snug">{i+1}. {question}</h2>
        <p className="mt-4 leading-8">{body}</p>
        <div className="mt-5 rounded-xl bg-[#edf2ed] p-5"><h3 className="text-sm font-semibold text-primary">과업 문장 예시</h3><p className="mt-2 leading-7">{example}</p></div>
      </section>)}
      <section className="mt-10 border-t border-border pt-8"><h2 className="font-serif text-2xl font-bold">마지막 회의에서 남길 한 장</h2>
        <p className="mt-4 leading-8">처음 주민을 만날 때부터 “제안이 어떻게 됐는지 이 날짜에 알려드리겠습니다”라고 말할 수 있어야 합니다. 제안별로 채택·보류·이관을 구분하고 근거, 담당자, 다음 확인일을 적은 표를 최종 산출물에 포함해 보세요. 회의 횟수와 예산을 정하는 일은 그다음입니다.</p>
        <a className="mt-5 block font-semibold text-primary underline underline-offset-4" href="https://lab.soilabcoop.kr/stream/resident-test?utm_source=www.soilabcoop.kr&utm_medium=referral&utm_campaign=lab_practice&utm_content=brief_column">이어 읽기 · 주민과 현장 실험을 진행하는 법 →</a>
        <Link className="mt-6 inline-block rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground" href="/contact">리빙랩 기획·운영 문의</Link>
      </section>
    </article>
  </main><Footer /></>
}
