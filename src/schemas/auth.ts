import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;

const emailField = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter a valid email address, like name@university.edu."));

/** Strength rules for a new password: used by sign-up and the settings password form. */
export const newPasswordField = z
  .string()
  .min(1, "Create a password.")
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/\d/, "Include at least one number.")
  // bcrypt only reads the first 72 bytes, so the API rejects anything longer.
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    "Use a shorter password (72 bytes at most).",
  );

/** The user's full name, as on university records. */
export const nameField = z
  .string()
  .trim()
  .min(1, "Enter your full name.")
  .min(2, "Enter your full name as it appears on university records.")
  .max(100, "Use 100 characters or fewer.");

export const signInSchema = z.object({
  email: emailField,
  // Sign-in only checks presence — strength rules belong to registration.
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z.object({
  name: nameField,
  email: emailField,
  password: newPasswordField,
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
