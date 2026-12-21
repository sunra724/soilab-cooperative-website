"use client"

import { useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Loader2, Phone, Mail } from "lucide-react"
import { trackInquiry } from "@/components/interaction-analytics"
import { inquiryFailure } from "@/lib/analytics-events"
import { Button } from "@/components/ui/button"
import { businessTopics, salesTopic } from "@/lib/inquiry-options.mjs"
import { inquiryPrivacy } from "@/lib/inquiry-privacy.mjs"

const fieldClass = "mt-2 w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"

export function ContactForm({ projectTitle }: { projectTitle?: string }) {
  const [topic, setTopic] = useState("")
  const sales = topic === salesTopic
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  const [reference, setReference] = useState("")
  const submissionId = useRef<string | null>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  function recordStart(event: FormEvent<HTMLFormElement>) {
    if ((event.target instanceof HTMLSelectElement && event.target.value === salesTopic) || started.current || !(event.target instanceof HTMLElement) || event.target.getAttribute("name") === "website") return
    started.current = true
    trackInquiry("start")
  }

  function recordInvalid(event: FormEvent<HTMLFormElement>) {
    // A single submit attempt can fire an invalid event for every required field.
    if (event.target === event.currentTarget.querySelector("input:invalid, select:invalid, textarea:invalid")) {
      trackInquiry("validation")
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || sales) return
    const form = event.currentTarget
    const values = new FormData(form)
    const project = values.has("includeProject") ? projectTitle : undefined
    submissionId.current ||= crypto.randomUUID()
    setPending(true)
    setError("")
    try {
      const response = await fetch("/api/contact", {
        signal: AbortSignal.timeout(20_000),
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"), email: values.get("email"), topic, project,
          message: values.get("message"), role: values.get("role"),
          schedule: values.get("schedule"), budget: values.get("budget"),
          consent: values.get("consent") === "on", consentVersion: inquiryPrivacy.version,
          website: values.get("website") || "", submissionId: submissionId.current,
        }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || result?.ok !== true) {
        trackInquiry(inquiryFailure(response.status))
        setError(typeof result?.error === "string" ? result.error : "접수 결과를 확인하지 못했습니다. 잠시 후 다시 시도하거나 전화·이메일로 문의해 주세요.")
        return
      }
      form.reset()
      setReference(typeof result.reference === "string" ? result.reference : "")
      setSent(true)
      trackInquiry("success")
    } catch (reason) {
      trackInquiry(reason instanceof DOMException && reason.name === "TimeoutError" ? "timeout" : "network")
      setError("연결이 원활하지 않습니다. 잠시 후 다시 시도하거나 전화·이메일로 문의해 주세요.")
    } finally {
      setPending(false)
      requestAnimationFrame(() => statusRef.current?.focus())
    }
  }

  return (
    <section id="inquiry" aria-labelledby="inquiry-title" className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-10">
      <p className="text-xs font-semibold tracking-[0.16em] text-primary">BUSINESS INQUIRY</p>
      <h2 id="inquiry-title" className="mt-3 font-serif text-2xl font-bold sm:text-3xl">사업·협업 문의</h2>
      <p className="mt-3 break-keep text-sm leading-6">소이랩에 맡기고 싶은 일이나 함께 해결할 문제를 알려주세요.</p>
      <p className="mt-2 break-keep rounded-lg bg-secondary/50 px-4 py-3 text-sm leading-6">자사 상품·서비스 판매, 광고, 마케팅 대행 등 영업 목적의 제안은 검토하지 않습니다.</p>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
        <Button asChild className="min-h-12 px-2">
          <a href="tel:053-941-9003"><Phone aria-hidden="true" />전화하기<span className="sr-only"> 053-941-9003</span></a>
        </Button>
        <Button asChild variant="outline" className="min-h-12 px-2 text-primary">
          <a href="mailto:soilabcoop@gmail.com"><Mail aria-hidden="true" />이메일<span className="sr-only"> 보내기 soilabcoop@gmail.com</span></a>
        </Button>
      </div>
      <p className="mt-4 break-keep text-sm leading-6 text-muted-foreground">아래 양식으로 문의하시면 이메일로 답변드립니다. 자료를 첨부하려면 이메일을 이용해 주세요.</p>
      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {sent && <div role="status" className="mt-8 rounded-xl bg-primary/5 p-6"><CheckCircle2 className="h-7 w-7 text-primary" aria-hidden="true" /><h3 className="mt-3 text-lg font-bold">문의가 접수되었습니다</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">담당자가 내용을 확인한 뒤 입력하신 이메일로 연락드리겠습니다.</p>{reference && <p className="mt-3 break-all text-xs leading-6 text-muted-foreground">접수번호: {reference}</p>}</div>}
        {error && <p role="alert" className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm leading-6 text-destructive">{error}</p>}
      </div>
      {!sent && <form onSubmit={submit} onChange={recordStart} onInvalid={recordInvalid} className="mt-6 space-y-6" aria-busy={pending}>
        <label className="block text-sm font-semibold">문의 유형 <span className="font-normal text-muted-foreground">(필수)</span>
          <select name="topic" required disabled={pending} className={fieldClass} value={topic}
            onChange={event => { setTopic(event.target.value); setError("") }}>
            <option value="" disabled>어떤 일을 함께할까요?</option>
            {businessTopics.map(item => <option key={item}>{item}</option>)}
            <option>{salesTopic}</option>
          </select>
        </label>
        {sales && <p role="status" className="rounded-lg border border-border p-4 text-sm leading-6">판매·홍보 제안은 이 양식으로 접수할 수 없습니다. 사업을 의뢰하실 경우 해당 문의 유형을 선택해 주세요.</p>}
        <fieldset disabled={pending || sales} className={sales ? "hidden" : "grid min-w-0 gap-6 sm:grid-cols-2"}>
          <legend className="sr-only">문의자 정보</legend>
          {projectTitle && (
            <label className="flex items-start gap-3 rounded-lg bg-primary/5 p-4 text-sm text-primary sm:col-span-2">
              <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" name="includeProject" defaultChecked />
              <span>문의에 이 사례 포함하기<strong className="mt-1 block break-keep">{projectTitle}</strong></span>
            </label>
          )}
          <label className="text-sm font-semibold">기관·담당자명 <span className="font-normal text-muted-foreground">(필수)</span><input name="name" autoComplete="organization" required maxLength={100} className={fieldClass} placeholder="기관명 또는 담당자명" /></label>
          <label className="text-sm font-semibold">회신받을 이메일 <span className="font-normal text-muted-foreground">(필수)</span><input name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} className={fieldClass} placeholder="이메일 주소" /></label>
          <label className="text-sm font-semibold sm:col-span-2">추진할 사업 또는 해결하려는 문제 (필수)
            <textarea name="message" required minLength={10} maxLength={4000} rows={4} className={fieldClass} placeholder="예) 대구에서 청년의 지역 정착을 돕는 프로그램을 준비 중입니다. (10자 이상)" />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">소이랩에 요청하는 역할 (필수)
            <input name="role" required minLength={2} maxLength={200} pattern=".*\S.*" className={fieldClass} placeholder="예) 참여자 인터뷰와 워크숍 기획·진행" />
          </label>
          <label className="text-sm font-semibold">예상 추진 시기 (필수)
            <input name="schedule" required maxLength={100} pattern=".*\S.*" className={fieldClass} placeholder="예) 내년 상반기 또는 미정" />
          </label>
          <label className="text-sm font-semibold">예상 사업 예산 <span className="font-normal text-muted-foreground">(선택)</span>
            <input name="budget" maxLength={100} className={fieldClass} placeholder="예) 2천만 원 내외" />
          </label>
          <div className="hidden" aria-hidden="true"><label>웹사이트<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <div className="rounded-lg bg-secondary/40 p-4 text-sm leading-7 text-muted-foreground sm:col-span-2">
            <p>문의 내용은 담당자에게 이메일로 전달됩니다. 주민등록번호·건강정보 등 민감한 개인정보는 적지 말아주세요.</p>
            <dl className="mt-3 space-y-2">
              {[["이용 목적", inquiryPrivacy.purpose], ["수집 항목", inquiryPrivacy.items], ["보유·이용 기간", inquiryPrivacy.retention]].map(([label, value]) => <div key={label}><dt className="font-semibold text-foreground">{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <p className="mt-2">동의를 거부할 수 있으며, 동의하지 않으면 온라인 문의를 접수할 수 없습니다. 일반 사업 안내는 대표 전화로 문의할 수 있습니다.</p>
            <p className="mt-2">문의메일의 정보 확인·정정·삭제 요청: {inquiryPrivacy.department} · <a href="mailto:soilabcoop@gmail.com" className="font-medium text-primary underline underline-offset-4">soilabcoop@gmail.com</a></p>
            <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center font-semibold text-primary underline underline-offset-4">문의메일 개인정보 안내 자세히 보기<span className="sr-only"> (새 창)</span></Link>
            <label className="mt-3 flex items-start gap-3 font-medium text-foreground"><input name="consent" type="checkbox" required className="mt-1.5 h-4 w-4 shrink-0 accent-primary" /><span>문의메일 처리에 필요한 정보의 수집·이용에 동의합니다. (필수)</span></label>
          </div>
        </fieldset>
        {!sales && <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs leading-6 text-muted-foreground">바로 상담이 필요하시면 <a href="tel:053-941-9003" className="font-semibold text-primary underline underline-offset-4">053-941-9003</a>으로 연락해 주세요.</p><Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">{pending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />접수 중</> : <>문의 보내기<ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></>}</Button></div>}
        <noscript><p>온라인 문의에는 자바스크립트가 필요합니다. 전화 또는 soilabcoop@gmail.com으로 문의해 주세요.</p></noscript>
      </form>}
    </section>
  )
}
