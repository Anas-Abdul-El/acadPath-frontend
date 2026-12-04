import { useEffect, useRef } from "react"
import { CircleCheck, Loader2 } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"

import { useVerifyEmail } from "@/api/auth"
import { errorMessage } from "@/api/errors"
import { AuthHeading } from "@/components/auth/auth-heading"
import { FormAlert } from "@/components/shared/form-alert"
import { Button } from "@/components/ui/button"
import { homeFor } from "@/lib/onboarding"
import { ROUTES } from "@/lib/routes"

/**
 * Landing page for the link in the verification email (`/verify-email?token=…`). Opening
 * it creates the account and signs the new student in.
 */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get("token")
  const verify = useVerifyEmail()

  // A token works once. StrictMode runs effects twice in development, so without
  // this guard the second call would fail and show an error after a success.
  const started = useRef(false)
  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verify.mutate(token)
  }, [token, verify])

  if (!token) {
    return (
      <>
        <title>Verify email · AcadPath</title>
        <AuthHeading title="Link incomplete" description="This verification link is missing its token." />
        <p className="mt-6 text-sm text-muted-foreground">
          Open the link from your email again. If it still doesn't work, sign up again to get a new one.
        </p>
        <Button asChild className="mt-8 h-10 w-full">
          <Link to={ROUTES.signUp}>Sign up</Link>
        </Button>
      </>
    )
  }

  if (verify.isSuccess) {
    return (
      <>
        <title>Account created · AcadPath</title>
        <CircleCheck className="size-9 text-primary" aria-hidden="true" />
        <div className="mt-5">
          <AuthHeading
            title="Your account is ready"
            description="Your email is verified and you're signed in. Next, let's find your university and degree requirements."
          />
        </div>
        <Button asChild className="mt-8 h-10 w-full">
          <Link to={homeFor(verify.data)} replace>
            Continue
          </Link>
        </Button>
      </>
    )
  }

  if (verify.isError) {
    return (
      <>
        <title>Verify email · AcadPath</title>
        <AuthHeading title="Couldn't verify your email" description="The link didn't work." />
        <FormAlert className="mt-6" message={errorMessage(verify.error)} />
        <p className="mt-4 text-sm text-muted-foreground">
          Links expire after 24 hours and work once. If you already used this link, your account exists: sign in.
          Otherwise, sign in with the email and password you chose to get a new link, or sign up again.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-2">
          <Button asChild variant="outline" className="h-10">
            <Link to={ROUTES.signUp}>Sign up again</Link>
          </Button>
          <Button asChild className="h-10">
            <Link to={ROUTES.signIn}>Sign in</Link>
          </Button>
        </div>
      </>
    )
  }

  return (
    <>
      <title>Verify email · AcadPath</title>
      <div className="flex items-center gap-3 text-muted-foreground" role="status">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        Verifying your email and creating your account…
      </div>
    </>
  )
}
