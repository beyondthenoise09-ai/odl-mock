import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { embedOriyaFonts } from "./fonts";
import type { QuestionOption } from "@/lib/db/types";

export interface QuestionPaperInput {
  titleEn: string;
  titleOd: string;
  className: string;
  subjectName: string;
  chapterName: string;
  instructions: string;
  durationMinutes: number | null;
  totalMarks: number;
  answerKey: boolean;
  questions: Array<{
    order: number;
    textEn: string;
    textOd: string;
    options: QuestionOption[];
    correctIndex: number;
    marks: number;
  }>;
}

function hasOriyaChars(text: string): boolean {
  return /[\u0B00-\u0B7F]/.test(text);
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const cleaned = text.replace(/\r/g, "").trim();
  if (!cleaned) return [];
  const paragraphs = cleaned.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      let width = 0;
      try {
        width = font.widthOfTextAtSize(candidate, size);
      } catch {
        width = candidate.length * size * 0.55;
      }
      if (width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export async function generateQuestionPaperPdf(input: QuestionPaperInput): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const latinRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const latinBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const { oriyaRegular, oriyaBold } = await embedOriyaFonts(pdfDoc);

  const A4_WIDTH = 595.28;
  const A4_HEIGHT = 841.89;
  const MARGIN = 44;
  const CONTENT_WIDTH = A4_WIDTH - MARGIN * 2;

  let page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  let y = A4_HEIGHT - MARGIN;

  const pickFont = (text: string, bold = false) => {
    if (hasOriyaChars(text)) return bold ? oriyaBold : oriyaRegular;
    return bold ? latinBold : latinRegular;
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < MARGIN + 24) {
      page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      y = A4_HEIGHT - MARGIN;
    }
  };

  const drawTextLines = (
    text: string,
    opts: { size: number; bold?: boolean; color?: ReturnType<typeof rgb>; indent?: number; lineGap?: number }
  ) => {
    if (!text.trim()) return;
    const font = pickFont(text, opts.bold);
    const indent = opts.indent ?? 0;
    const lines = wrapText(text, font, opts.size, CONTENT_WIDTH - indent);
    const lineHeight = opts.size + (opts.lineGap ?? 5);

    for (const line of lines) {
      ensureSpace(lineHeight);
      try {
        page.drawText(line, {
          x: MARGIN + indent,
          y,
          size: opts.size,
          font,
          color: opts.color ?? rgb(0.09, 0.13, 0.2),
        });
      } catch {
        // Fallback if mixed glyph cannot be encoded by selected font
        const fallbackFont = opts.bold ? oriyaBold : oriyaRegular;
        page.drawText(line, {
          x: MARGIN + indent,
          y,
          size: opts.size,
          font: fallbackFont,
          color: opts.color ?? rgb(0.09, 0.13, 0.2),
        });
      }
      y -= lineHeight;
    }
  };

  // Header Banner
  page.drawRectangle({
    x: MARGIN,
    y: y - 48,
    width: CONTENT_WIDTH,
    height: 54,
    color: rgb(0.06, 0.11, 0.23),
  });
  page.drawText("ODL MOCK  |  ODISHA LEARNERS", {
    x: MARGIN + 14,
    y: y - 20,
    size: 13,
    font: latinBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("Your Board Exam. Before the Board Exam.", {
    x: MARGIN + 14,
    y: y - 37,
    size: 9,
    font: latinRegular,
    color: rgb(0.75, 0.85, 1),
  });
  y -= 68;

  drawTextLines(input.titleEn, { size: 15, bold: true, color: rgb(0.06, 0.11, 0.23) });
  if (input.titleOd && input.titleOd !== input.titleEn) {
    drawTextLines(input.titleOd, { size: 13, bold: true, color: rgb(0.15, 0.39, 0.92) });
  }
  y -= 4;

  const metaLine = [
    input.className ? `Class: ${input.className}` : "",
    input.subjectName ? `Subject: ${input.subjectName}` : "",
    input.chapterName ? `Chapter: ${input.chapterName}` : "",
    input.durationMinutes ? `Time: ${input.durationMinutes} min` : "",
    `Total Marks: ${input.totalMarks}`,
  ]
    .filter(Boolean)
    .join("  |  ");

  drawTextLines(metaLine, { size: 9.5, color: rgb(0.39, 0.45, 0.55) });
  y -= 6;

  if (input.instructions) {
    drawTextLines(`Instructions: ${input.instructions}`, { size: 9.5, color: rgb(0.2, 0.25, 0.33) });
    y -= 6;
  }

  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: A4_WIDTH - MARGIN, y },
    thickness: 1,
    color: rgb(0.89, 0.91, 0.94),
  });
  y -= 14;

  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  for (const q of input.questions) {
    ensureSpace(64);
    drawTextLines(`Q${q.order}. ${q.textEn} (${q.marks} Marks)`, { size: 10.5, bold: true });
    if (q.textOd && q.textOd !== q.textEn) {
      drawTextLines(q.textOd, { size: 10.5, indent: 14, color: rgb(0.15, 0.22, 0.35) });
    }
    y -= 2;

    q.options.forEach((opt, idx) => {
      const letter = LETTERS[idx] || String(idx + 1);
      const label = opt.labelOd && opt.labelOd !== opt.labelEn
        ? `(${letter}) ${opt.labelEn} / ${opt.labelOd}`
        : `(${letter}) ${opt.labelEn || opt.labelOd}`;
      drawTextLines(label, { size: 9.5, indent: 18 });
    });
    y -= 8;
  }

  // Answer Key ONLY if explicitly enabled
  if (input.answerKey) {
    page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    y = A4_HEIGHT - MARGIN;
    drawTextLines("ANSWER KEY", { size: 14, bold: true, color: rgb(0.06, 0.11, 0.23) });
    y -= 8;
    for (const q of input.questions) {
      const letter = LETTERS[q.correctIndex] || String(q.correctIndex + 1);
      drawTextLines(`Q${q.order}: (${letter})`, { size: 10, indent: 8 });
    }
  }

  // Page numbers
  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    p.drawText(`Page ${idx + 1} of ${pages.length}  •  ODL MOCK`, {
      x: MARGIN,
      y: 20,
      size: 8.5,
      font: latinRegular,
      color: rgb(0.45, 0.5, 0.6),
    });
  });

  return pdfDoc.save();
}
