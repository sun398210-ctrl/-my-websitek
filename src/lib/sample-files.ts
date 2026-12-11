export interface SampleFileItem {
  id: string;
  name: string;
  filename: string;
  path: string;
  typeLabel: string;
  mimeType: string;
  sizeLabel: string;
  description: string;
  recommendedTools: { slug: string; label: string }[];
}

export const SAMPLE_FILES: SampleFileItem[] = [
  {
    id: "quarterly-report",
    name: "Q4 Business Performance Report",
    filename: "quarterly-business-report.pdf",
    path: "/samples/quarterly-business-report.pdf",
    typeLabel: "PDF · 3 Pages",
    mimeType: "application/pdf",
    sizeLabel: "3.2 KB",
    description:
      "Multi-page business report with headings, KPI metrics, bullet points, and vector callouts.",
    recommendedTools: [
      { slug: "pdf-to-word", label: "PDF to Word" },
      { slug: "pdf-to-excel", label: "PDF to Excel" },
      { slug: "pdf-to-jpg", label: "PDF to JPG" },
      { slug: "split-pdf", label: "Split PDF" },
      { slug: "compress-pdf", label: "Compress PDF" },
      { slug: "pdf-to-text", label: "PDF to Text" },
    ],
  },
  {
    id: "appendix-pdf",
    name: "Company Overview Appendix",
    filename: "company-overview-appendix.pdf",
    path: "/samples/company-overview-appendix.pdf",
    typeLabel: "PDF · 2 Pages",
    mimeType: "application/pdf",
    sizeLabel: "1.7 KB",
    description:
      "Clean 2-page PDF appendix designed to pair with the Q4 Report for testing Merge PDF.",
    recommendedTools: [
      { slug: "merge-pdf", label: "Merge PDF" },
      { slug: "split-pdf", label: "Split PDF" },
    ],
  },
  {
    id: "proposal-docx",
    name: "Project Proposal Template",
    filename: "project-proposal-template.docx",
    path: "/samples/project-proposal-template.docx",
    typeLabel: "DOCX · Word Doc",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeLabel: "9.7 KB",
    description:
      "Formatted Microsoft Word document with headings, styled paragraphs, and bullet deliverables.",
    recommendedTools: [{ slug: "word-to-pdf", label: "Word to PDF" }],
  },
  {
    id: "product-jpg",
    name: "Product Launch Showcase",
    filename: "sample-product-showcase.jpg",
    path: "/samples/sample-product-showcase.jpg",
    typeLabel: "JPG · 1200×800",
    mimeType: "image/jpeg",
    sizeLabel: "52.4 KB",
    description:
      "Crisp high-resolution JPEG graphic ready to convert into a formatted PDF page.",
    recommendedTools: [{ slug: "jpg-to-pdf", label: "JPG to PDF" }],
  },
];

export async function fetchSampleAsFile(sample: SampleFileItem): Promise<File> {
  const res = await fetch(sample.path);
  if (!res.ok) {
    throw new Error(`Could not load sample file: ${sample.filename}`);
  }
  const blob = await res.blob();
  return new File([blob], sample.filename, {
    type: sample.mimeType || blob.type,
    lastModified: Date.now(),
  });
}
