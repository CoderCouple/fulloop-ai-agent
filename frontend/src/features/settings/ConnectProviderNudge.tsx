import { KeyRound, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useProviders } from "@/api/queries";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { KEY_SETTINGS_PATH } from "@/lib/provider-errors";

const DISMISS_KEY = "nudge-connect-provider-dismissed";

/** First-run prompt shown when no AI provider is usable for this user. */
export function ConnectProviderNudge() {
  const { data: providers, isLoading } = useProviders();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  if (isLoading || dismissed || !providers || providers.some((p) => p.configured)) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage unavailable */
    }
  };

  return (
    <Alert className="border-brand/40 bg-brand-soft/50 pr-12">
      <KeyRound className="text-brand" />
      <AlertTitle>Connect an AI provider to start interviewing</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center gap-3">
        Add your Anthropic Claude or OpenAI API key. It's encrypted on the server and only used for your own interviews.
        <Button size="sm" asChild>
          <Link to={KEY_SETTINGS_PATH}>
            <KeyRound /> Add API key
          </Link>
        </Button>
      </AlertDescription>
      <Button size="icon" variant="ghost" className="absolute top-2 right-2 size-7" onClick={dismiss} aria-label="Dismiss">
        <X />
      </Button>
    </Alert>
  );
}
