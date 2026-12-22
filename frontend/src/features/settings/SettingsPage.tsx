import { Loader2, LogOut, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useDeleteAllResumes, useDeleteAllSessions, useSavedResumes, useSessions } from "@/api/queries";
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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/features/auth/AuthProvider";
import { ProviderKeysCard } from "./ProviderKeysCard";
import { SavedResumesCard } from "./SavedResumesCard";

export default function SettingsPage() {
  const { user, mode, signOut } = useAuth();
  const { theme = "system", setTheme } = useTheme();
  const { data: sessions } = useSessions();
  const navigate = useNavigate();
  const { data: resumes } = useSavedResumes();
  const deleteAllMutation = useDeleteAllSessions();
  const deleteResumesMutation = useDeleteAllResumes();
  const deleting = deleteAllMutation.isPending || deleteResumesMutation.isPending;

  const deleteAll = async () => {
    try {
      await Promise.all([deleteAllMutation.mutateAsync(), deleteResumesMutation.mutateAsync()]);
      toast.success("All your interview data was deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Your interviews could not be deleted");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-h1">Settings</h2>

      <ProviderKeysCard />

      <SavedResumesCard />

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>{mode === "none" ? "Local mode: sign-in is disabled on this server." : "Signed in with Supabase."}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user?.email ?? "—"} readOnly />
        </CardContent>
        {mode === "supabase" && (
          <CardFooter>
            <Button
              variant="outline"
              onClick={async () => {
                await signOut();
                navigate("/");
              }}
            >
              <LogOut /> Sign out
            </Button>
          </CardFooter>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={theme} onValueChange={setTheme} className="grid grid-cols-3 gap-3" aria-label="Theme">
            {[
              { v: "light", label: "Light", Icon: Sun },
              { v: "dark", label: "Dark", Icon: Moon },
              { v: "system", label: "System", Icon: Monitor },
            ].map(({ v, label, Icon }) => (
              <Label
                key={v}
                htmlFor={`theme-${v}`}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 has-[button[data-state=checked]]:border-brand has-[button[data-state=checked]]:bg-accent/40"
              >
                <RadioGroupItem id={`theme-${v}`} value={v} className="sr-only" />
                <Icon className="size-5" aria-hidden />
                {label}
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Delete my data</CardTitle>
          <CardDescription>
            Permanently deletes all {sessions?.length ?? 0} of your interviews, including transcripts, code, resume text and reports, and your{" "}
            {resumes?.length ?? 0} saved résumés.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={(!sessions?.length && !resumes?.length) || deleting}>
                {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete all my data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete all your interviews and saved résumés?</AlertDialogTitle>
                <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={() => void deleteAll()}>
                  Delete everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}
