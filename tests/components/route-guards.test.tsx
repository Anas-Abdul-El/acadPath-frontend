import { screen, waitFor } from "@testing-library/react"
import { Route, Routes } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { setAccessToken } from "@/api/token"
import type { MeDto } from "@/api/types"
import { RequireAuth } from "@/components/routing/route-guards"
import { failure, setupFakeApi } from "../helpers/fake-api"
import { admin, student } from "../helpers/fixtures"
import { renderApp } from "../helpers/render"

const api = setupFakeApi()

function visit(path: string, me: MeDto | null) {
  if (me) {
    setAccessToken("token-1")
    api.on("GET /me", { body: { data: me } })
  }
  return renderApp(
    <Routes>
      <Route element={<RequireAuth role="STUDENT" onboarding="done" />}>
        <Route path="/app/*" element="Student app" />
      </Route>
      <Route element={<RequireAuth role="STUDENT" onboarding="pending" />}>
        <Route path="/onboarding/*" element="Onboarding" />
      </Route>
      <Route element={<RequireAuth role="ADMIN" />}>
        <Route path="/admin/*" element="Admin console" />
      </Route>
      <Route path="*" element={null} />
    </Routes>,
    path,
  )
}

const atUniversity = student({ universitySelected: false, completed: false })

describe("RequireAuth", () => {
  it("sends a visitor to sign-in, remembering the page, without calling the API", async () => {
    visit("/app/plan?term=fall", null)
    await waitFor(() =>
      expect(screen.getByTestId("path")).toHaveTextContent("/sign-in?next=%2Fapp%2Fplan%3Fterm%3Dfall"),
    )
    expect(api.callsTo("GET /me")).toHaveLength(0)
  })

  it("lets each role into its own area", async () => {
    visit("/app/plan", student())
    expect(await screen.findByText("Student app")).toBeInTheDocument()
  })

  it.each([
    ["a student away from the admin console", "/admin", student(), "/app"],
    ["an admin away from the student app", "/app", admin, "/admin"],
    ["a student who hasn't finished setup to their next step", "/app", atUniversity, "/onboarding/university"],
    ["a student who skipped a step back to it", "/onboarding/transcript", atUniversity, "/onboarding/university"],
    ["a student who finished setup to the app", "/onboarding/university", student(), "/app"],
  ])("sends %s", async (_, from, me, to) => {
    visit(from, me)
    await waitFor(() => expect(screen.getByTestId("path").textContent).toBe(to))
  })

  it("shows an error with a working retry when the account can't load", async () => {
    setAccessToken("token-1")
    api.on("GET /me", failure(500, "Internal server error"))
    const user = visit("/app", null)

    expect(await screen.findByRole("alert")).toHaveTextContent("Internal server error")
    api.on("GET /me", { body: { data: student() } })
    await user.click(screen.getByRole("button", { name: "Try again" }))
    expect(await screen.findByText("Student app")).toBeInTheDocument()
  })
})
