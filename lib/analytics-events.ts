// The public GA ID can also be present in a preview build.
export function isPublicSite(origin: string, environment: string) {
  return environment === "production" && origin === "https://www.soilabcoop.kr"
}

export function inquiryFailure(status: number) {
  if (status === 429) return "rate_limit"
  if (status === 503) return "unavailable"
  if (status === 502) return "delivery"
  if (status >= 400 && status < 500) return "rejected"
  return "unexpected_response"
}

export type InquiryError = ReturnType<typeof inquiryFailure> | "validation" | "network" | "timeout"

export function inquiryEvent(action: "start" | "success" | InquiryError) {
  const params = { form_name: "business_inquiry" }
  if (action === "success") return { name: "generate_lead", params }
  if (action === "start") return { name: "inquiry_start", params }
  return { name: "inquiry_error", params: { ...params, error_type: action } }
}

export function linkInteraction(href: string, base: string, placement: string) {
  const context = { placement: ["header", "main", "footer"].includes(placement) ? placement : "other" }
  if (href.startsWith("tel:")) return { name: "contact_click", params: { ...context, contact_method: "phone" } }
  if (href.startsWith("mailto:")) return { name: "contact_click", params: { ...context, contact_method: "email" } }
  let url: URL
  try { url = new URL(href, base) } catch { return null }
  if (url.origin === "https://radar.soilabcoop.kr" && url.pathname === "/") {
    return { name: "policy_radar_click", params: context }
  }
  if (url.origin === new URL(base).origin && url.pathname === "/contact") return { name: "contact_open", params: context }
  if (url.origin === new URL(base).origin && url.pathname === "/downloads/soilab-profile.pdf") return { name: "profile_download", params: { ...context, file_name: "soilab-profile.pdf", file_extension: "pdf" } }
  if (url.protocol === "https:" && url.hostname === "lab.soilabcoop.kr" && /^\/cases\/[a-z0-9-]+$/.test(url.pathname)) {
    return { name: "select_content", params: { ...context, content_type: "case_study", item_id: url.pathname.split("/").pop()! } }
  }
  const storyHosts: Record<string, string> = { 'www.soilab-youth.kr': 'youth', 'care.soilabcoop.kr': 'care', 'lab.soilabcoop.kr': 'lab' }
  const source = storyHosts[url.hostname]
  if (url.protocol === 'https:' && source && /^\/(series|research\/notes|press|stream)(\/|$)/.test(url.pathname) && /^\/[a-z0-9/-]+$/.test(url.pathname)) {
    return { name: 'select_content', params: { ...context, content_type: 'research_story', source, item_id: url.pathname } }
  }
  if (url.origin === "https://lab.soilabcoop.kr" && url.searchParams.get("utm_campaign") === "lab_referral") {
    return { name: "lab_referral_click", params: context }
  }
  return null
}
