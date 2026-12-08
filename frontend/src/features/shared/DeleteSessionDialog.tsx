import { toast } from "sonner";

import { useDeleteSession } from "@/api/queries";
import type { SessionSummary } from "@/api/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function DeleteSessionDialog({ session, onClose }: { session: SessionSummary | null; onClose: () => void }) {
  const del = useDeleteSession();
  return (
    <AlertDialog open={!!session} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this interview?</AlertDialogTitle>
          <AlertDialogDescription>This permanently deletes the transcript, code, resume text and report. You can't undo this.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={() => {
              if (!session) return;
              del.mutate(session.id, {
                onSuccess: () => toast.success("Interview deleted"),
                onError: (e) => toast.error(e.message),
              });
              onClose();
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
