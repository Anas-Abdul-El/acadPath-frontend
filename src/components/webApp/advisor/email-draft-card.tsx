import { CircleCheck, Mail, Send, TriangleAlert } from "lucide-react"
import { useId, useState } from "react"

import { useSendAdvisorEmail } from "@/api/advisor"
import { errorMessage } from "@/api/errors"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAppDispatch } from "@/store/hooks"
import { draftSent } from "@/store/slices/advisor-chat/advisor-chat-slice"
import type { EmailDraft } from "@/types/advisor"

const splitRecipients = (value: string) =>
  value
    .split(/[,;\s]+/)
    .map((address) => address.trim())
    .filter(Boolean)

/**
 * An email the advisor drafted. Nothing is sent until the student reviews it and presses
 * Send; they can edit the recipients, subject and body first.
 */
export function EmailDraftCard({ messageId, draft }: { messageId: string; draft: EmailDraft }) {
  const dispatch = useAppDispatch()
  const send = useSendAdvisorEmail()
  const id = useId()

  const [to, setTo] = useState(draft.to.join(", "))
  const [subject, setSubject] = useState(draft.subject)
  const [body, setBody] = useState(draft.body)

  if (draft.sent) {
    return (
      <div className="mt-3 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
        <p className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <CircleCheck aria-hidden="true" className="size-4 text-primary" />
          Email sent to {draft.to.join(", ")}
        </p>
        <p className="mt-1 truncate text-muted-foreground">{draft.subject}</p>
        <p className="mt-1 text-xs text-muted-foreground">You were sent a copy, and replies come to your email.</p>
      </div>
    )
  }

  const recipients = splitRecipients(to)
  const canSend = recipients.length > 0 && subject.trim() && body.trim() && !send.isPending

  const onSend = () => {
    const email = { to: recipients, subject: subject.trim(), body: body.trim() }
    send.mutate(email, {
      onSuccess: () => dispatch(draftSent({ messageId, draft: { ...draft, ...email } })),
    })
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mt-3 rounded-xl border border-border bg-background px-4 py-3 shadow-xs"
    >
      <h3 id={`${id}-title`} className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
        <Mail aria-hidden="true" className="size-4" />
        Email draft
      </h3>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Review and edit it before sending. It goes out from AcadPath with your name, you get a copy, and replies come
        to your email.
      </p>

      <div className="mt-3 grid gap-2.5">
        <div className="grid gap-1">
          <Label htmlFor={`${id}-to`} className="text-xs">To</Label>
          <Input id={`${id}-to`} value={to} onChange={(e) => setTo(e.target.value)} disabled={send.isPending} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor={`${id}-subject`} className="text-xs">Subject</Label>
          <Input
            id={`${id}-subject`}
            value={subject}
            maxLength={200}
            onChange={(e) => setSubject(e.target.value)}
            disabled={send.isPending}
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor={`${id}-body`} className="text-xs">Message</Label>
          <Textarea
            id={`${id}-body`}
            value={body}
            maxLength={5000}
            onChange={(e) => setBody(e.target.value)}
            disabled={send.isPending}
            className="max-h-80"
          />
        </div>
      </div>

      {send.isError ? (
        <p role="alert" className="mt-2 inline-flex items-start gap-1.5 text-sm text-destructive">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {errorMessage(send.error)}
        </p>
      ) : null}

      <div className="mt-3 flex justify-end">
        <Button onClick={onSend} disabled={!canSend}>
          <Send aria-hidden="true" data-icon="inline-start" />
          {send.isPending ? "Sending…" : "Send email"}
        </Button>
      </div>
    </section>
  )
}
