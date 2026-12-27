import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { getAccessToken, setAccessToken } from "@/api/token"
import { DeleteAccountSection } from "@/components/webApp/settings/delete-account-section"
import { failure, setupFakeApi } from "../helpers/fake-api"
import { renderApp } from "../helpers/render"

const api = setupFakeApi()

async function openDialog() {
  setAccessToken("token-1")
  const user = renderApp(<DeleteAccountSection />, "/app/settings")
  await user.click(screen.getByRole("button", { name: "Delete account" }))
  const dialog = within(await screen.findByRole("dialog"))
  const confirm = () => user.click(dialog.getByRole("button", { name: "Delete account" }))
  return { user, dialog, confirm }
}

describe("DeleteAccountSection", () => {
  it("needs the password before anything is deleted", async () => {
    const { dialog, confirm } = await openDialog()
    await confirm()
    expect(await dialog.findByText("Enter your password to confirm.")).toBeInTheDocument()
    expect(api.callsTo("DELETE /auth/account")).toHaveLength(0)
  })

  it("keeps the student signed in after a wrong password", async () => {
    api.on("DELETE /auth/account", failure(400, "Current password is incorrect"))
    const { user, dialog, confirm } = await openDialog()
    await user.type(dialog.getByLabelText("Password"), "wrong")
    await confirm()
    expect(await dialog.findByText("That password is incorrect.")).toBeInTheDocument()
    expect(getAccessToken()).toBe("token-1")
  })

  it("deletes the account, then signs out", async () => {
    api.on("DELETE /auth/account", { status: 204 })
    api.on("POST /auth/logout", { status: 204 })
    const { user, dialog, confirm } = await openDialog()
    await user.type(dialog.getByLabelText("Password"), "password1")
    await confirm()

    await waitFor(() => expect(getAccessToken()).toBeNull())
    expect(api.callsTo("DELETE /auth/account")[0].body).toEqual({ password: "password1" })
    expect(screen.getByTestId("path").textContent).toBe("/")
  })
})
