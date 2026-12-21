import type { MetadataRoute } from "next"
import { getAnnouncements, getEvents } from "@/lib/notion"
import { getNewsDetailHref } from "@/lib/news"
import { getInsights } from "@/lib/insights"

const siteUrl = "https://www.soilabcoop.kr"

// Automated issues must reach crawlers without a stale metadata-route snapshot.
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/about", "/services", "/impact", "/stories", "/insights", "/news", "/contact", "/privacy"]
  const [events, announcements, insights] = await Promise.all([
    getEvents(),
    getAnnouncements(),
    getInsights(),
  ])

  const staticRoutes: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/news" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/privacy" ? 0.2 : 0.8,
  }))
  staticRoutes.push({ url: siteUrl + "/insights/living-lab-brief", lastModified: "2026-12-21" })

  const newsRoutes: MetadataRoute.Sitemap = [
    ...events.map((event) => ({
      url: `${siteUrl}${getNewsDetailHref(event.id)}`,
      lastModified: new Date(event.lastEditedTime),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...announcements.map((item) => ({
      url: `${siteUrl}${getNewsDetailHref(item.id)}`,
      lastModified: new Date(item.lastEditedTime),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]

  const entries = [...staticRoutes, ...newsRoutes, ...insights.map(issue => ({
    url: `${siteUrl}/insights/${issue.id}`,
    lastModified: new Date(issue.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))]
  return [...new Map(entries.map(entry => [entry.url, entry])).values()]
}
