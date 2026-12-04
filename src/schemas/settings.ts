import { z } from "zod"

import type { YearOfStudy } from "@/api/types"
import { academicYears } from "@/data/academic-years"
import { nameField, newPasswordField } from "@/schemas/auth"

const yearIds = academicYears.map((year) => year.id) as [YearOfStudy, ...YearOfStudy[]]

export const profileSchema = z.object({
  name: nameField,
  yearOfStudy: z.enum(yearIds, "Select your year of study."),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: newPasswordField,
    confirmPassword: z.string().min(1, "Re-enter your new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    message: "Choose a password different from your current one.",
    path: ["newPassword"],
  })

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Enter your password to confirm."),
})

export type ProfileValues = z.infer<typeof profileSchema>
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>
