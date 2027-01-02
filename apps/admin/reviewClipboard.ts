import { extractionPrompt } from "./extraction";

export type Attachment = { title: string; blob: Blob };
type Pdf = typeof import("pdfjs-dist");
const assets = "/pdfjs/";
let loading: Promise<Pdf> | undefined;

function loadPdf() {
  if (!loading) {
    loading = new Promise<Pdf>((resolve, reject) => {
      const tag = document.createElement("script");
      tag.type = "module";
      tag.src = assets + "build/pdf.min.mjs";
      tag.onload = () => {
        const pdf = (globalThis as typeof globalThis & { pdfjsLib?: Pdf })
          .pdfjsLib;
        if (!pdf) return reject(new Error("PDF renderer unavailable"));
        pdf.GlobalWorkerOptions.workerSrc = assets + "build/pdf.worker.min.mjs";
        resolve(pdf);
      };
      tag.onerror = () => reject(new Error("PDF renderer unavailable"));
      document.head.append(tag);
    }).catch((error) => {
      loading = undefined;
      throw error;
    });
  }
  return loading;
}

function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("No canvas");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return ctx;
}

function fit(width: number, height: number) {
  const scale = Math.min(1560 / width, 1840 / height);
  if (!Number.isFinite(scale) || scale <= 0) throw new Error("Invalid size");
  return scale;
}

type Page = { title: string; canvas: HTMLCanvasElement };
export class CopyProblem extends Error {}
const maxPages = 16;
function checkSize(count: number) {
  if (count > maxPages)
    throw new CopyProblem(
      "This submission exceeds 16 pages. Nothing was copied.",
    );
}

async function renderPdf(file: Attachment, pages: Page[], signal: AbortSignal) {
  const pdf = await loadPdf();
  signal.throwIfAborted();
  const task = pdf.getDocument({
    data: await file.blob.arrayBuffer(),
    cMapUrl: assets + "cmaps/",
    standardFontDataUrl: assets + "standard_fonts/",
    wasmUrl: assets + "wasm/",
    iccUrl: assets + "iccs/",
    stopAtErrors: true,
  });
  const stop = () => void task.destroy();
  signal.addEventListener("abort", stop, { once: true });
  try {
    const doc = await task.promise;
    checkSize(pages.length + doc.numPages);
    for (let n = 1; n <= doc.numPages; n++) {
      signal.throwIfAborted();
      const page = await doc.getPage(n);
      const { width, height } = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: fit(width, height) });
      const { canvas } = surface(viewport.width, viewport.height);
      await page.render({ canvas, viewport }).promise;
      pages.push({
        title: file.title + " · Page " + n + " of " + doc.numPages,
        canvas,
      });
      page.cleanup();
    }
  } finally {
    signal.removeEventListener("abort", stop);
    if (!signal.aborted) await task.destroy();
  }
}

// Keep the instructions legible when a chat client scales the whole sheet down.
function compose(pages: Page[]) {
  const columns = Math.ceil(Math.sqrt(pages.length));
  const cell = 1600;
  const width = Math.max(2200, cell * columns);
  const size = Math.max(36, Math.round(width / 100));
  const font = size + "px monospace";
  const measure = surface(1, 1);
  measure.font = font;
  const lines: string[] = [];
  // Collapse only indentation in the JSON template, preserving every field.
  for (const paragraph of extractionPrompt
    .replace(/\n +/g, " ")
    .replace(/\n}/g, " }")
    .split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? line + " " + word : word;
      if (measure.measureText(next).width > width - 96) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  const lineHeight = Math.ceil(size * 1.25);
  const header = lines.length * lineHeight + 72;
  const rows = Array.from(
    { length: Math.ceil(pages.length / columns) },
    (_, i) =>
      Math.max(
        ...pages
          .slice(i * columns, (i + 1) * columns)
          .map((p) => p.canvas.height),
      ) + 112,
  );
  const height = header + rows.reduce((a, b) => a + b, 0);
  // Bound clipboard memory even for unusually long submissions.
  const scale = Math.min(
    1,
    Math.sqrt(24000000 / (width * height)),
    8192 / height,
  );
  const ctx = surface(width * scale, height * scale);
  ctx.scale(scale, scale);
  ctx.font = font;
  ctx.fillStyle = "#142b43";
  lines.forEach((line, i) =>
    ctx.fillText(line, 48, 24 + size + i * lineHeight),
  );
  let y = header;
  for (const [i, page] of pages.entries()) {
    const x = (i % columns) * cell + (width - columns * cell) / 2;
    ctx.fillStyle = "#173553";
    ctx.fillRect(x + 12, y, cell - 24, 72);
    ctx.fillStyle = "white";
    ctx.font = "bold 38px sans-serif";
    ctx.fillText(page.title, x + 36, y + 50, cell - 72);
    ctx.drawImage(page.canvas, x + (cell - page.canvas.width) / 2, y + 84);
    if ((i + 1) % columns === 0) y += rows[Math.floor(i / columns)];
  }
  return new Promise<Blob>((resolve, reject) => {
    ctx.canvas.toBlob((blob) => {
      ctx.canvas.width = 0;
      if (blob) resolve(blob);
      else reject(new Error("Image encoding failed"));
    }, "image/png");
  });
}

export async function makeSheet(files: Attachment[], signal: AbortSignal) {
  const pages: Page[] = [];
  try {
    checkSize(files.length);
    for (const file of files) {
      signal.throwIfAborted();
      try {
        if (file.blob.type === "application/pdf") {
          await renderPdf(file, pages, signal);
        } else {
          checkSize(pages.length + 1);
          const img = await createImageBitmap(file.blob);
          try {
            const ratio = fit(img.width, img.height);
            const ctx = surface(img.width * ratio, img.height * ratio);
            ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height);
            pages.push({ title: file.title, canvas: ctx.canvas });
          } finally {
            img.close();
          }
        }
      } catch (error) {
        if (error instanceof CopyProblem) throw error;
        throw new CopyProblem(
          "Couldn’t read " +
            file.title +
            ". Check the file and retry. Nothing was copied.",
        );
      }
    }
    signal.throwIfAborted();
    const image = await compose(pages);
    signal.throwIfAborted();
    return { image, count: pages.length };
  } finally {
    for (const page of pages) page.canvas.width = 0;
  }
}
