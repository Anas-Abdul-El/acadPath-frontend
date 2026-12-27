import type { MeDto, OnboardingDto } from "@/api/types"

const finished: OnboardingDto = {
  universitySelected: true,
  catalogStatus: "AVAILABLE",
  universityDocumentsUploaded: false,
  yearOfStudySelected: true,
  transcriptRequired: true,
  transcriptUploaded: true,
  completed: true,
}

/** A student who finished onboarding, unless told otherwise. */
export const student = (onboarding: Partial<OnboardingDto> = {}): MeDto => ({
  user: { id: "u1", name: "Maya Chen", email: "maya@example.edu", role: "STUDENT", emailVerified: true },
  profile: null,
  onboarding: { ...finished, ...onboarding },
})

export const admin: MeDto = {
  user: { id: "a1", name: "Admin", email: "admin@example.edu", role: "ADMIN", emailVerified: true },
  profile: null,
  onboarding: null,
}
