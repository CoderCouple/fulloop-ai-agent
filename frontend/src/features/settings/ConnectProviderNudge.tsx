import { KeyRound, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useProviders } from "@/api/queries";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { KEY_SETTINGS_PATH } from "@/lib/provider-errors";

const DISMISS_KEY = "nudge-connect-provider-dismissed";

type Provider = { configured: boolean; source?: string | null; freeSessionsLeft?: number | null };

/** What to tell the user: nothing (a provider is usable without limit), a free trial, or "add a key". */
export function keyNudge(providers: Provider[]): "none" | "trial" | "trial-used" | "connect" {
  const usable = providers.filter((p) => p.configured);
  if (usable.some((p) => p.source !== "server" || p.freeSessionsLeft == null)) return "none";
  if (usable.length > 0) return "trial";
  return providers.some((p) => p.source === "server" && p.freeSessionsLeft === 0) ? "trial-used" : "connect";
}

const COPY = {
  trial: {
    title: "Your first interview is free",
    body: "It runs on our AI key. To keep practicing after that, add your own Anthropic Claude or OpenAI API key. It's encrypted on the server and only used for your own interviews.",
  },
  "trial-used": {
    title: "You've used your free interview",
    body: "Add your own Anthropic Claude or OpenAI API key to keep practicing. It's encrypted on the server and only used for your own interviews.",
  },
  connect: {
    title: "Connect an AI provider to start interviewing",
    body: "Add your Anthropic Claude or OpenAI API key. It's encrypted on the server and only used for your own interviews.",
  },
} as const;

/** First-run prompt shown when the user has no AI provider of their own. */
export function ConnectProviderNudge() {
  const { data: providers, isLoading } = useProviders();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const kind = providers ? keyNudge(providers) : "none";
  if (isLoading || dismissed || kind === "none") return null;
  const copy = COPY[kind];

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
      <AlertTitle>{copy.title}</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center gap-3">
        {copy.body}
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
