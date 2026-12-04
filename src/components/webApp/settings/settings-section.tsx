import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type SettingsSectionProps = {
  id: string
  title: string
  description: ReactNode
  children: ReactNode
  /** The danger zone gets a red border. */
  tone?: "default" | "danger"
}

/** One settings group: title and explanation on the left, the controls in a card on the right. */
export function SettingsSection({ id, title, description, children, tone = "default" }: SettingsSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 border-t border-border pt-8 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-10"
    >
      <div>
        <h2 id={id} className={cn("text-base font-medium", tone === "danger" ? "text-destructive" : "text-foreground")}>
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div
        className={cn(
          "min-w-0 rounded-lg border bg-card p-4 sm:p-6",
          tone === "danger" ? "border-destructive/40" : "border-border",
        )}
      >
        {children}
      </div>
    </section>
  )
}
