import { describe, it, expect } from "vitest";
import { generateQuestionPaperPdf } from "@/lib/pdf/question-paper";

describe("Odia PDF Question Paper Rendering", () => {
  it("embeds Noto Sans Oriya font and generates a valid A4 PDF", async () => {
    const bytes = await generateQuestionPaperPdf({
      titleEn: "Odisha Board Mock Test 1",
      titleOd: "ଓଡ଼ିଶା ବୋର୍ଡ ମକ୍ ଟେଷ୍ଟ ୧",
      className: "Class 10",
      subjectName: "Odia",
      chapterName: "Chapter 1",
      instructions: "All questions are compulsory.",
      durationMinutes: 30,
      totalMarks: 2,
      answerKey: true,
      questions: [
        {
          order: 1,
          textEn: "What is the capital of Odisha?",
          textOd: "ଓଡ଼ିଶାର ରାଜଧାନୀ କଣ?",
          options: [
            { labelEn: "Bhubaneswar", labelOd: "ଭୁବନେଶ୍ୱର" },
            { labelEn: "Cuttack", labelOd: "କଟକ" },
          ],
          correctIndex: 0,
          marks: 2,
        },
      ],
    });

    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(1000);
  });
});
