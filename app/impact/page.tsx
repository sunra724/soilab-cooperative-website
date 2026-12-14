import { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImpactHero } from "@/components/sections/impact/impact-hero"
import { ImpactStats } from "@/components/sections/impact/impact-stats"
import { ProjectList } from "@/components/sections/impact/project-list"
import { PartnerLogos } from "@/components/sections/impact/partner-logos"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata("/impact", "리빙랩·청년지원사업 수행 사례와 성과", "협동조합 소이랩의 리빙랩, 청년지원, ESG, 인지건강 프로젝트를 분야별로 살펴보세요. 발주처와 수행 내용, 근거 자료를 확인하고 사업별로 문의할 수 있습니다.")

export default function ImpactPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <ImpactHero />
        <ImpactStats />
        <ProjectList />
        <PartnerLogos />
      </main>
      <Footer />
    </div>
  )
}
