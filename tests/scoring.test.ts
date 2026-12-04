import { describe, it, expect } from "vitest";
import { scoreQuizAttempt, type ScoringQuestion } from "@/lib/quiz/scoring";

const SAMPLE_QUESTIONS: ScoringQuestion[] = [
  {
    questionId: "q1",
    order: 1,
    textEn: "Capital of Odisha?",
    textOd: "ଓଡ଼ିଶାର ରାଜଧାନୀ?",
    options: [
      { labelEn: "Cuttack", labelOd: "କଟକ" },
      { labelEn: "Bhubaneswar", labelOd: "ଭୁବନେଶ୍ୱର" },
      { labelEn: "Puri", labelOd: "ପୁରୀ" },
    ],
    correctIndex: 1,
    marks: 2,
    explanationEn: "Bhubaneswar is the capital.",
    explanationOd: "ଭୁବନେଶ୍ୱର ରାଜଧାନୀ ଅଟେ।",
  },
  {
    questionId: "q2",
    order: 2,
    textEn: "2 + 2 = ?",
    textOd: "୨ + ୨ = ?",
    options: [
      { labelEn: "3", labelOd: "୩" },
      { labelEn: "4", labelOd: "୪" },
    ],
    correctIndex: 1,
    marks: 2,
    explanationEn: "",
    explanationOd: "",
  },
];

describe("scoreQuizAttempt", () => {
  it("scores correct, wrong, and unattempted with negative marking", () => {
    const out = scoreQuizAttempt(
      SAMPLE_QUESTIONS,
      [
        { questionId: "q1", selectedIndex: 1 },
        { questionId: "q2", selectedIndex: 0 },
      ],
      { negativeMarking: { enabled: true, perWrong: 0.5 } }
    );

    expect(out.result.totalMarks).toBe(4);
    expect(out.result.obtainedMarks).toBe(1.5);
    expect(out.result.correctCount).toBe(1);
    expect(out.result.incorrectCount).toBe(1);
    expect(out.result.unattemptedCount).toBe(0);
  });

  it("never lets total score go below 0", () => {
    const out = scoreQuizAttempt(
      SAMPLE_QUESTIONS,
      [
        { questionId: "q1", selectedIndex: 0 },
        { questionId: "q2", selectedIndex: 0 },
      ],
      { negativeMarking: { enabled: true, perWrong: 5 } }
    );

    expect(out.result.obtainedMarks).toBe(0);
    expect(out.result.percentage).toBe(0);
  });

  it("uses last answer for duplicate question IDs and treats out-of-range as unattempted", () => {
    const out = scoreQuizAttempt(
      SAMPLE_QUESTIONS,
      [
        { questionId: "q1", selectedIndex: 0 },
        { questionId: "q1", selectedIndex: 1 }, // last answer wins -> correct
        { questionId: "q2", selectedIndex: 99 }, // out of range -> unattempted
      ],
      { negativeMarking: { enabled: true, perWrong: 1 } }
    );

    expect(out.result.obtainedMarks).toBe(2);
    expect(out.result.correctCount).toBe(1);
    expect(out.result.unattemptedCount).toBe(1);
    expect(out.result.incorrectCount).toBe(0);
  });
});
