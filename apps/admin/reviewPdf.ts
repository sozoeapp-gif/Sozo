import {
  degrees,
  PageSizes,
  PDFDocument,
  type PDFFont,
  rgb,
  StandardFonts,
} from "pdf-lib/dist/pdf-lib.esm.js";
import { extractionPrompt } from "./extraction";
import type { Attachment } from "./reviewClipboard";

const ink = rgb(0.09, 0.21, 0.33);
const [short, long] = PageSizes.A4;

async function promptPage(pdf: PDFDocument) {
  const prose = await pdf.embedFont(StandardFonts.Helvetica);
  const code = await pdf.embedFont(StandardFonts.Courier);
  const margin = 40;
  const width = short - margin * 2;
  const schemaStart = extractionPrompt.indexOf("{");
  const instructions = extractionPrompt.slice(0, schemaStart).trimEnd();
  const schema = extractionPrompt.slice(schemaStart);
  const lines = [];
  for (const paragraph of instructions.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? line + " " + word : word;
      if (prose.widthOfTextAtSize(next, 12) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line, "");
  }
  // Grow the first page with the shared template rather than clipping new fields.
  const codeHeight = schema.split("\n").length * 16 + 32;
  const height = Math.max(long, margin * 2 + lines.length * 17 + codeHeight);
  const page = pdf.addPage([short, height]);
  page.drawText(lines.join("\n"), {
    font: prose,
    size: 12,
    lineHeight: 17,
    color: ink,
    x: margin,
    y: height - margin - 12,
  });
  const top = height - margin - lines.length * 17;
  page.drawRectangle({
    x: margin,
    y: top - codeHeight,
    width,
    height: codeHeight,
    color: rgb(0.955, 0.97, 0.985),
  });
  page.drawText(schema, {
    font: code,
    size: 12,
    lineHeight: 16,
    color: ink,
    x: margin + 16,
    y: top - 28,
  });
}

function documentPage(
  pdf: PDFDocument,
  font: PDFFont,
  label: string,
  width: number,
  height: number,
) {
  if (!(width > 0 && height > 0))
    throw new Error("Invalid document dimensions");
  const page = pdf.addPage(width > height ? [long, short] : [short, long]);
  const margin = 24;
  const availableWidth = page.getWidth() - 2 * margin;
  const availableHeight = page.getHeight() - 60 - margin;
  const size = Math.min(14, availableWidth / font.widthOfTextAtSize(label, 1));
  page.drawText(label, {
    x: margin,
    y: page.getHeight() - 33,
    size,
    font,
    color: ink,
  });
  page.drawLine({
    start: { x: margin, y: page.getHeight() - 45 },
    end: { x: page.getWidth() - margin, y: page.getHeight() - 45 },
    thickness: 0.8,
    color: rgb(0.85, 0.89, 0.93),
  });
  const scale = Math.min(availableWidth / width, availableHeight / height);
  return {
    page,
    scale,
    x: margin + (availableWidth - width * scale) / 2,
    y: margin + (availableHeight - height * scale) / 2,
  };
}

async function appendPdf(
  pdf: PDFDocument,
  font: PDFFont,
  title: string,
  bytes: ArrayBuffer,
  signal: AbortSignal,
) {
  const source = await PDFDocument.load(bytes);
  const pages = source.getPages();
  if (!pages.length) throw new Error("Empty document");
  // Preserve filled-in form values as part of the visible page content.
  if (source.catalog.AcroForm()) source.getForm().flatten();
  const boxes = pages.map((page) => {
    if (!page.node.Contents()) page.pushOperators();
    const { x, y, width, height } = page.getCropBox();
    return { left: x, bottom: y, right: x + width, top: y + height };
  });
  // Embed vector content, sharing resources across pages. PDF /Rotate is
  // clockwise and must be reapplied when drawing a page as a form XObject.
  const embedded = await pdf.embedPages(pages, boxes);
  for (const [i, item] of embedded.entries()) {
    signal.throwIfAborted();
    await item.embed();
    const angle = ((pages[i].getRotation().angle % 360) + 360) % 360;
    const swap = angle === 90 || angle === 270;
    const width = swap ? item.height : item.width;
    const height = swap ? item.width : item.height;
    const { page, scale, x, y } = documentPage(
      pdf,
      font,
      title + " · Page " + (i + 1) + " of " + pages.length,
      width,
      height,
    );
    page.drawPage(item, {
      x: x + (angle === 180 || angle === 270 ? width * scale : 0),
      y: y + (angle === 90 || angle === 180 ? height * scale : 0),
      xScale: scale,
      yScale: scale,
      rotate: degrees(-angle),
    });
  }
}

export async function createReviewPdf(
  files: Attachment[],
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  await promptPage(pdf);
  for (const { title, blob } of files) {
    signal.throwIfAborted();
    try {
      const bytes = await blob.arrayBuffer();
      if (blob.type === "application/pdf") {
        await appendPdf(pdf, font, title, bytes, signal);
      } else {
        // Place the original pixels at print scale without resizing a preview.
        const image =
          blob.type === "image/jpeg"
            ? await pdf.embedJpg(bytes)
            : await pdf.embedPng(bytes);
        const { page, scale, x, y } = documentPage(
          pdf,
          font,
          title + " · Page 1 of 1",
          image.width,
          image.height,
        );
        page.drawImage(image, { x, y, ...image.scale(scale) });
      }
    } catch {
      signal.throwIfAborted();
      const problem = new Error(
        "Couldn’t generate the PDF for " +
          title +
          ". Check that the original opens and isn’t password-protected, then try again.",
      );
      problem.name = "DocumentExportError";
      throw problem;
    }
  }
  signal.throwIfAborted();
  const bytes = await pdf.save();
  return new Blob([bytes.slice()], {
    type: "application/pdf",
  });
}
