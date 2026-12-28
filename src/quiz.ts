/** Question, three answers, the right one's index, and why. Verbatim from legacy. */
export type Question = [q: string, answers: string[], right: number, why: string];

export const QUESTIONS: Question[] = [
  [
    "How many degrees is π/3 radians?",
    ["30°", "60°", "120°"],
    1,
    "π radians is a half turn, 180°. A third of that is 60°.",
  ],
  [
    "If sin θ = 0.6 and θ is between 0° and 90°, what is cos θ?",
    ["0.4", "0.64", "0.8"],
    2,
    "The squares must add to 1. 1 − 0.36 = 0.64, and its square root is 0.8.",
  ],
  [
    "What is the period of y = 3 sin(4x)?",
    ["π/2", "4", "8π"],
    0,
    "The period is 2π/4, which is π/2. The 3 changes only the height.",
  ],
  [
    "What is the slope of y = sin x at x = π?",
    ["0", "1", "−1"],
    2,
    "The slope is cos π, which is −1. The wave crosses the axis going down.",
  ],
  [
    "What is the area under cos x from 0 to π/2?",
    ["1", "π/2", "0"],
    0,
    "An antiderivative of cosine is sine, and sin(π/2) − sin 0 = 1.",
  ],
  [
    "Over one full turn, from 0 to 2π, what is the integral of cos x?",
    ["2π", "4", "0"],
    2,
    "Sine starts and ends at 0. The area below the axis cancels the area above it.",
  ],
];

/** Each question's chosen answer, or null while unanswered. */
export type Answers = (number | null)[];

export const renderQuestions = (ans: Answers): string =>
  QUESTIONS.map(
    ([q, o, k, y], i) =>
      `<div class="q"><h3>${q}</h3><div class="btns">${o.map((t, j) => `<button type="button" id="q${i}-${j}" data-q="${i}" data-a="${j}" ${ans[i] !== null ? "disabled" : ""} class="${ans[i] === null ? "" : j === k ? "ok" : j === ans[i] ? "no" : ""}">${t}</button>`).join("")}</div><p class="why" role="status">${ans[i] === null ? "" : (ans[i] === k ? "Right. " : "Not quite. ") + y}</p></div>`,
  ).join("");

export const scoreLine = (ans: Answers): string => {
  const d = ans.filter((a) => a !== null).length,
    r = ans.filter((a, i) => a === QUESTIONS[i]?.[2]).length;
  return d ? `${r} right of ${d} answered` : `${QUESTIONS.length} questions, no calculator needed`;
};
