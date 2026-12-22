import { Check, FileText, Loader2, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { toast } from "sonner";
import { useDeleteResume, useRenameResume, useSavedResumes } from "@/api/queries";
import type { SavedResumeSummary } from "@/api/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";

/** Where users manage their saved résumés (linked from the setup page when the list is full). */
export const RESUMES_SETTINGS_PATH = "/app/settings#saved-resumes";

function ResumeRow({ resume }: { resume: SavedResumeSummary }) {
  const rename = useRenameResume();
  const remove = useDeleteResume();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(resume.name);

  const submit = async () => {
    const next = name.trim();
    if (!next || next === resume.name) {
      setEditing(false);
      setName(resume.name);
      return;
    }
    try {
      await rename.mutateAsync({ id: resume.id, name: next });
      setEditing(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The résumé could not be renamed");
    }
  };
  const del = async () => {
    try {
      await remove.mutateAsync(resume.id);
      toast.success(`Deleted “${resume.name}”`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The résumé could not be deleted");
    }
  };

  return (
    <li className="flex items-center gap-3 py-3" data-testid={`resume-row-${resume.id}`}>
      <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      {editing ? (
        <form
          className="flex flex-1 items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Input
            autoFocus
            value={name}
            maxLength={200}
            aria-label="Résumé name"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setEditing(false);
                setName(resume.name);
              }
            }}
          />
          <Button type="submit" size="icon" variant="ghost" aria-label="Save name" disabled={rename.isPending}>
            {rename.isPending ? <Loader2 className="animate-spin" /> : <Check />}
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Cancel rename"
            onClick={() => {
              setEditing(false);
              setName(resume.name);
            }}
          >
            <X />
          </Button>
        </form>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{resume.name}</p>
            <p className="text-xs text-muted-foreground">
              Saved {formatDate(resume.createdAt)} · {resume.chars.toLocaleString()} characters
            </p>
          </div>
          <Button size="icon" variant="ghost" aria-label={`Rename ${resume.name}`} onClick={() => setEditing(true)}>
            <Pencil />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="icon" variant="ghost" aria-label={`Delete ${resume.name}`} disabled={remove.isPending}>
                {remove.isPending ? <Loader2 className="animate-spin" /> : <Trash2 />}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete “{resume.name}”?</AlertDialogTitle>
                <AlertDialogDescription>Interviews you already started with it keep their copy. This can't be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={() => void del()}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </li>
  );
}

export function SavedResumesCard() {
  const { data: resumes, isLoading } = useSavedResumes();
  const { hash } = useLocation();
  const cardRef = useRef<HTMLDivElement>(null);

  // Links like /app/settings#saved-resumes land on this card.
  useEffect(() => {
    if (hash === "#saved-resumes" && !isLoading) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, isLoading]);

  return (
    <Card id="saved-resumes" ref={cardRef} className="scroll-mt-20">
      <CardHeader>
        <CardTitle>Saved résumés</CardTitle>
        <CardDescription>Reuse a résumé across interviews. Only the extracted text is kept, until you delete it.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-12 w-full" />
        ) : !resumes?.length ? (
          <p className="text-sm text-muted-foreground">No saved résumés yet. Upload one when you set up a Resume &amp; JD interview.</p>
        ) : (
          <ul className="divide-y">
            {resumes.map((r) => (
              <ResumeRow key={r.id} resume={r} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
