import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { FullPageSpinner } from "@/components/app/full-page-spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getSupabase } from "@/lib/supabase";
import { safeNext } from "./LoginPage";

/** Supabase OAuth / magic link / recovery return. supabase-js exchanges the PKCE code on init. */
export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(params.get("error_description"));
  const next = safeNext(params.get("next"));

  useEffect(() => {
    if (error) return;
    let done = false;
    let unsub: (() => void) | undefined;
    const finish = () => {
      if (done) return;
      done = true;
      navigate(next, { replace: true });
    };
    void getSupabase().then((supabase) => {
      if (!supabase) return finish();
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (session || event === "PASSWORD_RECOVERY") finish();
      });
      unsub = () => data.subscription.unsubscribe();
      void supabase.auth.getSession().then(({ data: d }) => d.session && finish());
    });
    const t = setTimeout(() => !done && setError("We couldn't complete sign-in. The link may have expired."), 10000);
    return () => {
      unsub?.();
      clearTimeout(t);
    };
  }, [error, navigate, next]);

  if (error)
    return (
      <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-4 p-6">
        <Alert variant="destructive">
          <AlertTitle>Sign-in failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button asChild>
          <Link to="/login">Back to sign in</Link>
        </Button>
      </main>
    );
  return <FullPageSpinner label="Signing you in…" />;
}
