import { useMe } from "@/api/me"
import { homeFor } from "@/lib/onboarding"
import { ROUTES } from "@/lib/routes"

export type LandingSession =
  /** Still checking (only happens for a browser that had a session before). */
  | { status: "checking" }
  | { status: "guest" }
  /** Signed in: where to send them, and what to call that button. */
  | { status: "signed-in"; home: string; label: string }

/**
 * Whether the visitor on a public page is signed in. A fresh visitor resolves to
 * "guest" at once with no network call (see fetchMe); someone who signed in before
 * waits for the session check, so the page doesn't flash the wrong buttons.
 * If the check fails (e.g. the API is down), they're treated as a guest.
 */
export function useLandingSession(): LandingSession {
  const { data: me, isPending } = useMe()

  if (isPending) return { status: "checking" }
  if (!me) return { status: "guest" }

  const home = homeFor(me)
  const label =
    me.user.role === "ADMIN" ? "Open admin console"
    : home === ROUTES.app.overview ? "Go to dashboard"
    : "Continue setup"
  return { status: "signed-in", home, label }
}
