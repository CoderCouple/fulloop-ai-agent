import { FileText, Loader2, Upload, X } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FileDropProps {
  accept?: string;
  maxMb?: number;
  file?: File | null;
  uploading?: boolean;
  error?: string | null;
  onFile: (file: File) => void;
  onClear?: () => void;
  className?: string;
}

const DEFAULT_ACCEPT = ".pdf,.txt,.md,application/pdf,text/plain,text/markdown";

export function FileDrop({ accept = DEFAULT_ACCEPT, maxMb = 5, file, uploading, error, onFile, onClear, className }: FileDropProps) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const take = (f: File | undefined) => {
    if (!f) return;
    if (f.size > maxMb * 1024 * 1024) {
      setLocalError(`File is larger than ${maxMb} MB.`);
      return;
    }
    setLocalError(null);
    onFile(f);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    take(e.dataTransfer.files[0]);
  };
  const message = localError ?? error;

  return (
    <div className={className}>
      {file ? (
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
          <FileText className="size-5 text-brand" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</p>
          </div>
          {uploading ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Extracting text" />
          ) : (
            onClear && (
              <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label="Remove file">
                <X />
              </Button>
            )
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={cn(
            "flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed bg-card p-6 text-center transition-colors outline-none",
            "hover:border-brand/50 focus-visible:ring-[3px] focus-visible:ring-ring/50",
            drag && "border-brand bg-accent/40",
          )}
        >
          <Upload className="size-6 text-muted-foreground" aria-hidden />
          <span className="text-sm font-medium">Drop your resume here or click to browse</span>
          <span className="text-xs text-muted-foreground">PDF, TXT or MD · up to {maxMb} MB</span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        aria-label="Resume file"
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {message && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
