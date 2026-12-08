import "@/lib/monaco";
import Editor from "@monaco-editor/react";
import { Loader2, Play } from "lucide-react";
import { useTheme } from "next-themes";
import type { Language } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { LANGUAGE_LABEL } from "./language";


export interface CodeEditorProps {
  value: string;
  language: Language;
  languages: Language[];
  onChange: (value: string) => void;
  onLanguageChange: (lang: Language) => void;
  onRun?: () => void;
  running?: boolean;
  runDisabled?: boolean;
  saveState?: "idle" | "saving" | "saved" | "error";
  className?: string;
}

/** Monaco wrapper with language select and Run (Ctrl/Cmd+'). Monaco is bundled locally. */
export default function CodeEditor({
  value,
  language,
  languages,
  onChange,
  onLanguageChange,
  onRun,
  running,
  runDisabled,
  saveState = "idle",
  className,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      <div className="flex items-center gap-2 border-b bg-card px-3 py-2">
        <Select value={language} onValueChange={(v) => onLanguageChange(v as Language)}>
          <SelectTrigger size="sm" className="w-36" aria-label="Programming language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((l) => (
              <SelectItem key={l} value={l}>
                {LANGUAGE_LABEL[l]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Not saved" : ""}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            <Kbd>⌘</Kbd> <Kbd>'</Kbd>
          </span>
          {onRun && (
            <Button size="sm" onClick={onRun} disabled={running || runDisabled}>
              {running ? <Loader2 className="animate-spin" /> : <Play />}
              Run
            </Button>
          )}
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          value={value}
          language={language === "cpp" ? "cpp" : language}
          theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
          onChange={(v) => onChange(v ?? "")}
          onMount={(editor, m) => {
            editor.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Quote, () => onRun?.());
          }}
          options={{
            fontSize: 13,
            fontFamily: "JetBrains Mono, ui-monospace, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            accessibilitySupport: "on",
            ariaLabel: "Code editor",
          }}
          loading={<Loader2 className="size-5 animate-spin text-brand" />}
        />
      </div>
    </div>
  );
}
