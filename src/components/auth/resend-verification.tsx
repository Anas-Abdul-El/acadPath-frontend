import { Loader2 } from "lucide-react"

import { useResendVerificationEmail } from "@/api/auth"
import { errorMessage } from "@/api/errors"
import { Button } from "@/components/ui/button"

/** "Resend email" for a sign-up that's waiting on its verification link, with the result below it. */
export function ResendVerificationButton({ email, className }: { email: string; className?: string }) {
  const resend = useResendVerificationEmail()

  return (
    <div className={className}>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-full"
        disabled={resend.isPending}
        onClick={() => resend.mutate(email)}
      >
        {resend.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Resend verification email
      </Button>
      <p role="status" className="mt-2 min-h-5 text-sm text-muted-foreground">
        {resend.isSuccess
          ? "Sent. The previous link no longer works."
          : resend.isError
            ? errorMessage(resend.error)
            : null}
      </p>
    </div>
  )
}
