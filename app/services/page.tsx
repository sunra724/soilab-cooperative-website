import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ServicesHero } from "@/components/sections/services/services-hero"
import { ServicesOverview } from "@/components/sections/services/services-overview"
import { ServiceDetailCards } from "@/components/sections/services/service-detail-cards"
import { ServiceCapabilities } from "@/components/sections/services/service-capabilities"
import { ServiceCases } from "@/components/sections/services/service-cases"
import { SpecialistServices } from "@/components/sections/services/specialist-services"
import { ServicesCTA } from "@/components/sections/services/services-cta"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata("/services", "리빙랩 운영과 청년정책·청년지원사업", "대구 고립·은둔청년 지원과 남구 청년지원사업, 시민 참여 리빙랩과 스마트시티 실증 사례를 살펴보고 기관에 필요한 사업을 문의하세요.")

export default function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ServicesHero />
        <ServicesOverview />
        <ServiceDetailCards />
        <ServiceCapabilities />
        <ServiceCases />
        <SpecialistServices />
        <ServicesCTA />
      </main>
      <Footer />
    </div>
  )
}
