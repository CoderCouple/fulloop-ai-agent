import { ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { fetchAttachmentUrl } from "@/api/queries";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

/** Thumbnail of an image sent with a message (fetched with the bearer token); click for full size. */
export function AttachmentThumb({ sessionId, messageId, index = 0 }: { sessionId: string; messageId: number; index?: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    let objectUrl: string | null = null;
    fetchAttachmentUrl(sessionId, messageId, index)
      .then((u) => {
        objectUrl = u;
        if (alive) setUrl(u);
        else URL.revokeObjectURL(u);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [sessionId, messageId, index]);

  if (failed)
    return (
      <span className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground">
        <ImageIcon className="size-3.5" /> Image unavailable
      </span>
    );
  if (!url) return <Skeleton className="h-20 w-32 rounded-md" />;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="overflow-hidden rounded-md border bg-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" aria-label="Open shared image">
          <img src={url} alt="Shared diagram" className="h-24 w-auto max-w-48 object-contain" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[min(96vw,1100px)]">
        <DialogHeader>
          <DialogTitle>Shared diagram</DialogTitle>
          <DialogDescription>The image sent to the interviewer with this message.</DialogDescription>
        </DialogHeader>
        <img src={url} alt="Shared diagram, full size" className="max-h-[75vh] w-full rounded-md bg-white object-contain" />
      </DialogContent>
    </Dialog>
  );
}
