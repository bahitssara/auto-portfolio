import "server-only";

import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import { ResumeError } from "./errors";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const MAX_PAGES = 15;
const MAX_CHARS = 60_000;

const startsWith = (bytes: Uint8Array, signature: number[]) => signature.every((byte, index) => bytes[index] === byte);

/** Decides from the file's own bytes, never from its name or the type the browser claims. */
function detectKind(bytes: Uint8Array) {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return "pdf"; // %PDF-
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return "docx"; // a zip. Mammoth confirms it is a Word document.
  return null;
}

function tidy(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00a0\t]+/g, " ")
    .replace(/[ ]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function pdfText(bytes: Uint8Array) {
  try {
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    if (pdf.numPages > MAX_PAGES) throw new ResumeError(`That PDF has ${pdf.numPages} pages. Resume import handles up to ${MAX_PAGES}.`);
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  } catch (error) {
    if (error instanceof ResumeError) throw error;
    throw new ResumeError("Couldn't read that PDF. It may be damaged or password-protected.");
  }
}

async function docxText(bytes: Uint8Array) {
  try {
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return value;
  } catch {
    throw new ResumeError("That file isn't a readable Word (.docx) document.");
  }
}

export async function extractResumeText(bytes: Uint8Array) {
  if (bytes.length === 0) throw new ResumeError("That file is empty.");
  if (bytes.length > MAX_RESUME_BYTES) throw new ResumeError("That file is larger than 5 MB.", 413);

  const kind = detectKind(bytes);
  if (!kind) throw new ResumeError("Upload a PDF or a Word (.docx) file.", 415);

  const text = tidy(kind === "pdf" ? await pdfText(bytes) : await docxText(bytes));
  if (!text) throw new ResumeError("No text found in that file. Scanned or image-only resumes aren't supported.");
  // Cutting a resume short would silently lose jobs, so refuse instead.
  if (text.length > MAX_CHARS) throw new ResumeError("That document is too long to be a resume.");

  return { kind, text };
}
