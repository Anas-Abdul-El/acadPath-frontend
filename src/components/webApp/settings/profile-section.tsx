import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { BadgeCheck, Loader2, MailWarning } from "lucide-react"
import { useForm } from "react-hook-form"

import { useResendVerificationEmail } from "@/api/auth"
import { applyFieldErrors, errorMessage } from "@/api/errors"
import { useCurrentUser, useUpdateProfile } from "@/api/me"
import { FormAlert } from "@/components/shared/form-alert"
import { FormField } from "@/components/shared/form-field"
import { SettingsSection } from "@/components/webApp/settings/settings-section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { academicYears } from "@/data/academic-years"
import { useToast } from "@/hooks/use-toast"
import { profileSchema, type ProfileValues } from "@/schemas/settings"

export function ProfileSection() {
  const { user, profile } = useCurrentUser()
  const updateProfile = useUpdateProfile()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: { name: user.name, yearOfStudy: profile?.yearOfStudy ?? "YEAR_1" },
  })

  const onSubmit = async (values: ProfileValues) => {
    setFormError(null)
    try {
      const me = await updateProfile.mutateAsync(values)
      // The saved values become the new baseline, so the form is no longer "dirty".
      reset({ name: me.user.name, yearOfStudy: me.profile?.yearOfStudy ?? values.yearOfStudy })
      toast({ title: "Profile saved", tone: "success" })
    } catch (err) {
      if (!applyFieldErrors(err, setError, ["name", "yearOfStudy"])) setFormError(errorMessage(err))
    }
  }

  return (
    <SettingsSection
      id="settings-profile"
      title="Profile"
      description="Your name appears on your plan and advisor conversations. Your year of study decides which courses count as already behind you."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {formError ? <FormAlert message={formError} /> : null}

        <FormField label="Full name" error={errors.name?.message}>
          {(control) => <Input {...control} {...register("name")} autoComplete="name" className="h-10" />}
        </FormField>

        <EmailField email={user.email} verified={user.emailVerified} />

        <FormField
          label="Year of study"
          error={errors.yearOfStudy?.message}
          description="Changing it doesn't remove transcripts you've already uploaded."
        >
          {(control) => (
            <NativeSelect {...control} {...register("yearOfStudy")} size="lg" className="w-full sm:w-72">
              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.label}
                </option>
              ))}
            </NativeSelect>
          )}
        </FormField>

        <div className="flex justify-end">
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            Save changes
          </Button>
        </div>
      </form>
    </SettingsSection>
  )
}

/** The email can't be edited here; it shows whether it's verified and offers a new link if not. */
function EmailField({ email, verified }: { email: string; verified: boolean }) {
  const resend = useResendVerificationEmail()

  return (
    <FormField
      label="Email"
      description={
        verified
          ? "Your sign-in email. It can't be changed."
          : resend.isSuccess
            ? "Verification email sent. Check your inbox and spam folder."
            : resend.isError
              ? errorMessage(resend.error)
              : "Not verified yet. Open the link we emailed you, or send a new one."
      }
    >
      {(control) => (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Input {...control} value={email} readOnly className="h-10 pr-28 text-muted-foreground" />
            <span
              className={`absolute top-1/2 right-3 inline-flex -translate-y-1/2 items-center gap-1 text-xs font-medium ${
                verified ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {verified ? (
                <BadgeCheck className="size-3.5" aria-hidden="true" />
              ) : (
                <MailWarning className="size-3.5" aria-hidden="true" />
              )}
              {verified ? "Verified" : "Unverified"}
            </span>
          </div>
          {verified ? null : (
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={resend.isPending || resend.isSuccess}
              onClick={() => resend.mutate()}
            >
              {resend.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              Resend email
            </Button>
          )}
        </div>
      )}
    </FormField>
  )
}
