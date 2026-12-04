import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"

import { useChangePassword } from "@/api/auth"
import { ApiError, applyFieldErrors, errorMessage } from "@/api/errors"
import { PasswordInput } from "@/components/auth/password-input"
import { FormAlert } from "@/components/shared/form-alert"
import { FormField } from "@/components/shared/form-field"
import { SettingsSection } from "@/components/webApp/settings/settings-section"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { PASSWORD_MIN_LENGTH } from "@/schemas/auth"
import { changePasswordSchema, type ChangePasswordValues } from "@/schemas/settings"

const EMPTY: ChangePasswordValues = { currentPassword: "", newPassword: "", confirmPassword: "" }

export function PasswordSection() {
  const changePassword = useChangePassword()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onTouched",
    defaultValues: EMPTY,
  })

  const onSubmit = async ({ currentPassword, newPassword }: ChangePasswordValues) => {
    setFormError(null)
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword })
      reset(EMPTY)
      toast({
        title: "Password changed",
        description: "You've been signed out on your other devices.",
        tone: "success",
      })
    } catch (err) {
      // A wrong current password is a plain 400 message, not a field detail.
      if (ApiError.from(err).message === "Current password is incorrect") {
        setError("currentPassword", { type: "server", message: "That isn't your current password." })
      } else if (!applyFieldErrors(err, setError, ["currentPassword", "newPassword"])) {
        setFormError(errorMessage(err))
      }
    }
  }

  return (
    <SettingsSection
      id="settings-password"
      title="Password"
      description="Changing your password signs you out everywhere else. You stay signed in on this device."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {formError ? <FormAlert message={formError} /> : null}

        {/* Lets password managers tie the new password to the right account. */}
        <input type="text" name="username" autoComplete="username" hidden readOnly />

        <FormField label="Current password" error={errors.currentPassword?.message}>
          {(control) => (
            <PasswordInput {...control} {...register("currentPassword")} autoComplete="current-password" className="h-10" />
          )}
        </FormField>

        <FormField
          label="New password"
          error={errors.newPassword?.message}
          description={`At least ${PASSWORD_MIN_LENGTH} characters, including a letter and a number.`}
        >
          {(control) => (
            <PasswordInput {...control} {...register("newPassword")} autoComplete="new-password" className="h-10" />
          )}
        </FormField>

        <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
          {(control) => (
            <PasswordInput {...control} {...register("confirmPassword")} autoComplete="new-password" className="h-10" />
          )}
        </FormField>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            Update password
          </Button>
        </div>
      </form>
    </SettingsSection>
  )
}
