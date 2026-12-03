import { Loader2, MailWarning } from "lucide-react"

import { useResendVerificationEmail } from "@/api/auth"
import { errorMessage } from "@/api/errors"
import { useCurrentUser } from "@/api/me"
import { Button } from "@/components/ui/button"

/** Reminds a signed-in student to verify their email, with a way to get a new link. */
export function VerifyEmailBanner() {
  const { user } = useCurrentUser()
  const resend = useResendVerificationEmail()

  if (user.emailVerified) return null

  const status = resend.isSuccess
    ? `Sent. Check ${user.email} (and your spam folder).`
    : resend.isError
      ? errorMessage(resend.error)
      : `We sent a verification link to ${user.email}.`

  return (
    <div className="border-b border-border bg-muted/60">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm sm:px-6 lg:px-8">
        <MailWarning className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="min-w-0 flex-1">
          <span className="font-medium">Verify your email.</span>{" "}
          <span className="text-muted-foreground" role="status">
            {status}
          </span>
        </p>
        <Button
          variant="outline"
          size="sm"
          disabled={resend.isPending || resend.isSuccess}
          onClick={() => resend.mutate()}
        >
          {resend.isPending ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : null}
          Resend email
        </Button>
      </div>
    </div>
  )
}
