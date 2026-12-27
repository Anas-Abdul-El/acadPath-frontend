import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { QuizTaker } from "@/components/webApp/sources/quiz-taker"
import { scoreQuiz, type Quiz } from "@/lib/sources/quiz"

const quiz = {
  questions: [
    { id: "q1", prompt: "What is a stack?", options: ["LIFO", "FIFO"], answer: 0 },
    { id: "q2", prompt: "What is a queue?", options: ["LIFO", "FIFO"], answer: 1 },
    { id: "q3", prompt: "Which one is a tree?", options: ["Heap", "Array"], answer: 0 },
  ],
} as unknown as Quiz

function setup() {
  const onSubmit = vi.fn()
  render(<QuizTaker quiz={quiz} onSubmit={onSubmit} />)
  const user = userEvent.setup()
  const click = (name: string) => user.click(screen.getByRole("button", { name }))
  const choose = (name: RegExp) => user.click(screen.getByRole("radio", { name }))
  return { onSubmit, click, choose }
}

describe("QuizTaker", () => {
  it("submits every answer and keeps them when going back", async () => {
    const { onSubmit, click, choose } = setup()
    await choose(/LIFO/)
    await click("Next")
    await choose(/FIFO/)
    await click("Previous")
    expect(screen.getByRole("radio", { name: /LIFO/ })).toBeChecked()

    await click("Question 3, not answered")
    await choose(/Array/)
    await click("Submit answers")
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ q1: 0, q2: 1, q3: 1 })
  })

  it("warns about unanswered questions before submitting", async () => {
    const { onSubmit, click, choose } = setup()
    await choose(/LIFO/)
    await click("Question 3, not answered")
    await click("Submit answers")

    expect(screen.getByRole("alert")).toHaveTextContent("2 questions are unanswered (2, 3)")
    expect(onSubmit).not.toHaveBeenCalled()
    await click("Submit anyway")
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ q1: 0 })
  })
})

describe("scoreQuiz", () => {
  it("counts unanswered questions as wrong", () => {
    expect(scoreQuiz(quiz, { q1: 0, q2: 0 })).toEqual({ correct: 1, total: 3, percent: 33 })
  })

  it("scores an empty quiz as 0%", () => {
    expect(scoreQuiz({ ...quiz, questions: [] }, {}).percent).toBe(0)
  })
})
