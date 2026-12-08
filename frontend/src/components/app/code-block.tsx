import "highlight.js/styles/github-dark.css";
import hljs from "highlight.js/lib/common";
import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
}

const LANG_ALIAS: Record<string, string> = { cpp: "cpp", js: "javascript", ts: "typescript", py: "python" };

export function CodeBlock({ code, language, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => {
    const lang = language ? (LANG_ALIAS[language] ?? language) : undefined;
    try {
      return lang && hljs.getLanguage(lang) ? hljs.highlight(code, { language: lang }).value : hljs.highlightAuto(code).value;
    } catch {
      return null;
    }
  }, [code, language]);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn("group relative overflow-hidden rounded-lg border border-neutral-800 bg-[#0d1117]", className)}>
      <div className="flex items-center justify-between border-b border-neutral-800 px-3 py-1.5 text-xs text-neutral-400">
        <span>{language ?? "code"}</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={copy}
              className="text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100"
              aria-label="Copy code"
            >
              {copied ? <Check /> : <Copy />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{copied ? "Copied" : "Copy"}</TooltipContent>
        </Tooltip>
      </div>
      <pre className="overflow-x-auto p-3 text-[13px] leading-5">
        {html !== null ? (
          <code className="hljs font-mono" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code className="font-mono text-neutral-100">{code}</code>
        )}
      </pre>
    </div>
  );
}
