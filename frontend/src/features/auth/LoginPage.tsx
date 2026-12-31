import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Logo, TypeIcon } from "@/components/app/brand";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldSeparator } from "@/components/ui/field";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

type Mode = "signin" | "signup" | "magic" | "forgot";

const emailSchema = z.object({ email: z.string().email("Enter a valid email address") });
const passwordSchema = emailSchema.extend({
  password: z.string().min(8, "Use at least 8 characters"),
});
type FormValues = z.infer<typeof passwordSchema>;

/** Only allow same-site relative redirects. */
export function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

const TITLES: Record<Mode, [string, string]> = {
  signin: ["Welcome back", "Sign in to continue practicing."],
  signup: ["Create your account", "Start practicing interviews in minutes."],
  magic: ["Sign in with a link", "We'll email you a one-time sign-in link."],
  forgot: ["Reset your password", "We'll email you a link to set a new password."],
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

export default function LoginPage() {
  const { mode: authMode, user, misconfigured } = useAuth();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [busy, setBusy] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const needsPassword = mode === "signin" || mode === "signup";

  const form = useForm<FormValues>({
    resolver: zodResolver(needsPassword ? passwordSchema : emailSchema) as never,
    defaultValues: { email: "", password: "" },
  });

  if (authMode === "none") return <Navigate to={next} replace />;
  if (user) return <Navigate to={next} replace />;

  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  const onSubmit = async (values: FormValues) => {
    const supabase = await getSupabase();
    if (!supabase) return;
    setBusy("form");
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
        if (error) throw error;
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        if (!data.session) setSentTo(values.email);
      } else if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({ email: values.email, options: { emailRedirectTo: redirectTo } });
        if (error) throw error;
        setSentTo(values.email);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset`,
        });
        if (error) throw error;
        setSentTo(values.email);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  const oauth = async (provider: "google" | "github") => {
    const supabase = await getSupabase();
    if (!supabase) return;
    setBusy(provider);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (error) {
      toast.error(error.message);
      setBusy(null);
    }
  };

  const [title, description] = TITLES[mode];

  const submitLabel = mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : mode === "magic" ? "Email me a link" : "Send reset link";

  // shadcn login-04 block: two-column card (form + brand image) on a muted page.
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <div className="flex flex-col gap-6">
          <Card className="overflow-hidden p-0">
            <CardContent className="grid p-0 md:grid-cols-2">
              <div className="p-6 md:p-8">
                <FieldGroup>
                  <div className="flex flex-col items-center gap-2 text-center">
                    <Link to="/" aria-label="Home" className="mb-2">
                      <Logo />
                    </Link>
                    <h1 className="text-2xl font-bold">{title}</h1>
                    <p className="text-balance text-muted-foreground">{description}</p>
                  </div>

                  {misconfigured && (
                    <Alert variant="destructive">
                      <AlertTitle>Sign-in is not configured</AlertTitle>
                      <AlertDescription>Set SUPABASE_URL and SUPABASE_ANON_KEY for the frontend/backend.</AlertDescription>
                    </Alert>
                  )}

                  {sentTo ? (
                    <Alert>
                      <Mail />
                      <AlertTitle>Check your email</AlertTitle>
                      <AlertDescription>
                        We sent a link to <strong>{sentTo}</strong>. Open it on this device to continue.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input type="email" autoComplete="email" placeholder="you@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        {needsPassword && (
                          <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                              <FormItem>
                                <div className="flex items-center">
                                  <FormLabel>Password</FormLabel>
                                  {mode === "signin" && (
                                    <button type="button" className="ml-auto text-sm underline-offset-2 hover:underline" onClick={() => setMode("forgot")}>
                                      Forgot your password?
                                    </button>
                                  )}
                                </div>
                                <FormControl>
                                  <Input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                        <Field>
                          <Button type="submit" disabled={!!busy || misconfigured}>
                            {busy === "form" && <Loader2 className="animate-spin" />}
                            {submitLabel}
                          </Button>
                        </Field>
                      </form>
                    </Form>
                  )}

                  {!sentTo && (mode === "signin" || mode === "signup") && (
                    <>
                      <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">Or continue with</FieldSeparator>
                      <Field className="grid grid-cols-2 gap-4">
                        <Button variant="outline" type="button" onClick={() => oauth("google")} disabled={!!busy || misconfigured}>
                          {busy === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
                          <span>Google</span>
                        </Button>
                        <Button variant="outline" type="button" onClick={() => oauth("github")} disabled={!!busy || misconfigured}>
                          {busy === "github" ? <Loader2 className="animate-spin" /> : <GitHubIcon />}
                          <span>GitHub</span>
                        </Button>
                      </Field>
                    </>
                  )}

                  <FieldDescription className="text-center">
                    {mode !== "magic" && !sentTo && (
                      <button type="button" className="mb-1 block w-full underline-offset-4 hover:underline" onClick={() => setMode("magic")}>
                        Email me a sign-in link instead
                      </button>
                    )}
                    {mode === "signup" || mode === "magic" || mode === "forgot" || sentTo ? (
                      <>
                        Already have an account?{" "}
                        <button type="button" className="underline underline-offset-4" onClick={() => { setSentTo(null); setMode("signin"); }}>
                          Sign in
                        </button>
                      </>
                    ) : (
                      <>
                        Don&apos;t have an account?{" "}
                        <button type="button" className="underline underline-offset-4" onClick={() => setMode("signup")}>
                          Sign up
                        </button>
                      </>
                    )}
                  </FieldDescription>
                </FieldGroup>
              </div>
              <div className="relative hidden bg-gradient-to-br from-brand-soft to-muted md:block">
                <div aria-hidden className="absolute inset-0 flex items-center justify-center gap-4 pb-24">
                  {(["chip", "cherry", "olive"] as const).map((t) => (
                    <TypeIcon key={t} type={t} className="size-20 bg-background shadow-sm" />
                  ))}
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-8 text-white">
                  <p className="text-xl font-semibold">Practice like it's the real thing.</p>
                  <p className="mt-1 text-sm text-white/80">Coding, system design and resume rounds with AI interviewers that probe, hint and score.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <FieldDescription className="px-6 text-center">
            By continuing, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.
          </FieldDescription>
        </div>
      </div>
    </div>
  );
}
