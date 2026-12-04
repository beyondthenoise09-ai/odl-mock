import fs from "fs/promises";
import path from "path";
import fontkit from "@pdf-lib/fontkit";
import type { PDFDocument, PDFFont } from "pdf-lib";

let regularFontCache: Uint8Array | null = null;
let boldFontCache: Uint8Array | null = null;

export async function loadOriyaFontBytes(): Promise<{
  regular: Uint8Array;
  bold: Uint8Array;
}> {
  if (!regularFontCache) {
    const regPath = path.join(process.cwd(), "public", "fonts", "NotoSansOriya-Regular.ttf");
    regularFontCache = new Uint8Array(await fs.readFile(regPath));
  }
  if (!boldFontCache) {
    const boldPath = path.join(process.cwd(), "public", "fonts", "NotoSansOriya-Bold.ttf");
    boldFontCache = new Uint8Array(await fs.readFile(boldPath));
  }
  return { regular: regularFontCache, bold: boldFontCache };
}

export async function embedOriyaFonts(pdfDoc: PDFDocument): Promise<{
  oriyaRegular: PDFFont;
  oriyaBold: PDFFont;
}> {
  pdfDoc.registerFontkit(fontkit);
  const { regular, bold } = await loadOriyaFontBytes();
  const oriyaRegular = await pdfDoc.embedFont(regular, { subset: true });
  const oriyaBold = await pdfDoc.embedFont(bold, { subset: true });
  return { oriyaRegular, oriyaBold };
}
