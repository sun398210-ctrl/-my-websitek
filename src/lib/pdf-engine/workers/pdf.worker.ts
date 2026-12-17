import {
  runQpdfDecryptDetailed,
  runQpdfEncrypt,
  runQpdfOptimize,
  type QpdfEncryptParams,
} from "../qpdf-runner";

export type PdfWorkerRequest =
  | {
      id: string;
      type: "qpdf-encrypt";
      bytes: ArrayBuffer;
      params: QpdfEncryptParams;
    }
  | {
      id: string;
      type: "qpdf-decrypt";
      bytes: ArrayBuffer;
      password: string;
    }
  | {
      id: string;
      type: "qpdf-optimize";
      bytes: ArrayBuffer;
      options?: {
        coalesce?: boolean;
        linearize?: boolean;
        externalizeInlineImages?: boolean;
      };
    };

export type PdfWorkerResponse =
  | {
      id: string;
      ok: true;
      bytes: ArrayBuffer | null;
      decryptStatus?: "ok" | "wrong_password" | "error";
      reason?: string;
    }
  | { id: string; ok: false; error: string };

self.onmessage = async (event: MessageEvent<PdfWorkerRequest>) => {
  const msg = event.data;
  try {
    if (msg.type === "qpdf-decrypt") {
      const dec = await runQpdfDecryptDetailed(
        new Uint8Array(msg.bytes),
        msg.password
      );
      if (dec.status === "ok") {
        const buf = dec.bytes.slice().buffer;
        (
          self as unknown as {
            postMessage: (m: unknown, transfer?: Transferable[]) => void;
          }
        ).postMessage(
          {
            id: msg.id,
            ok: true,
            bytes: buf,
            decryptStatus: "ok",
          } satisfies PdfWorkerResponse,
          [buf]
        );
      } else {
        self.postMessage({
          id: msg.id,
          ok: true,
          bytes: null,
          decryptStatus: dec.status,
          reason: dec.status === "error" ? dec.reason : undefined,
        } satisfies PdfWorkerResponse);
      }
      return;
    }

    let result: Uint8Array | null = null;
    if (msg.type === "qpdf-encrypt") {
      result = await runQpdfEncrypt(new Uint8Array(msg.bytes), msg.params);
    } else if (msg.type === "qpdf-optimize") {
      result = await runQpdfOptimize(new Uint8Array(msg.bytes), msg.options);
    }

    if (result) {
      const buf = result.slice().buffer;
      (
        self as unknown as {
          postMessage: (m: unknown, transfer?: Transferable[]) => void;
        }
      ).postMessage(
        { id: msg.id, ok: true, bytes: buf } satisfies PdfWorkerResponse,
        [buf]
      );
    } else {
      self.postMessage({
        id: msg.id,
        ok: true,
        bytes: null,
      } satisfies PdfWorkerResponse);
    }
  } catch (err) {
    self.postMessage({
      id: msg.id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    } satisfies PdfWorkerResponse);
  }
};
