import type { AttemptAnswerInput, AttemptOutcome, QuestionOption } from "@/lib/db/types";

export interface ScoringQuestion {
  questionId: string;
  order: number;
  textEn: string;
  textOd: string;
  options: QuestionOption[];
  correctIndex: number;
  marks: number;
  explanationEn: string;
  explanationOd: string;
}

export interface ScoringConfig {
  negativeMarking: {
    enabled: boolean;
    perWrong: number;
  };
}

export interface ScoringOutput {
  result: {
    totalMarks: number;
    obtainedMarks: number;
    percentage: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
  };
  outcomes: AttemptOutcome[];
  normalizedAnswers: AttemptAnswerInput[];
}

export function scoreQuizAttempt(
  questions: ScoringQuestion[],
  rawAnswers: AttemptAnswerInput[],
  config: ScoringConfig
): ScoringOutput {
  // Last answer wins for duplicate question IDs
  const answerMap = new Map<string, number | null>();
  for (const item of rawAnswers) {
    if (item && typeof item.questionId === "string") {
      answerMap.set(item.questionId, item.selectedIndex ?? null);
    }
  }

  let totalMarks = 0;
  let rawObtained = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const outcomes: AttemptOutcome[] = [];
  const normalizedAnswers: AttemptAnswerInput[] = [];

  for (const q of questions) {
    totalMarks += q.marks;
    const rawSelected = answerMap.has(q.questionId) ? answerMap.get(q.questionId)! : null;

    // Out-of-range option treated as unattempted
    const isValidOption =
      typeof rawSelected === "number" &&
      Number.isInteger(rawSelected) &&
      rawSelected >= 0 &&
      rawSelected < q.options.length;

    const selectedIndex = isValidOption ? rawSelected : null;
    normalizedAnswers.push({ questionId: q.questionId, selectedIndex });

    if (selectedIndex === null) {
      unattemptedCount += 1;
      outcomes.push({
        questionId: q.questionId,
        order: q.order,
        selectedIndex: null,
        correctIndex: q.correctIndex,
        isCorrect: false,
        isAttempted: false,
        marksAwarded: 0,
        maxMarks: q.marks,
      });
      continue;
    }

    if (selectedIndex === q.correctIndex) {
      correctCount += 1;
      rawObtained += q.marks;
      outcomes.push({
        questionId: q.questionId,
        order: q.order,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect: true,
        isAttempted: true,
        marksAwarded: q.marks,
        maxMarks: q.marks,
      });
    } else {
      incorrectCount += 1;
      const penalty = config.negativeMarking.enabled ? Math.abs(config.negativeMarking.perWrong) : 0;
      rawObtained -= penalty;
      outcomes.push({
        questionId: q.questionId,
        order: q.order,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect: false,
        isAttempted: true,
        marksAwarded: -penalty,
        maxMarks: q.marks,
      });
    }
  }

  // Total never below 0
  const obtainedMarks = Math.max(0, Number(rawObtained.toFixed(2)));
  const percentage = totalMarks > 0 ? Number(((obtainedMarks / totalMarks) * 100).toFixed(2)) : 0;

  return {
    result: {
      totalMarks: Number(totalMarks.toFixed(2)),
      obtainedMarks,
      percentage,
      correctCount,
      incorrectCount,
      unattemptedCount,
    },
    outcomes,
    normalizedAnswers,
  };
}
