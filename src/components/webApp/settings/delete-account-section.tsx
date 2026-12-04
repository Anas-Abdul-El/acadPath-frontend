import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"

import { useDeleteAccount } from "@/api/auth"
import { ApiError, applyFieldErrors, errorMessage } from "@/api/errors"
import { PasswordInput } from "@/components/auth/password-input"
import { FormAlert } from "@/components/shared/form-alert"
import { FormField } from "@/components/shared/form-field"
import { SettingsSection } from "@/components/webApp/settings/settings-section"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useSignOut } from "@/hooks/use-sign-out"
import { useToast } from "@/hooks/use-toast"
import { deleteAccountSchema, type DeleteAccountValues } from "@/schemas/settings"

export function DeleteAccountSection() {
  const [open, setOpen] = useState(false)

  return (
    <SettingsSection
      id="settings-delete"
      title="Delete account"
      tone="danger"
      description="This closes your account for good. You won't be able to sign in again."
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Your plan, transcripts and advisor history become inaccessible, and you're signed out on every device.
        </p>
        <Button variant="destructive" className="shrink-0" onClick={() => setOpen(true)}>
          Delete account
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {/* Mounted only while open, so the form starts empty every time. */}
          {open ? <DeleteAccountForm /> : null}
        </DialogContent>
      </Dialog>
    </SettingsSection>
  )
}

function DeleteAccountForm() {
  const deleteAccount = useDeleteAccount()
  const signOut = useSignOut()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: "" },
  })

  const onSubmit = async ({ password }: DeleteAccountValues) => {
    setFormError(null)
    try {
      await deleteAccount.mutateAsync(password)
      toast({ title: "Your account was deleted", tone: "info" })
      signOut()
    } catch (err) {
      if (ApiError.from(err).message === "Current password is incorrect") {
        setError("password", { type: "server", message: "That password is incorrect." })
      } else if (!applyFieldErrors(err, setError, ["password"])) {
        setFormError(errorMessage(err))
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <DialogHeader>
        <DialogTitle>Delete your account?</DialogTitle>
        <DialogDescription>
          You'll be signed out everywhere and won't be able to sign in again. Enter your password to confirm.
        </DialogDescription>
      </DialogHeader>

      <div className="my-5 space-y-4">
        {formError ? <FormAlert message={formError} /> : null}
        <FormField label="Password" error={errors.password?.message}>
          {(control) => (
            <PasswordInput {...control} {...register("password")} autoComplete="current-password" autoFocus className="h-10" />
          )}
        </FormField>
      </div>

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          variant="destructive"
          className="bg-destructive text-white hover:bg-destructive/90"
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          Delete account
        </Button>
      </DialogFooter>
    </form>
  )
}
