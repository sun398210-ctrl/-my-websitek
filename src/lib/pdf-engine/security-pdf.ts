import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { canvasToBlob, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting?: boolean;
  allowCopying?: boolean;
  allowModifying?: boolean;
  allowAnnotating?: boolean;
}

async function tryEncryptWithQpdfWasm(
  inputBytes: Uint8Array,
  userPassword: string,
  options: ProtectPdfOptions
): Promise<Uint8Array | null> {
  try {
    const qpdfModule = (await import("@neslinesli93/qpdf-wasm")).default;
    const qpdf = await qpdfModule({
      locateFile: () =>
        typeof window !== "undefined"
          ? "/qpdf.wasm"
          : `${process.cwd()}/public/qpdf.wasm`,
    });

    const rawOwner = options.ownerPassword?.trim();
    const ownerPw =
      rawOwner && rawOwner !== userPassword ? rawOwner : `${userPassword}-owner`;
    const allowPrint = (options.allowPrinting ?? true) ? "--print=full" : "--print=none";
    const allowExtract = (options.allowCopying ?? false) ? "--extract=y" : "--extract=n";
    const allowModify = (options.allowModifying ?? false) ? "--modify=all" : "--modify=none";

    const inPath = "/protect-in.pdf";
    const outPath = "/protect-out.pdf";
    const fsAny = qpdf.FS as unknown as {
      writeFile: (path: string, data: Uint8Array) => void;
      readFile: (path: string) => Uint8Array;
      unlink?: (path: string) => void;
    };
    fsAny.writeFile(inPath, inputBytes);

    const exitCode = qpdf.callMain([
      "--encrypt",
      userPassword,
      ownerPw,
      "256",
      allowPrint,
      allowExtract,
      allowModify,
      "--",
      inPath,
      outPath,
    ]);
    if (exitCode !== 0) {
      return null;
    }
    const out = fsAny.readFile(outPath);
    try {
      fsAny.unlink?.(inPath);
      fsAny.unlink?.(outPath);
    } catch {
      // Ignore cleanup failures inside Emscripten memory FS
    }
    return out && out.byteLength > 0 ? out : null;
  } catch {
    return null;
  }
}

