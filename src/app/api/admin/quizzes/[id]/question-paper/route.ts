import { NextResponse } from "next/server";
import { collections } from "@/lib/db/collections";
import { fail, handleApiError, parseObjectId } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { generateQuestionPaperPdf } from "@/lib/pdf/question-paper";

export async function POST(req: Request, context: { params: { id: string } }) {
  try {
    await requireRole("editor");
    const quizId = parseObjectId(context.params.id, "quizId");
    const { searchParams } = new URL(req.url);
    const answerKey = searchParams.get("answerKey") === "true";

    const { quizzes, questions, classes, subjects, chapters } = await collections();
    const quiz = await quizzes.findOne({ _id: quizId });
    if (!quiz) return fail("NOT_FOUND", "Quiz not found", 404);

    const [qDocs, cls, sub, ch] = await Promise.all([
      questions.find({ quizId, quizVersion: quiz.version }).sort({ order: 1 }).toArray(),
      quiz.classId ? classes.findOne({ _id: quiz.classId }) : Promise.resolve(null),
      quiz.subjectId ? subjects.findOne({ _id: quiz.subjectId }) : Promise.resolve(null),
      quiz.chapterId ? chapters.findOne({ _id: quiz.chapterId }) : Promise.resolve(null),
    ]);

    const pdfBytes = await generateQuestionPaperPdf({
      titleEn: quiz.titleEn,
      titleOd: quiz.titleOd,
      className: cls?.nameEn || "",
      subjectName: sub?.nameEn || "",
      chapterName: ch?.nameEn || "",
      instructions: quiz.instructionsEn,
      durationMinutes: quiz.durationSeconds ? Math.round(quiz.durationSeconds / 60) : null,
      totalMarks: quiz.totalMarks,
      answerKey,
      questions: qDocs.map((q) => ({
        order: q.order,
        textEn: q.textEn,
        textOd: q.textOd,
        options: q.options,
        correctIndex: q.correctIndex,
        marks: q.marks,
      })),
    });

    const filename = `${quiz.titleEn.replace(/[^a-zA-Z0-9_-]/g, "_")}_v${quiz.version}${answerKey ? "_AnswerKey" : ""}.pdf`;
    return new NextResponse(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
