import {
  PDFCheckBox,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
} from "pdf-lib";
import { loadPdfLibChecked, readValidPdfBuffer, sanitizeWinAnsi } from "./shared";
import {
  formatBytes,
  stripExtension,
  throwIfAborted,
  type ConversionResult,
  type ProgressCallback,
} from "./types";
import { embedUnicodeFontSet, safeVectorText } from "./unicode-fonts";

export interface DetectedFormField {
  name: string;
  kind: "text" | "checkbox" | "radio" | "dropdown" | "optionlist" | "unknown";
  value: string | boolean | string[];
  options?: string[];
  multiline?: boolean;
  readOnly?: boolean;
}

export async function inspectPdfFormFields(
  file: File
): Promise<DetectedFormField[]> {
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: false });
  const form = doc.getForm();
  const fields = form.getFields();

  return fields.map((field) => {
    const name = field.getName();
    const readOnly = field.isReadOnly();
    if (field instanceof PDFTextField) {
      return {
        name,
        kind: "text",
        value: field.getText() ?? "",
        multiline: field.isMultiline(),
        readOnly,
      };
    }
    if (field instanceof PDFCheckBox) {
      return {
        name,
        kind: "checkbox",
        value: field.isChecked(),
        readOnly,
      };
    }
    if (field instanceof PDFRadioGroup) {
      return {
        name,
        kind: "radio",
        value: field.getSelected() ?? "",
        options: field.getOptions(),
        readOnly,
      };
    }
    if (field instanceof PDFDropdown) {
      return {
        name,
        kind: "dropdown",
        value: field.getSelected()[0] ?? "",
        options: field.getOptions(),
        readOnly,
      };
    }
    if (field instanceof PDFOptionList) {
      return {
        name,
        kind: "optionlist",
        value: field.isMultiselect() ? field.getSelected() : (field.getSelected()[0] ?? ""),
        options: field.getOptions(),
        readOnly,
      };
    }
    return { name, kind: "unknown", value: "", readOnly };
  });
}

export async function fillPdfForm(
  file: File,
  values: Record<string, string | boolean | string[]>,
  flatten = false,
  onProgress?: ProgressCallback,
  signal?: AbortSignal
): Promise<ConversionResult> {
  throwIfAborted(signal);
  onProgress?.(15, "Loading PDF form fields...");
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: false });
  const fonts = await embedUnicodeFontSet(doc);
  const form = doc.getForm();
  const fields = form.getFields();

  let updatedCount = 0;
  for (const field of fields) {
    throwIfAborted(signal);
    const name = field.getName();
    if (!(name in values)) continue;
    if (field.isReadOnly()) continue;
    const val = values[name];

    if (field instanceof PDFTextField) {
      const raw = String(val ?? "");
      const safe = fonts.isUnicode ? safeVectorText(fonts.regular, fonts, raw) : sanitizeWinAnsi(raw);
      field.setText(safe);
      updatedCount += 1;
    } else if (field instanceof PDFCheckBox) {
      if (val) field.check();
      else field.uncheck();
      updatedCount += 1;
    } else if (field instanceof PDFRadioGroup) {
      const s = String(val ?? "");
      if (s && field.getOptions().includes(s)) {
        field.select(s);
        updatedCount += 1;
      }
    } else if (field instanceof PDFDropdown) {
      const s = String(val ?? "");
      if (s && field.getOptions().includes(s)) {
        field.select(s);
        updatedCount += 1;
      }
    } else if (field instanceof PDFOptionList) {
      const opts = field.getOptions();
      if (Array.isArray(val)) {
        const valid = val.filter((v) => opts.includes(v));
        if (valid.length > 0) {
          field.select(valid);
          updatedCount += 1;
        }
      } else {
        const s = String(val ?? "");
        if (s && opts.includes(s)) {
          field.select(s);
          updatedCount += 1;
        }
      }
    }
  }

  if (fields.length > 0) {
    try {
      form.updateFieldAppearances(fonts.regular);
    } catch {
      // Some PDFs with custom XFA/widget dictionaries skip custom font appearances
    }
  }

  if (flatten && fields.length > 0) {
    onProgress?.(75, "Flattening form fields...");
    form.flatten();
  }

  throwIfAborted(signal);
  onProgress?.(92, "Saving filled PDF form...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Filled form ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-filled.pdf`,
    summary: `Updated ${updatedCount} form field(s)${flatten ? " and flattened fields permanently" : " (fields remain editable)"}.`,
    stats: [
      { label: "Fields Updated", value: String(updatedCount) },
      { label: "Flattened", value: flatten ? "Yes" : "No" },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}
