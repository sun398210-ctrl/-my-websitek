import { PDFDocument } from "pdf-lib";
import { loadPdfJsDocument } from "./pdfjs-loader";
import { readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";
import {
  runQpdfDecryptOffThread,
  runQpdfEncryptOffThread,
} from "./workers/pdf-worker-client";

export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrinting?: boolean;
  allowCopying?: boolean;
  allowModifying?: boolean;
  allowAnnotating?: boolean;
}

export async function protectPdfFile(
  file: File,
  options: ProtectPdfOptions,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  const userPassword = options.userPassword?.trim() ?? "";
  if (!userPassword) {
    throw new Error("Please enter a password to protect this PDF.");
  }

  throwIfAborted(signal);
  onProgress?.(15, "Validating PDF file...");
  const buffer = await readValidPdfBuffer(file);
  const inputBytes = new Uint8Array(buffer);

  // Refuse double-encryption if the source PDF is already password-protected
  try {
    await PDFDocument.load(buffer);
  } catch (probeErr) {
    const msg = probeErr instanceof Error ? probeErr.message : String(probeErr);
    if (/encrypt/i.test(msg)) {
      throw new Error(
        "This PDF is already password-encrypted. Unlock it first using Unlock PDF before applying a new password."
      );
    }
  }

  onProgress?.(45, "Encrypting PDF with 256-bit AES protection...");
  const rawOwner = options.ownerPassword?.trim();
  const ownerPassword =
    rawOwner && rawOwner !== userPassword ? rawOwner : `${userPassword}-owner`;

  const aesBytes = await runQpdfEncryptOffThread(
    inputBytes,
    {
      userPassword,
      ownerPassword,
      allowPrinting: options.allowPrinting ?? true,
      allowCopying: options.allowCopying ?? false,
      allowModifying: options.allowModifying ?? false,
      allowAnnotating: options.allowAnnotating ?? false,
    },
    signal
  );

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
        ownerPassword,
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

export async function unlockPdfFile(
  file: File,
  options: UnlockPdfOptions,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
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

  throwIfAborted(signal);
  onProgress?.(12, "Verifying password and PDF header...");
  const buffer = await readValidPdfBuffer(file);
  const inputBytes = new Uint8Array(buffer);

  // Check encryption status cleanly without triggering encrypted-object parse noise
  let isEncryptedPdf = false;
  try {
    await PDFDocument.load(buffer);
    isEncryptedPdf = false;
  } catch (probeErr) {
    const msg = probeErr instanceof Error ? probeErr.message : String(probeErr);
    if (/encrypt/i.test(msg)) {
      isEncryptedPdf = true;
    } else {
      const head = new TextDecoder("latin1").decode(
        inputBytes.subarray(0, Math.min(inputBytes.byteLength, 16384))
      );
      const tail = new TextDecoder("latin1").decode(
        inputBytes.subarray(Math.max(0, inputBytes.byteLength - 4096))
      );
      isEncryptedPdf = head.includes("/Encrypt") || tail.includes("/Encrypt");
    }
  }

  if (!isEncryptedPdf) {
    throw new Error("This PDF is not password-protected or encrypted.");
  }

  // Validate open password via PDF.js first for fast crystal-clear error on user-locked PDFs
  const verifiedPdf = await loadPdfJsDocument(buffer, { password });
  const totalPages = verifiedPdf.numPages;
  await verifiedPdf.destroy();

  throwIfAborted(signal);
  onProgress?.(48, "Decrypting PDF losslessly via QPDF WebAssembly...");
  const qpdfDec = await runQpdfDecryptOffThread(inputBytes, password, signal);

  if (qpdfDec.status === "wrong_password") {
    throw new Error(
      "Incorrect password provided for this encrypted PDF (the owner permissions password does not match). Please verify the password and try again."
    );
  }

  if (qpdfDec.status === "error") {
    throw new Error(
      `Could not decrypt this PDF cleanly (${qpdfDec.reason}). Verify the file is not corrupted and your password is valid.`
    );
  }

  const blob = new Blob([qpdfDec.bytes.slice()], { type: "application/pdf" });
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
