import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

export async function applyPdfWatermark(
  pdfBytes: Uint8Array | Buffer,
  watermarkLabel: string
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();

  for (const page of pages) {
    const { width, height } = page.getSize();
    const textSize = Math.max(11, Math.min(22, Math.floor(width / 32)));

    // Diagonal center watermark
    page.drawText(watermarkLabel, {
      x: width * 0.14,
      y: height * 0.48,
      size: textSize,
      font,
      color: rgb(0.15, 0.39, 0.92),
      opacity: 0.14,
      rotate: degrees(32),
    });

    // Subtle footer watermark
    page.drawText(watermarkLabel, {
      x: 24,
      y: 14,
      size: 8,
      font,
      color: rgb(0.39, 0.45, 0.55),
      opacity: 0.55,
    });
  }

  return pdfDoc.save();
}
