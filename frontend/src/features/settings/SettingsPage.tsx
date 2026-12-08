import { Loader2, LogOut, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useDeleteAllSessions, useProviders, useSessions } from "@/api/queries";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/features/auth/AuthProvider";
import { loadPrefs, savePrefs } from "@/lib/prefs";

export default function SettingsPage() {
  const { user, mode, signOut } = useAuth();
  const { theme = "system", setTheme } = useTheme();
  const { data: providers } = useProviders();
  const { data: sessions } = useSessions();
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState(loadPrefs);
  const deleteAllMutation = useDeleteAllSessions();
  const deleting = deleteAllMutation.isPending;
  const configured = providers?.filter((p) => p.configured) ?? [];

  const deleteAll = async () => {
    try {
      await deleteAllMutation.mutateAsync();
      toast.success("All your interview data was deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Your interviews could not be deleted");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-h1">Settings</h2>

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

      <Card>
        <CardHeader>
          <CardTitle>Default AI model</CardTitle>
          <CardDescription>Pre-selected when you start a new interview. Stored in this browser.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select value={prefs.provider ?? "__server"} onValueChange={(v) => setPrefs({ provider: v === "__server" ? null : v, model: null })}>
              <SelectTrigger className="w-full" aria-label="Default provider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__server">Server default</SelectItem>
                {configured.map((p) => (
                  <SelectItem key={p.name} value={p.name}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pref-model">Model</Label>
            <Input
              id="pref-model"
              value={prefs.model ?? ""}
              placeholder={configured.find((p) => p.name === prefs.provider)?.defaultModel ?? "Server default"}
              onChange={(e) => setPrefs({ ...prefs, model: e.target.value || null })}
              disabled={!prefs.provider}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={() => {
              savePrefs(prefs);
              toast.success("Preferences saved");
            }}
          >
            Save
          </Button>
        </CardFooter>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Delete my data</CardTitle>
          <CardDescription>
            Permanently deletes all {sessions?.length ?? 0} of your interviews, including transcripts, code, resume text and reports.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={!sessions?.length || deleting}>
                {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete all interviews
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete all your interviews?</AlertDialogTitle>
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
