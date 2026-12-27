import { StrictMode } from "react"
import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { VerifyEmailPage } from "@/pages/auth/VerifyEmail"
import { failure, setupFakeApi } from "../helpers/fake-api"
import { student } from "../helpers/fixtures"
import { renderApp } from "../helpers/render"

const api = setupFakeApi()

describe("VerifyEmailPage", () => {
  it("uses the token once, even in StrictMode, and continues to onboarding", async () => {
    const me = student({ universitySelected: false, completed: false })
    api.on("POST /auth/verify-email", { status: 201, body: { data: { accessToken: "token-1", user: me.user } } })
    api.on("GET /me", { body: { data: me } })
    renderApp(
      <StrictMode>
        <VerifyEmailPage />
      </StrictMode>,
      "/verify-email?token=abc",
    )

    expect(await screen.findByRole("heading", { name: "Your account is ready" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/onboarding/university")
    expect(api.callsTo("POST /auth/verify-email").map((call) => call.body)).toEqual([{ token: "abc" }])
  })

  it("explains a used or expired link", async () => {
    api.on("POST /auth/verify-email", failure(400, "This verification link is invalid or has expired"))
    renderApp(<VerifyEmailPage />, "/verify-email?token=old")
    expect(await screen.findByRole("alert")).toHaveTextContent("This verification link is invalid or has expired")
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in")
  })

  it("doesn't call the API when the link has no token", () => {
    renderApp(<VerifyEmailPage />, "/verify-email")
    expect(screen.getByRole("heading", { name: "Link incomplete" })).toBeInTheDocument()
    expect(api.callsTo("POST /auth/verify-email")).toHaveLength(0)
  })
})
