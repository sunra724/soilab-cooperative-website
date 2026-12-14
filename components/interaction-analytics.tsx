"use client"

import { useEffect, useSyncExternalStore } from "react"
import { GoogleAnalytics, sendGAEvent } from "@next/third-parties/google"
import { inquiryEvent, isPublicSite, linkInteraction } from "@/lib/analytics-events"

const gaId = process.env.NEXT_PUBLIC_GA_ID
const subscribe = () => () => {}
const active = () => Boolean(gaId) && isPublicSite(window.location.origin, process.env.NODE_ENV)

export function trackInquiry(action: Parameters<typeof inquiryEvent>[0]) {
  if (!active()) return
  const { name, params } = inquiryEvent(action)
  // A blocked or unavailable analytics script must never interrupt a submission.
  try { sendGAEvent("event", name, params) } catch { /* Analytics is optional. */ }
}

export function InteractionAnalytics() {
  const enabled = useSyncExternalStore(subscribe, active, () => false)
  useEffect(() => {
    if (!enabled) return
    function track(event: MouseEvent) {
      const anchor = event.target instanceof Element ? event.target.closest("a") : null
      if (!anchor) return
      const placement = anchor.closest("footer") ? "footer" : anchor.closest("header") ? "header" : anchor.closest("main") ? "main" : "other"
      const interaction = linkInteraction(anchor.getAttribute("href") || "", location.origin, placement)
      if (interaction) sendGAEvent("event", interaction.name, interaction.params)
    }
    document.addEventListener("click", track, true)
    return () => document.removeEventListener("click", track, true)
  }, [enabled])
  return enabled && gaId ? <GoogleAnalytics gaId={gaId} /> : null
}