export async function protectPdfFile(
  file: File,
  options: ProtectPdfOptions,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  const userPassword = options.userPassword?.trim() ?? "";
  if (!userPassword) {
    throw new Error("Please enter a password to protect this PDF.");
  }

  onProgress?.(15, "Validating PDF file...");
  const buffer = await readValidPdfBuffer(file);
  const inputBytes = new Uint8Array(buffer);

  // Verify input isn't already password-encrypted before re-encrypting
  try {
    const probeDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    if (probeDoc.isEncrypted) {
      throw new Error(
        "This PDF is already password-encrypted. Unlock it first using Unlock PDF before applying a new password."
      );
    }
  } catch (probeErr) {
    if (probeErr instanceof Error && /already password-encrypted/i.test(probeErr.message)) {
      throw probeErr;
    }
  }

  onProgress?.(45, "Encrypting PDF with 256-bit AES protection...");
  const aesBytes = await tryEncryptWithQpdfWasm(inputBytes, userPassword, options);

  let encryptedBytes: Uint8Array;
  let encryptionLabel = "AES-256 (QPDF)";

  if (aesBytes) {
    encryptedBytes = aesBytes;
  } else {
    encryptionLabel = "RC4 128-bit";
    onProgress?.(55, "Applying fallback RC4 128-bit PDF encryption...");
    const { encryptPDF } = await import("@pdfsmaller/pdf-encrypt-lite");

    try {
      encryptedBytes = await encryptPDF(inputBytes, userPassword, {
        ownerPassword: options.ownerPassword?.trim() || `${userPassword}-owner`,
        allowPrinting: options.allowPrinting ?? true,
        allowCopying: options.allowCopying ?? false,
        allowModifying: options.allowModifying ?? false,
        allowAnnotating: options.allowAnnotating ?? false,
        allowFillingForms: true,
        allowExtraction: options.allowCopying ?? false,
        allowAssembly: options.allowModifying ?? false,
        allowHighQualityPrint: options.allowPrinting ?? true,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/already.*encrypt/i.test(msg)) {
        throw new Error(
          "This PDF is already password-encrypted. Unlock it first using Unlock PDF before applying a new password."
        );
      }
      throw new Error(`PDF encryption failed: ${msg}`);
    }
  }

  const blob = new Blob([encryptedBytes.slice()], { type: "application/pdf" });
  onProgress?.(100, "PDF encrypted successfully");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-protected.pdf`,
    summary: `Encrypted "${file.name}" with ${encryptionLabel} password protection locally in your browser.`,
    stats: [
      { label: "Encryption", value: encryptionLabel },
      { label: "Printing", value: (options.allowPrinting ?? true) ? "Allowed" : "Restricted" },
      { label: "Copying", value: (options.allowCopying ?? false) ? "Allowed" : "Restricted" },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}

export interface UnlockPdfOptions {
  password: string;
  authorizedConfirmed: boolean;
}

async function tryDecryptWithQpdfWasm(
  inputBytes: Uint8Array,
  password: string
): Promise<Uint8Array | null> {
  try {
    const qpdfModule = (await import("@neslinesli93/qpdf-wasm")).default;
    const qpdf = await qpdfModule({
      locateFile: () =>
        typeof window !== "undefined"
          ? "/qpdf.wasm"
          : `${process.cwd()}/public/qpdf.wasm`,
    });

    const inPath = "/locked.pdf";
    const outPath = "/unlocked.pdf";
    const fsAny = qpdf.FS as unknown as {
      writeFile: (path: string, data: Uint8Array) => void;
      readFile: (path: string) => Uint8Array;
      unlink?: (path: string) => void;
    };
    fsAny.writeFile(inPath, inputBytes);

    const exitCode = qpdf.callMain([
      `--password=${password}`,
      "--decrypt",
      inPath,
      outPath,
    ]);
    if (exitCode !== 0) {
      return null;
    }
    const out = fsAny.readFile(outPath);
    try {
      fsAny.unlink?.(inPath);
      fsAny.unlink?.(outPath);
    } catch {
      // Ignore cleanup errors in virtual Emscripten FS
    }
    return out && out.byteLength > 0 ? out : null;
  } catch {
    return null;
  }
}

export async function unlockPdfFile(
  file: File,
  options: UnlockPdfOptions,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  if (!options.authorizedConfirmed) {
    throw new Error(
      "You must confirm that you are the owner or hold legal authorization to unlock this PDF."
    );
  }
  const password = options.password ?? "";
  if (!password) {
    throw new Error(
      "Please enter the document's valid password. Unlock PDF requires authorization and does not crack unknown passwords."
    );
  }

  onProgress?.(12, "Verifying password and PDF header...");
  const buffer = await readValidPdfBuffer(file);
  const inputBytes = new Uint8Array(buffer);

  // First validate password with pdf.js so wrong passwords always return a crystal-clear error
  const verifiedPdf = await loadPdfJsDocument(buffer, { password });
  const totalPages = verifiedPdf.numPages;

  onProgress?.(45, "Decrypting PDF losslessly via QPDF WebAssembly...");
  const qpdfResult = await tryDecryptWithQpdfWasm(inputBytes, password);

  if (qpdfResult) {
    await verifiedPdf.destroy();
    const blob = new Blob([qpdfResult.slice()], { type: "application/pdf" });
    onProgress?.(100, "Unlocked losslessly");

    return {
      primaryBlob: blob,
      primaryFilename: `${stripExtension(file.name)}-unlocked.pdf`,
      summary: `Losslessly removed password protection across all ${totalPages} page(s) using QPDF WebAssembly.`,
      stats: [
        { label: "Method", value: "Lossless QPDF" },
        { label: "Pages", value: String(totalPages) },
        { label: "Output Size", value: formatBytes(blob.size) },
      ],
    };
  }

  // Fallback in browser if WASM blocked: render decrypted pages via verified pdf.js instance
  if (typeof document === "undefined") {
    await verifiedPdf.destroy();
    throw new Error("QPDF decryption failed in non-browser context.");
  }

  onProgress?.(60, "Rebuilding unlocked PDF pages...");
  const rebuilt = await PDFDocument.create();
  rebuilt.setCreator("PDF-Converter7");

  for (let p = 1; p <= totalPages; p++) {
    const pct = 60 + Math.round((p / totalPages) * 32);
    onProgress?.(pct, `Decrypting page ${p} of ${totalPages}...`);

    const page = await verifiedPdf.getPage(p);
    const baseVp = page.getViewport({ scale: 1 });
    const renderVp = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(renderVp.width));
    canvas.height = Math.max(1, Math.floor(renderVp.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to initialize 2D canvas.");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({
      canvas,
      canvasContext: ctx,
      viewport: renderVp,
      background: "rgb(255,255,255)",
    }).promise;

    const jpgBlob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await rebuilt.embedJpg(jpgBytes);
    const outPage = rebuilt.addPage([baseVp.width, baseVp.height]);
    outPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: baseVp.width,
      height: baseVp.height,
    });
    canvas.width = 0;
    canvas.height = 0;
  }

  await verifiedPdf.destroy();
  const bytes = await rebuilt.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Unlocked PDF ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-unlocked.pdf`,
    summary: `Unlocked ${totalPages} page(s) cleanly inside your browser.`,
    stats: [
      { label: "Pages", value: String(totalPages) },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}
