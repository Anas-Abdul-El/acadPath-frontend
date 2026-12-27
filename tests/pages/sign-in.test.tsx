import { screen, waitFor } from "@testing-library/react"
import { Route, Routes } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { getAccessToken } from "@/api/token"
import { RedirectIfAuthed } from "@/components/routing/route-guards"
import { SignInPage } from "@/pages/auth/Login"
import { failure, setupFakeApi } from "../helpers/fake-api"
import { admin, student } from "../helpers/fixtures"
import { renderApp } from "../helpers/render"

const api = setupFakeApi()

const renderPage = (path = "/sign-in") =>
  renderApp(
    <Routes>
      <Route element={<RedirectIfAuthed />}>
        <Route path="/sign-in" element={<SignInPage />} />
      </Route>
      <Route path="*" element={null} />
    </Routes>,
    path,
  )

async function submit(user: ReturnType<typeof renderPage>, email = "maya@example.edu", password = "password1") {
  await user.type(screen.getByLabelText("Email"), email)
  await user.type(screen.getByLabelText("Password"), password)
  await user.click(screen.getByRole("button", { name: "Sign in" }))
}

const session = { body: { data: { accessToken: "token-1", user: student().user } } }

describe("SignInPage", () => {
  it("signs in and opens the student app", async () => {
    api.on("POST /auth/login", session)
    api.on("GET /me", { body: { data: student() } })
    await submit(renderPage())

    await waitFor(() => expect(screen.getByTestId("path")).toHaveTextContent(/^\/app$/))
    expect(api.callsTo("POST /auth/login")[0].body).toEqual({ email: "maya@example.edu", password: "password1" })
    expect(api.callsTo("GET /me")[0].authorization).toBe("Bearer token-1")
  })

  it("returns to the page in ?next, and sends admins to their console", async () => {
    api.on("POST /auth/login", session)
    api.on("GET /me", { body: { data: admin } })
    await submit(renderPage("/sign-in?next=%2Fadmin%2Fcourses"))
    await waitFor(() => expect(screen.getByTestId("path")).toHaveTextContent("/admin/courses"))
  })

  it("checks the fields before calling the API", async () => {
    const user = renderPage()
    await user.click(screen.getByRole("button", { name: "Sign in" }))

    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument()
    expect(screen.getByText("Enter your password.")).toBeInTheDocument()
    expect(screen.getByLabelText("Email")).toBeInvalid()
    expect(api.callsTo("POST /auth/login")).toHaveLength(0)
  })

  it("shows why the sign-in failed and stays signed out", async () => {
    api.on("POST /auth/login", failure(401, "Invalid email or password"))
    await submit(renderPage())

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password")
    expect(getAccessToken()).toBeNull()
    expect(screen.queryByRole("button", { name: "Resend verification email" })).not.toBeInTheDocument()
  })

  it("offers a new link when the email isn't verified yet", async () => {
    api.on("POST /auth/login", failure(403, "Verify your email to finish creating your account"))
    api.on("POST /auth/verify-email/resend", { status: 204 })
    const user = renderPage()
    await submit(user)

    await user.click(await screen.findByRole("button", { name: "Resend verification email" }))
    expect(await screen.findByText("Sent. The previous link no longer works.")).toBeInTheDocument()
    expect(api.callsTo("POST /auth/verify-email/resend")[0].body).toEqual({ email: "maya@example.edu" })
  })
})
