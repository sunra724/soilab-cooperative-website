import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import './fonts.css'
import { siteGraph } from '@/lib/site'
import { InteractionAnalytics } from '@/components/interaction-analytics'

const siteUrl = 'https://www.soilabcoop.kr'
const homeTitle = '협동조합 소이랩 | 대구 리빙랩 운영·청년지원사업 기획'
const homeDescription = '대구의 사회적기업 협동조합 소이랩은 시민과 함께 리빙랩을 운영하고 청년의 일상 회복과 자립을 돕는 사업을 기획합니다. 수행 사례와 기관소개서를 보고 사업 협업을 문의하세요.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    other: {
      'naver-site-verification': 'eb92e86c4286c316303ae2e46da559ff3c6a419f',
    },
  },
  title: {
    default: homeTitle,
    template: '%s | 협동조합 소이랩',
  },
  description: homeDescription,
  applicationName: '협동조합 소이랩',
  keywords: ['협동조합 소이랩', '리빙랩 운영', '청년정책', '청년지원사업', '고립은둔청년', '거버넌스', 'AI 활용', '사회혁신', 'AI 사회혁신', 'SOILAB 2030', '필란트로피', 'ESG 컨설팅', '인지건강디자인', '대구'],
  alternates: {
    types: { 'application/rss+xml': '/feed.xml' },
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: siteUrl,
    siteName: '협동조합 소이랩',
    title: homeTitle,
    description: homeDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: homeTitle,
    description: homeDescription,
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png?v=20261104',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png?v=20261104',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg?v=20261104',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png?v=20261104',
  },
}

export const viewport: Viewport = {
  themeColor: '#1b4332',
}

export default function RootLayout({
  children,
  structuredData,
}: Readonly<{
  children: React.ReactNode
  structuredData: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <head>{structuredData}</head>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph).replace(/</g, '\\u003c') }} />
        {children}
        <InteractionAnalytics />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
