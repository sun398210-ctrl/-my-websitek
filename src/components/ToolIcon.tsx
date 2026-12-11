import {
  AlignLeft,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  Image as ImageIcon,
  Minimize2,
  Scissors,
  Table2,
} from "lucide-react";
import type { ToolSlug } from "@/lib/tools";

interface ToolIconProps {
  slug: ToolSlug;
  className?: string;
}

export function ToolIcon({ slug, className = "w-6 h-6" }: ToolIconProps) {
  switch (slug) {
    case "pdf-to-word":
      return <FileText className={className} strokeWidth={1.9} />;
    case "word-to-pdf":
      return <FileSpreadsheet className={className} strokeWidth={1.9} />;
    case "pdf-to-jpg":
      return <ImageIcon className={className} strokeWidth={1.9} />;
    case "jpg-to-pdf":
      return <FileImage className={className} strokeWidth={1.9} />;
    case "merge-pdf":
      return <Files className={className} strokeWidth={1.9} />;
    case "split-pdf":
      return <Scissors className={className} strokeWidth={1.9} />;
    case "compress-pdf":
      return <Minimize2 className={className} strokeWidth={1.9} />;
    case "pdf-to-excel":
      return <Table2 className={className} strokeWidth={1.9} />;
    case "pdf-to-text":
      return <AlignLeft className={className} strokeWidth={1.9} />;
  }
}
