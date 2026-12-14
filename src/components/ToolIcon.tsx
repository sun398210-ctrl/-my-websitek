import {
  AlignLeft,
  ArrowDownUp,
  BookOpen,
  CopyPlus,
  Crop,
  Edit3,
  EyeOff,
  FileCheck2,
  FileImage,
  FileKey2,
  FileMinus2,
  FilePlus2,
  FileSearch,
  FileSpreadsheet,
  FileText,
  FileType2,
  Files,
  Hash,
  Highlighter,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Languages,
  Lock,
  MessageSquareText,
  Minimize2,
  PenTool,
  Presentation,
  RotateCw,
  ScanText,
  Scissors,
  ShieldAlert,
  Sparkles,
  Stamp,
  Table2,
  Unlock,
} from "lucide-react";
import type { ToolSlug } from "@/lib/tools";

interface ToolIconProps {
  slug: ToolSlug;
  className?: string;
}

export function ToolIcon({ slug, className = "w-6 h-6" }: ToolIconProps) {
  switch (slug) {
    case "pdf-to-word":
    case "word-to-pdf":
      return <FileText className={className} strokeWidth={1.9} />;
    case "pdf-to-excel":
    case "excel-to-pdf":
      return <FileSpreadsheet className={className} strokeWidth={1.9} />;
    case "pdf-to-ppt":
    case "powerpoint-to-pdf":
      return <Presentation className={className} strokeWidth={1.9} />;
    case "pdf-to-jpg":
    case "pdf-to-png":
      return <ImageIcon className={className} strokeWidth={1.9} />;
    case "pdf-to-image":
      return <FileImage className={className} strokeWidth={1.9} />;
    case "jpg-to-pdf":
    case "png-to-pdf":
    case "image-to-pdf":
    case "heic-to-pdf":
      return <ImagePlus className={className} strokeWidth={1.9} />;
    case "crop-pdf":
      return <Crop className={className} strokeWidth={1.9} />;
    case "pdf-to-text":
      return <AlignLeft className={className} strokeWidth={1.9} />;
    case "merge-pdf":
      return <Files className={className} strokeWidth={1.9} />;
    case "split-pdf":
      return <Scissors className={className} strokeWidth={1.9} />;
    case "extract-pdf-pages":
      return <FilePlus2 className={className} strokeWidth={1.9} />;
    case "delete-pdf-pages":
      return <FileMinus2 className={className} strokeWidth={1.9} />;
    case "reorder-pdf-pages":
      return <ArrowDownUp className={className} strokeWidth={1.9} />;
    case "rotate-pdf":
      return <RotateCw className={className} strokeWidth={1.9} />;
    case "organize-pdf":
      return <Layers className={className} strokeWidth={1.9} />;
    case "duplicate-pdf-pages":
      return <CopyPlus className={className} strokeWidth={1.9} />;
    case "compress-pdf":
    case "batch-compress-pdf":
      return <Minimize2 className={className} strokeWidth={1.9} />;
    case "edit-pdf":
      return <Edit3 className={className} strokeWidth={1.9} />;
    case "add-text-to-pdf":
      return <FileType2 className={className} strokeWidth={1.9} />;
    case "add-images-to-pdf":
      return <ImagePlus className={className} strokeWidth={1.9} />;
    case "add-page-numbers":
      return <Hash className={className} strokeWidth={1.9} />;
    case "add-watermark":
      return <Stamp className={className} strokeWidth={1.9} />;
    case "annotate-pdf":
      return <PenTool className={className} strokeWidth={1.9} />;
    case "highlight-pdf":
      return <Highlighter className={className} strokeWidth={1.9} />;
    case "draw-on-pdf":
      return <PenTool className={className} strokeWidth={1.9} />;
    case "fill-pdf-forms":
      return <FileCheck2 className={className} strokeWidth={1.9} />;
    case "unlock-pdf":
      return <Unlock className={className} strokeWidth={1.9} />;
    case "protect-pdf":
      return <Lock className={className} strokeWidth={1.9} />;
    case "sign-pdf":
      return <FileKey2 className={className} strokeWidth={1.9} />;
    case "redact-pdf":
      return <EyeOff className={className} strokeWidth={1.9} />;
    case "ai-pdf-summarizer":
      return <Sparkles className={className} strokeWidth={1.9} />;
    case "chat-with-pdf":
      return <MessageSquareText className={className} strokeWidth={1.9} />;
    case "pdf-translator":
      return <Languages className={className} strokeWidth={1.9} />;
    case "pdf-to-notes":
      return <BookOpen className={className} strokeWidth={1.9} />;
    case "extract-tables-from-pdf":
      return <Table2 className={className} strokeWidth={1.9} />;
    case "ocr-pdf":
    case "image-to-text":
      return <ScanText className={className} strokeWidth={1.9} />;
    case "pdf-document-analysis":
      return <FileSearch className={className} strokeWidth={1.9} />;
    default:
      return <ShieldAlert className={className} strokeWidth={1.9} />;
  }
}
