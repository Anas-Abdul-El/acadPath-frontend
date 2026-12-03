import { useEffect, useRef } from "react"
import { CircleCheck, Loader2 } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"

import { useVerifyEmail } from "@/api/auth"
import { errorMessage } from "@/api/errors"
import { useMe } from "@/api/me"
import { AuthHeading } from "@/components/auth/auth-heading"
import { FormAlert } from "@/components/shared/form-alert"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/routes"

/** Landing page for the link in the verification email (`/verify-email?token=…`). */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get("token")
  const verify = useVerifyEmail()
  const { data: me } = useMe()

  // A token works once. StrictMode runs effects twice in development, so without
  // this guard the second call would fail and show an error after a success.
  const started = useRef(false)
  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verify.mutate(token)
  }, [token, verify])

  const next = me
    ? { to: me.user.role === "ADMIN" ? ROUTES.admin.dashboard : ROUTES.app.overview, label: "Continue to AcadPath" }
    : { to: ROUTES.signIn, label: "Sign in" }

  return (
    <>
      <title>Verify email · AcadPath</title>

      {!token ? (
        <>
          <AuthHeading title="Link incomplete" description="This verification link is missing its token." />
          <p className="mt-6 text-sm text-muted-foreground">
            Open the link from your email again, or request a new one from the banner after signing in.
          </p>
        </>
      ) : verify.isSuccess ? (
        <>
          <CircleCheck className="size-9 text-primary" aria-hidden="true" />
          <div className="mt-5">
            <AuthHeading title="Email verified" description="Thanks for confirming your email address." />
          </div>
        </>
      ) : verify.isError ? (
        <>
          <AuthHeading title="Couldn't verify your email" description="The link didn't work." />
          <FormAlert className="mt-6" message={errorMessage(verify.error)} />
          <p className="mt-4 text-sm text-muted-foreground">
            Links expire after 24 hours and work once. Sign in and use “Resend email” to get a new one.
          </p>
        </>
      ) : (
        <div className="flex items-center gap-3 text-muted-foreground" role="status">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          Verifying your email…
        </div>
      )}

      {token && verify.isPending ? null : (
        <Button asChild className="mt-8 h-10 w-full">
          <Link to={next.to}>{next.label}</Link>
        </Button>
      )}
    </>
  )
}
