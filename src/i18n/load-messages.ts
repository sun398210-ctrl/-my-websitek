import type { AppLocale } from "./locales";
import { enMessages, type AppMessages } from "./messages/en";

export async function loadLocaleMessages(locale: AppLocale): Promise<AppMessages> {
  switch (locale) {
    case "en":
      return enMessages;
    case "es":
      return (await import("./messages/locales/es")).messages;
    case "fr":
      return (await import("./messages/locales/fr")).messages;
    case "de":
      return (await import("./messages/locales/de")).messages;
    case "it":
      return (await import("./messages/locales/it")).messages;
    case "pt":
      return (await import("./messages/locales/pt")).messages;
    case "nl":
      return (await import("./messages/locales/nl")).messages;
    case "ru":
      return (await import("./messages/locales/ru")).messages;
    case "ar":
      return (await import("./messages/locales/ar")).messages;
    case "zh":
      return (await import("./messages/locales/zh")).messages;
    case "ja":
      return (await import("./messages/locales/ja")).messages;
    case "ko":
      return (await import("./messages/locales/ko")).messages;
    case "hi":
      return (await import("./messages/locales/hi")).messages;
    case "tr":
      return (await import("./messages/locales/tr")).messages;
    case "pl":
      return (await import("./messages/locales/pl")).messages;
    case "id":
      return (await import("./messages/locales/id")).messages;
    case "th":
      return (await import("./messages/locales/th")).thMessages;
    case "vi":
      return (await import("./messages/locales/vi")).viMessages;
    case "sv":
      return (await import("./messages/locales/sv")).svMessages;
    case "ca":
      return (await import("./messages/locales/ca")).caMessages;
    case "bg":
      return (await import("./messages/locales/bg")).bgMessages;
    case "el":
      return (await import("./messages/locales/el")).elMessages;
    case "uk":
      return (await import("./messages/locales/uk")).ukMessages;
    case "ms":
      return (await import("./messages/locales/ms")).msMessages;
    case "cs":
      return (await import("./messages/locales/cs")).csMessages;
    case "ur":
      return (await import("./messages/locales/ur")).urMessages;
  }
}
