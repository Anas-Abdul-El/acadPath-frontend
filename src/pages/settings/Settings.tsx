import { AppPageHeader } from "@/components/shared/page-header"
import { AcademicSection } from "@/components/webApp/settings/academic-section"
import { DeleteAccountSection } from "@/components/webApp/settings/delete-account-section"
import { PasswordSection } from "@/components/webApp/settings/password-section"
import { ProfileSection } from "@/components/webApp/settings/profile-section"

export function SettingsPage() {
  return (
    <>
      <title>Settings · AcadPath</title>
      <AppPageHeader title="Settings" description="Manage your profile, password and account." />
      <div className="mt-10 space-y-8">
        <ProfileSection />
        <AcademicSection />
        <PasswordSection />
        <DeleteAccountSection />
      </div>
    </>
  )
}
