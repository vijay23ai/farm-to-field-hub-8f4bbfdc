import { useMemo } from "react";
import { Sprout } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useLanguage } from "@/contexts/LanguageContext";
import { parseAIResponseSections } from "@/lib/ai-response";

const responseHeadings: Record<string, string> = {
  en: "Response",
  te: "సమాధానం",
  hi: "जवाब",
  ta: "பதில்",
  kn: "ಉತ್ತರ",
  mr: "उत्तर",
};

interface StructuredAIResponseProps {
  content: string;
  className?: string;
}

const StructuredAIResponse = ({ content, className = "" }: StructuredAIResponseProps) => {
  const { language } = useLanguage();
  const fallbackTitle = responseHeadings[language] || responseHeadings.en;
  const sections = useMemo(
    () => parseAIResponseSections(content, fallbackTitle),
    [content, fallbackTitle],
  );

  if (!sections.length) return null;

  return (
    <div className={`space-y-5 ${className}`.trim()}>
      {sections.map((section, index) => (
        <section
          key={`${index}-${section.title}`}
          className="border-l-2 border-primary/50 pl-4 sm:pl-5"
        >
          <div className="mb-2 flex items-start gap-2">
            <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <h4 className="break-words text-base font-semibold text-foreground">{section.title}</h4>
          </div>
          <div className="prose prose-sm max-w-none break-words text-foreground prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-a:text-primary">
            <ReactMarkdown>{section.content}</ReactMarkdown>
          </div>
        </section>
      ))}
    </div>
  );
};

export default StructuredAIResponse;