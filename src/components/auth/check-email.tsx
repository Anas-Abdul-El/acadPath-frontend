import { MailCheck } from "lucide-react"

import { AuthHeading } from "@/components/auth/auth-heading"
import { ResendVerificationButton } from "@/components/auth/resend-verification"
import { Button } from "@/components/ui/button"

/** Shown after sign-up: the account only exists once the emailed link is opened. */
export function CheckEmail({ email, onStartOver }: { email: string; onStartOver: () => void }) {
  return (
    <>
      <MailCheck className="size-9 text-primary" aria-hidden="true" />
      <div className="mt-5">
        <AuthHeading
          title="Check your email"
          description={
            <>
              We sent a verification link to <span className="font-medium text-foreground">{email}</span>. Open it
              to finish creating your account.
            </>
          }
        />
      </div>

      <ul className="mt-6 space-y-1.5 text-sm text-muted-foreground">
        <li>The link expires in 24 hours.</li>
        <li>Can't find it? Check your spam or promotions folder.</li>
      </ul>

      <ResendVerificationButton email={email} className="mt-8" />

      <p className="mt-2 text-sm text-muted-foreground">
        Wrong email?{" "}
        <Button type="button" variant="link" className="h-auto p-0 font-medium" onClick={onStartOver}>
          Sign up again
        </Button>
      </p>
    </>
  )
}
