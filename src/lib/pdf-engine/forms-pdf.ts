import {
  PDFCheckBox,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
} from "pdf-lib";
import { loadPdfLibChecked, readValidPdfBuffer } from "./shared";
import {
  formatBytes,
  stripExtension,
  type ConversionResult,
  type ProgressCallback,
} from "./types";

export interface DetectedFormField {
  name: string;
  kind: "text" | "checkbox" | "radio" | "dropdown" | "optionlist" | "unknown";
  value: string | boolean;
  options?: string[];
}

export async function inspectPdfFormFields(
  file: File
): Promise<DetectedFormField[]> {
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: true });
  const form = doc.getForm();
  const fields = form.getFields();

  return fields.map((field) => {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      return {
        name,
        kind: "text",
        value: field.getText() ?? "",
      };
    }
    if (field instanceof PDFCheckBox) {
      return {
        name,
        kind: "checkbox",
        value: field.isChecked(),
      };
    }
    if (field instanceof PDFRadioGroup) {
      return {
        name,
        kind: "radio",
        value: field.getSelected() ?? "",
        options: field.getOptions(),
      };
    }
    if (field instanceof PDFDropdown) {
      return {
        name,
        kind: "dropdown",
        value: field.getSelected()[0] ?? "",
        options: field.getOptions(),
      };
    }
    if (field instanceof PDFOptionList) {
      return {
        name,
        kind: "optionlist",
        value: field.getSelected()[0] ?? "",
        options: field.getOptions(),
      };
    }
    return { name, kind: "unknown", value: "" };
  });
}

export async function fillPdfForm(
  file: File,
  values: Record<string, string | boolean>,
  flatten = false,
  onProgress?: ProgressCallback
): Promise<ConversionResult> {
  onProgress?.(15, "Loading PDF form fields...");
  const buf = await readValidPdfBuffer(file);
  const doc = await loadPdfLibChecked(buf, { allowEncrypted: true });
  const form = doc.getForm();
  const fields = form.getFields();

  let updatedCount = 0;
  for (const field of fields) {
    const name = field.getName();
    if (!(name in values)) continue;
    const val = values[name];

    if (field instanceof PDFTextField) {
      field.setText(String(val ?? ""));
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
    } else if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
      const s = String(val ?? "");
      if (s && field.getOptions().includes(s)) {
        field.select(s);
        updatedCount += 1;
      }
    }
  }

  if (flatten && fields.length > 0) {
    onProgress?.(75, "Flattening form fields...");
    form.flatten();
  }

  onProgress?.(92, "Saving filled PDF form...");
  const bytes = await doc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.slice()], { type: "application/pdf" });

  onProgress?.(100, "Filled form ready");

  return {
    primaryBlob: blob,
    primaryFilename: `${stripExtension(file.name)}-filled.pdf`,
    summary: `Updated ${updatedCount} form field(s)${flatten ? " and flattened fields permanently" : ""}.`,
    stats: [
      { label: "Fields Updated", value: String(updatedCount) },
      { label: "Flattened", value: flatten ? "Yes" : "No" },
      { label: "Output Size", value: formatBytes(blob.size) },
    ],
  };
}
