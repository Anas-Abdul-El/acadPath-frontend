import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { SignUpPage } from "@/pages/auth/Register"
import { failure, setupFakeApi } from "../helpers/fake-api"
import { renderApp } from "../helpers/render"

const api = setupFakeApi()

async function fillAndSubmit(password = "password1") {
  const user = renderApp(<SignUpPage />, "/sign-up")
  await user.type(screen.getByLabelText("Full name"), "Maya Chen")
  await user.type(screen.getByLabelText("Email"), "maya@example.edu")
  await user.type(screen.getByLabelText("Password"), password)
  await user.click(screen.getByRole("button", { name: "Create account" }))
  return user
}

describe("SignUpPage", () => {
  it("asks to check the inbox, and keeps the form for a wrong email", async () => {
    api.on("POST /auth/signin", { status: 202, body: { data: { email: "maya@example.edu" } } })
    const user = await fillAndSubmit()

    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument()
    expect(screen.getByText("maya@example.edu")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Sign up again" }))
    expect(screen.getByLabelText("Full name")).toHaveValue("Maya Chen")
  })

  it("rejects a weak password without calling the API", async () => {
    await fillAndSubmit("password")
    expect(await screen.findByText("Include at least one number.")).toBeInTheDocument()
    expect(api.callsTo("POST /auth/signin")).toHaveLength(0)
  })

  it("puts a taken email's error on the email field", async () => {
    api.on("POST /auth/signin", failure(409, "Email is already registered"))
    await fillAndSubmit()
    expect(await screen.findByText("Email is already registered")).toBeInTheDocument()
    expect(screen.getByLabelText("Email")).toBeInvalid()
  })

  it("puts the API's field errors on their fields", async () => {
    api.on(
      "POST /auth/signin",
      failure(400, "Validation failed", [{ path: "password", message: "Password is too long" }]),
    )
    await fillAndSubmit()
    expect(await screen.findByText("Password is too long")).toBeInTheDocument()
    expect(screen.getByLabelText("Password")).toBeInvalid()
    expect(screen.queryByText("Validation failed")).not.toBeInTheDocument()
  })
})
