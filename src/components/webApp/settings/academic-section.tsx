import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"

import { useCurrentUser } from "@/api/me"
import { SettingsSection } from "@/components/webApp/settings/settings-section"
import { CATALOG_STATUS_LABEL, majorLabel } from "@/lib/labels"
import { ROUTES } from "@/lib/routes"

export function AcademicSection() {
  const { profile, onboarding } = useCurrentUser()
  const university = profile?.university
  const major = profile?.major
  const catalogStatus = onboarding?.catalogStatus

  const rows = [
    {
      label: "University",
      value: university ? [university.name, university.city, university.country].filter(Boolean).join(", ") : null,
    },
    { label: "Major", value: major ? majorLabel(major) : null },
    { label: "Course catalog", value: catalogStatus ? CATALOG_STATUS_LABEL[catalogStatus] : null },
  ]

  return (
    <SettingsSection
      id="settings-academic"
      title="Academic"
      description="Your plan, transcript and advisor are all built on this university and major's catalog."
    >
      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-sm font-medium text-foreground">{row.value ?? "Not set"}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          Changing university or major would reset your transcript and plan, so it isn't available here yet.
        </p>
        <Link
          to={ROUTES.app.sources}
          className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
        >
          View catalog sources
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </SettingsSection>
  )
}
