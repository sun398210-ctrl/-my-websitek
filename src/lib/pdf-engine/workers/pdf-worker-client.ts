import {
  runQpdfDecryptDetailed,
  runQpdfEncrypt,
  runQpdfOptimize,
  type QpdfDecryptResult,
  type QpdfEncryptParams,
} from "../qpdf-runner";
import { OperationCancelledError, throwIfAborted } from "../types";
import type { PdfWorkerRequest, PdfWorkerResponse } from "./pdf.worker";

function canUseWebWorker(): boolean {
  return typeof window !== "undefined" && typeof Worker !== "undefined";
}

function executeInDedicatedWorker(
  buildMsg: (id: string) => { msg: PdfWorkerRequest; transfer: Transferable[] },
  signal?: AbortSignal
): Promise<PdfWorkerResponse> {
  return new Promise((resolve, reject) => {
    throwIfAborted(signal);

    let worker: Worker;
    try {
      worker = new Worker(new URL("./pdf.worker.ts", import.meta.url), {
        type: "module",
      });
    } catch (err) {
      reject(err);
      return;
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const cleanup = () => {
      signal?.removeEventListener("abort", onAbort);
      worker.terminate();
    };

    const onAbort = () => {
      cleanup();
      reject(new OperationCancelledError());
    };

    signal?.addEventListener("abort", onAbort, { once: true });

    worker.onmessage = (event: MessageEvent<PdfWorkerResponse>) => {
      const data = event.data;
      if (data.id !== id) return;
      cleanup();
      resolve(data);
    };

    worker.onerror = (err) => {
      cleanup();
      reject(new Error(err.message || "PDF background worker error."));
    };

    const { msg, transfer } = buildMsg(id);
    worker.postMessage(msg, transfer);
  });
}

export async function runQpdfEncryptOffThread(
  inputBytes: Uint8Array,
  params: QpdfEncryptParams,
  signal?: AbortSignal
): Promise<Uint8Array | null> {
  throwIfAborted(signal);
  if (canUseWebWorker()) {
    try {
      const copy = inputBytes.slice().buffer;
      const res = await executeInDedicatedWorker(
        (id) => ({
          msg: { id, type: "qpdf-encrypt", bytes: copy, params },
          transfer: [copy],
        }),
        signal
      );
      if (res.ok) return res.bytes ? new Uint8Array(res.bytes) : null;
    } catch (err) {
      if (err instanceof OperationCancelledError) throw err;
    }
  }
  return runQpdfEncrypt(inputBytes, params);
}

export async function runQpdfDecryptOffThread(
  inputBytes: Uint8Array,
  password: string,
  signal?: AbortSignal
): Promise<QpdfDecryptResult> {
  throwIfAborted(signal);
  if (canUseWebWorker()) {
    try {
      const copy = inputBytes.slice().buffer;
      const res = await executeInDedicatedWorker(
        (id) => ({
          msg: { id, type: "qpdf-decrypt", bytes: copy, password },
          transfer: [copy],
        }),
        signal
      );
      if (res.ok) {
        if (res.decryptStatus === "ok" && res.bytes) {
          return { status: "ok", bytes: new Uint8Array(res.bytes) };
        }
        if (res.decryptStatus === "wrong_password") {
          return { status: "wrong_password" };
        }
        return {
          status: "error",
          reason: res.reason || "QPDF decryption failed.",
        };
      }
    } catch (err) {
      if (err instanceof OperationCancelledError) throw err;
    }
  }
  return runQpdfDecryptDetailed(inputBytes, password);
}

export async function runQpdfOptimizeOffThread(
  inputBytes: Uint8Array,
  options: {
    coalesce?: boolean;
    linearize?: boolean;
    externalizeInlineImages?: boolean;
  } = {},
  signal?: AbortSignal
): Promise<Uint8Array | null> {
  throwIfAborted(signal);
  if (canUseWebWorker()) {
    try {
      const copy = inputBytes.slice().buffer;
      const res = await executeInDedicatedWorker(
        (id) => ({
          msg: { id, type: "qpdf-optimize", bytes: copy, options },
          transfer: [copy],
        }),
        signal
      );
      if (res.ok) return res.bytes ? new Uint8Array(res.bytes) : null;
    } catch (err) {
      if (err instanceof OperationCancelledError) throw err;
    }
  }
  return runQpdfOptimize(inputBytes, options);
}
