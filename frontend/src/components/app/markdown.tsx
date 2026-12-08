import { memo } from "react";
import Markdown from "react-markdown";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";
import { OctodrawBlock } from "./octodraw-block";

/** Model output rendered as Markdown without raw HTML (react-markdown default), with highlighted code. */
export const MarkdownContent = memo(function MarkdownContent({ content, className }: { content: string; className?: string }) {
  return (
    <div className={cn("prose-chat", className)}>
      <Markdown
        components={{
          code({ className: cls, children }) {
            const match = /language-(\w+)/.exec(cls ?? "");
            const text = String(children).replace(/\n$/, "");
            if (match?.[1] === "octodraw") return <OctodrawBlock source={text} />;
            if (match || text.includes("\n")) return <CodeBlock code={text} language={match?.[1]} className="my-2" />;
            return <code className={cls}>{children}</code>;
          },
          pre({ children }) {
            return <>{children}</>;
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
});
