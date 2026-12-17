import { isNodeRuntime } from "./shared";

interface QpdfInstance {
  FS: {
    writeFile: (path: string, data: Uint8Array) => void;
    readFile: (path: string) => Uint8Array;
    unlink?: (path: string) => void;
  };
  callMain: (args: string[]) => number;
}

type QpdfFactory = (opts: {
  locateFile: () => string;
  print?: (text: string) => void;
  printErr?: (text: string) => void;
}) => Promise<QpdfInstance>;

let cachedQpdfFactory: QpdfFactory | null = null;

async function resolveWasmPath(): Promise<string> {
  if (isNodeRuntime()) {
    const path = await import("node:path");
    return path.join(process.cwd(), "public", "qpdf.wasm");
  }
  if (
    typeof self !== "undefined" &&
    self.location?.origin &&
    self.location.origin !== "null"
  ) {
    return `${self.location.origin}/qpdf.wasm`;
  }
  return "/qpdf.wasm";
}

async function createQpdfInstance(
  onStderr?: (line: string) => void
): Promise<QpdfInstance> {
  if (!cachedQpdfFactory) {
    const mod = await import("@neslinesli93/qpdf-wasm");
    cachedQpdfFactory = mod.default as unknown as QpdfFactory;
  }
  const wasmPath = await resolveWasmPath();
  return cachedQpdfFactory({
    locateFile: () => wasmPath,
    print: () => {},
    printErr: (line: string) => {
      onStderr?.(line);
    },
  });
}

function safeUnlink(qpdf: QpdfInstance, ...paths: string[]) {
  for (const p of paths) {
    try {
      qpdf.FS.unlink?.(p);
    } catch {
      // Ignore cleanup errors inside virtual Emscripten FS
    }
  }
}

export interface QpdfEncryptParams {
  userPassword: string;
  ownerPassword: string;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
  allowAnnotating: boolean;
}

export async function runQpdfEncrypt(
  inputBytes: Uint8Array,
  params: QpdfEncryptParams
): Promise<Uint8Array | null> {
  try {
    const qpdf = await createQpdfInstance();
    const uid = Math.random().toString(36).slice(2, 8);
    const inPath = `/enc-in-${uid}.pdf`;
    const outPath = `/enc-out-${uid}.pdf`;
    qpdf.FS.writeFile(inPath, inputBytes);

    const modifyOpt = params.allowModifying
      ? "--modify=all"
      : params.allowAnnotating
        ? "--modify=annotate"
        : "--modify=none";

    const args = [
      "--encrypt",
      `--user-password=${params.userPassword}`,
      `--owner-password=${params.ownerPassword}`,
      "--bits=256",
      params.allowPrinting ? "--print=full" : "--print=none",
      params.allowCopying ? "--extract=y" : "--extract=n",
      params.allowAnnotating ? "--annotate=y" : "--annotate=n",
      modifyOpt,
      "--",
      inPath,
      outPath,
    ];

    const exitCode = qpdf.callMain(args);
    if (exitCode !== 0 && exitCode !== 3) {
      safeUnlink(qpdf, inPath, outPath);
      return null;
    }
    const out = qpdf.FS.readFile(outPath);
    const copy = out && out.byteLength > 0 ? out.slice() : null;
    safeUnlink(qpdf, inPath, outPath);
    return copy;
  } catch {
    return null;
  }
}

export type QpdfDecryptResult =
  | { status: "ok"; bytes: Uint8Array }
  | { status: "wrong_password" }
  | { status: "error"; reason: string };

export async function runQpdfDecryptDetailed(
  inputBytes: Uint8Array,
  password: string
): Promise<QpdfDecryptResult> {
  const errLines: string[] = [];
  try {
    const qpdf = await createQpdfInstance((line) => errLines.push(line));
    const uid = Math.random().toString(36).slice(2, 8);
    const inPath = `/dec-in-${uid}.pdf`;
    const outPath = `/dec-out-${uid}.pdf`;
    qpdf.FS.writeFile(inPath, inputBytes);

    const exitCode = qpdf.callMain([
      `--password=${password}`,
      "--decrypt",
      inPath,
      outPath,
    ]);

    const stderrText = errLines.join("\n");
    if (exitCode !== 0 && exitCode !== 3) {
      safeUnlink(qpdf, inPath, outPath);
      if (/invalid password/i.test(stderrText)) {
        return { status: "wrong_password" };
      }
      return {
        status: "error",
        reason: stderrText || `QPDF exited with code ${exitCode}.`,
      };
    }

    const out = qpdf.FS.readFile(outPath);
    const copy = out && out.byteLength > 0 ? out.slice() : null;
    safeUnlink(qpdf, inPath, outPath);
    if (!copy) {
      return { status: "error", reason: "QPDF produced empty decrypted output." };
    }
    return { status: "ok", bytes: copy };
  } catch (err) {
    return {
      status: "error",
      reason: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function runQpdfOptimize(
  inputBytes: Uint8Array,
  options: {
    coalesce?: boolean;
    linearize?: boolean;
    externalizeInlineImages?: boolean;
  } = {}
): Promise<Uint8Array | null> {
  try {
    const qpdf = await createQpdfInstance();
    const uid = Math.random().toString(36).slice(2, 8);
    const inPath = `/opt-in-${uid}.pdf`;
    const outPath = `/opt-out-${uid}.pdf`;
    qpdf.FS.writeFile(inPath, inputBytes);

    const args = [
      "--compress-streams=y",
      "--recompress-flate",
      "--compression-level=9",
      "--object-streams=generate",
      "--remove-unreferenced-resources=yes",
    ];
    if (options.externalizeInlineImages) {
      args.push("--externalize-inline-images", "--ii-min-bytes=2048");
    }
    if (options.coalesce) args.push("--coalesce-contents");
    if (options.linearize) args.push("--linearize");
    args.push(inPath, outPath);

    const exitCode = qpdf.callMain(args);
    if (exitCode !== 0 && exitCode !== 3) {
      safeUnlink(qpdf, inPath, outPath);
      return null;
    }
    const out = qpdf.FS.readFile(outPath);
    const copy = out && out.byteLength > 0 ? out.slice() : null;
    safeUnlink(qpdf, inPath, outPath);
    return copy;
  } catch {
    return null;
  }
}
