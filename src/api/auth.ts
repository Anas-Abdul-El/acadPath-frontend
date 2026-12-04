import { useMutation, useQueryClient } from "@tanstack/react-query"

import { api } from "@/api/client"
import { fetchMe } from "@/api/me"
import { clearSessionData } from "@/api/query-client"
import { queryKeys } from "@/api/query-keys"
import { clearAccessToken, setAccessToken } from "@/api/token"
import type {
  ChangePasswordRequest,
  DataEnvelope,
  MeDto,
  RegisterRequest,
  SessionDto,
  SignInRequest,
} from "@/api/types"

/** Stores the new session, then loads the full `/me` (profile and onboarding) before resolving. */
async function startSession(session: SessionDto): Promise<MeDto> {
  // A different user in the same tab must not inherit cached data or staged files.
  clearSessionData()
  setAccessToken(session.accessToken)
  const me = await fetchMe()
  if (!me) throw new Error("Could not load your account")
  return me
}

export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body: SignInRequest) => {
      const { data } = await api.post<DataEnvelope<SessionDto>>("/auth/login", body)
      return startSession(data.data)
    },
    meta: { silent: true },
    onSuccess: (me) => queryClient.setQueryData(queryKeys.me, me),
  })
}

/**
 * Starts a sign-up. Nothing is signed in yet: the API emails a verification link, and the
 * account is created when that link is opened (see useVerifyEmail).
 */
export function useRegister() {
  return useMutation({
    mutationFn: async (body: RegisterRequest) => {
      const { data } = await api.post<DataEnvelope<{ email: string }>>("/auth/signin", body)
      return data.data
    },
    meta: { silent: true },
  })
}

/** Opens the link's token: the API creates the account and signs the new student in. */
export function useVerifyEmail() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (token: string) => {
      const { data } = await api.post<DataEnvelope<SessionDto>>("/auth/verify-email", { token })
      return startSession(data.data)
    },
    meta: { silent: true },
    onSuccess: (me) => queryClient.setQueryData(queryKeys.me, me),
  })
}

/** Emails a new verification link for a sign-up that hasn't been verified yet. */
export function useResendVerificationEmail() {
  return useMutation({
    mutationFn: async (email: string) => {
      await api.post("/auth/verify-email/resend", { email })
    },
    meta: { silent: true },
  })
}

/**
 * Changes the password. The API ends every session and starts a new one for this
 * device, so the new access token replaces the old one (the cookie is set by the response).
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: async (body: ChangePasswordRequest) => {
      const { data } = await api.post<DataEnvelope<{ accessToken: string }>>("/auth/password", body)
      setAccessToken(data.data.accessToken)
    },
    meta: { silent: true },
  })
}

/** Deletes the student's account. The caller signs out locally afterwards. */
export function useDeleteAccount() {
  return useMutation({
    mutationFn: async (password: string) => {
      await api.delete("/auth/account", { data: { password } })
    },
    meta: { silent: true },
  })
}

/** Ends the session locally even when the logout call fails; the server answers 204 regardless. */
export async function signOut(): Promise<void> {
  try {
    await api.post("/auth/logout")
  } catch {
    // The cookie may already be gone; signing out locally is what matters.
  } finally {
    clearAccessToken()
    clearSessionData()
  }
}
