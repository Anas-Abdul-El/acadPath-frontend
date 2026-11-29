export type ChatRole = "student" | "assistant"

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
  /** True while the assistant's reply is still streaming in. */
  pending?: boolean
  /** True when the student stopped the reply before it finished. */
  stopped?: boolean
  /** Why the reply failed, when it did (shown under whatever arrived before the failure). */
  error?: string
  /** Emails the advisor drafted in this reply. They're only sent when the student presses Send. */
  drafts?: EmailDraft[]
}

/** An email the advisor wrote for the student to review, edit and send. */
export type EmailDraft = {
  id: string
  to: string[]
  subject: string
  body: string
  /** Set once the student sent it, so it can't be sent twice. */
  sent?: boolean
}

/** One event of a streamed reply: a chunk of text, or an email draft to show. */
export type AdvisorEvent = { type: "text"; text: string } | { type: "email_draft"; draft: EmailDraft }

/** What the chat UI needs from the advisor backend: a stream of events for one reply. */
export type AdvisorService = {
  streamReply: (history: ChatMessage[], signal: AbortSignal) => AsyncGenerator<AdvisorEvent>
}
