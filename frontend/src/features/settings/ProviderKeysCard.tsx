import { CheckCircle2, ExternalLink, Eye, EyeOff, KeyRound, Loader2, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router";
import { toast } from "sonner";
import { useAppConfig, useDeleteProviderKey, useProviderKeys, useProviders, useSaveProviderKey, useTestProviderKey } from "@/api/queries";
import type { ProviderInfo, ProviderKey } from "@/api/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelative } from "@/lib/format";
import { loadPrefs, savePrefs } from "@/lib/prefs";

/** Providers that accept a personal API key, and where users create one. */
export const KEY_PROVIDERS: Record<string, { label: string; keyUrl: string; placeholder: string }> = {
  anthropic: { label: "Anthropic Claude", keyUrl: "https://console.anthropic.com/settings/keys", placeholder: "sk-ant-…" },
  openai: { label: "OpenAI", keyUrl: "https://platform.openai.com/api-keys", placeholder: "sk-…" },
};

const CLAUDE_MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5", note: "Most capable · default" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", note: "Faster, lower cost" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", note: "Fastest, lowest cost" },
];
const CUSTOM = "__custom";

function StatusBadge({ source }: { source: ProviderInfo["source"] }) {
  if (source === "user")
    return (
      <Badge className="bg-brand text-brand-foreground">
        <KeyRound /> Your key
      </Badge>
    );
  if (source === "server") return <Badge variant="secondary">Server key</Badge>;
  if (source === "local") return <Badge variant="secondary">On this machine</Badge>;
  return <Badge variant="outline">Not set</Badge>;
}

export function ProviderKeysCard() {
  const { data: config } = useAppConfig();
  const { data: providers, isLoading } = useProviders();
  const allowUserKeys = config?.allowUserKeys !== false;
  const { data: keys } = useProviderKeys(allowUserKeys);
  const [editing, setEditing] = useState<string | null>(null);
  const [prefs, setPrefs] = useState(loadPrefs);
  const { hash } = useLocation();
  const cardRef = useRef<HTMLDivElement>(null);

  // Links like /app/settings#ai-providers land on this card.
  useEffect(() => {
    if (hash === "#ai-providers" && !isLoading) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, isLoading]);

  const rows = (providers ?? []).filter((p) => p.name in KEY_PROVIDERS);
  const local = providers?.find((p) => p.name === "ollama");
  const usable = (providers ?? []).filter((p) => p.configured);
  const keyFor = (name: string) => keys?.find((k) => k.provider === name);

  const setDefault = (value: string) => {
    const next = { provider: value === "__server" ? null : value, model: null };
    setPrefs(next);
    savePrefs(next);
    toast.success(value === "__server" ? "New interviews use the server default" : `New interviews use ${usable.find((p) => p.name === value)?.label}`);
  };

  return (
    <Card id="ai-providers" ref={cardRef} className="scroll-mt-20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-5 text-brand" aria-hidden /> AI providers
        </CardTitle>
        <CardDescription>
          Choose which AI runs your interviews{allowUserKeys ? " and connect your own API key" : ""}.{" "}
          {allowUserKeys && "Keys are encrypted on the server and never shown again."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!allowUserKeys && (
          <Alert>
            <ShieldCheck />
            <AlertDescription>This server manages API keys for you. Personal keys are turned off.</AlertDescription>
          </Alert>
        )}

        <ul className="divide-y rounded-lg border" aria-label="Providers">
          {isLoading &&
            [0, 1].map((i) => (
              <li key={i} className="flex items-center gap-3 p-4">
                <Skeleton className="size-9 rounded-md" />
                <Skeleton className="h-4 w-48" />
              </li>
            ))}
          {rows.map((p) => (
            <ProviderRow key={p.name} provider={p} stored={keyFor(p.name)} allowUserKeys={allowUserKeys} onEdit={() => setEditing(p.name)} />
          ))}
          {local && <LocalProviderRow provider={local} />}
        </ul>

        <Separator />

        <div className="space-y-3">
          <div>
            <p className="font-medium">Default provider</p>
            <p className="text-body-sm text-muted-foreground">Pre-selected when you start a new interview. Stored in this browser.</p>
          </div>
          <RadioGroup value={prefs.provider ?? "__server"} onValueChange={setDefault} className="grid gap-2 sm:grid-cols-3" aria-label="Default provider">
            {[{ name: "__server", label: "Server default", configured: true } as Pick<ProviderInfo, "name" | "label" | "configured">, ...rows, ...(local ? [local] : [])].map((p) => (
              <Label
                key={p.name}
                htmlFor={`default-${p.name}`}
                className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 has-[button:disabled]:cursor-not-allowed has-[button:disabled]:opacity-50 has-[button[data-state=checked]]:border-brand has-[button[data-state=checked]]:bg-brand-soft/60"
              >
                <RadioGroupItem id={`default-${p.name}`} value={p.name} disabled={!p.configured} />
                {p.label}
              </Label>
            ))}
          </RadioGroup>
        </div>
      </CardContent>

      {editing && (
        <KeyDialog
          provider={editing}
          stored={keyFor(editing)}
          defaultModel={rows.find((r) => r.name === editing)?.defaultModel ?? null}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  );
}

function LocalProviderRow({ provider }: { provider: ProviderInfo }) {
  const n = provider.models?.length ?? 0;
  return (
    <li className="flex items-center gap-3 p-4" data-testid="provider-row-ollama">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted text-sm font-semibold" aria-hidden>
        O
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{provider.label}</span>
          <StatusBadge source={provider.source} />
        </div>
        <p className="truncate text-body-sm text-muted-foreground">
          {n ? `No key needed · ${provider.defaultModel} · ${n} model${n === 1 ? "" : "s"} installed` : provider.note}
        </p>
      </div>
    </li>
  );
}

function ProviderRow({ provider, stored, allowUserKeys, onEdit }: { provider: ProviderInfo; stored?: ProviderKey; allowUserKeys: boolean; onEdit: () => void }) {
  const test = useTestProviderKey();
  const remove = useDeleteProviderKey();
  const meta = KEY_PROVIDERS[provider.name];
  const hasOwn = provider.source === "user";

  const runTest = async () => {
    try {
      const r = await test.mutateAsync(provider.name);
      if (r.ok) toast.success(r.message);
      else toast.error(r.message);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not test the key");
    }
  };

  const runRemove = async () => {
    try {
      await remove.mutateAsync(provider.name);
      toast.success(`${meta.label} key removed`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove the key");
    }
  };

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center" data-testid={`provider-row-${provider.name}`}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted text-sm font-semibold" aria-hidden>
          {meta.label.charAt(0)}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{meta.label}</span>
            <StatusBadge source={provider.source} />
          </div>
          <p className="truncate text-body-sm text-muted-foreground">
            {hasOwn ? (
              <>
                <span className="font-mono">{provider.keyHint}</span>
                {stored?.model || provider.defaultModel ? ` · ${stored?.model ?? provider.defaultModel}` : ""}
                {stored?.lastVerifiedAt ? ` · checked ${formatRelative(stored.lastVerifiedAt)}` : ""}
              </>
            ) : provider.source === "server" ? (
              `Provided by this server${provider.defaultModel ? ` · ${provider.defaultModel}` : ""}${
                provider.freeSessionsLeft != null ? ` · ${provider.freeSessionsLeft} free interview${provider.freeSessionsLeft === 1 ? "" : "s"} left` : ""
              }`
            ) : (
              "Add a key to use this provider."
            )}
          </p>
        </div>
      </div>
      {allowUserKeys && (
        <div className="flex shrink-0 flex-wrap gap-2">
          {hasOwn ? (
            <>
              <Button size="sm" variant="outline" onClick={() => void runTest()} disabled={test.isPending}>
                {test.isPending ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Test
              </Button>
              <Button size="sm" variant="outline" onClick={onEdit}>
                Replace
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" aria-label={`Remove ${meta.label} key`} disabled={remove.isPending}>
                    <Trash2 />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove your {meta.label} key?</AlertDialogTitle>
                    <AlertDialogDescription>
                      New interviews will use the server's key if there is one; otherwise you'll need to add a key again.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void runRemove()}>Remove key</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : (
            <Button size="sm" onClick={onEdit}>
              <KeyRound /> Add key
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

function KeyDialog({ provider, stored, defaultModel, onClose }: { provider: string; stored?: ProviderKey; defaultModel: string | null; onClose: () => void }) {
  const meta = KEY_PROVIDERS[provider];
  const isClaude = provider === "anthropic";
  const save = useSaveProviderKey();
  const keyId = useId();
  const modelId = useId();
  const [apiKey, setApiKey] = useState("");
  const [show, setShow] = useState(false);
  const initialModel = stored?.model ?? (isClaude ? defaultModel ?? CLAUDE_MODELS[0].id : "");
  const [model, setModel] = useState(initialModel ?? "");
  const [claudeChoice, setClaudeChoice] = useState(CLAUDE_MODELS.some((m) => m.id === initialModel) ? initialModel : CUSTOM);
  const [error, setError] = useState<string | null>(null);

  // Never keep the key in memory once the dialog closes.
  useEffect(() => () => setApiKey(""), []);

  const effectiveModel = isClaude && claudeChoice !== CUSTOM ? claudeChoice : model.trim();
  const canSubmit = apiKey.trim().length >= 10 && (isClaude || effectiveModel.length > 0) && !save.isPending;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await save.mutateAsync({ provider, apiKey: apiKey.trim(), model: effectiveModel || null });
      setApiKey("");
      toast.success(`${meta.label} key saved and verified`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the key");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={(e) => void submit(e)} className="space-y-5">
          <DialogHeader>
            <DialogTitle>{stored ? "Replace" : "Add"} your {meta.label} key</DialogTitle>
            <DialogDescription>
              We check the key with a read-only request, then store it encrypted. It's never shown again; only the last 4 characters are kept as a hint.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor={keyId}>API key</Label>
            <div className="relative">
              <Input
                id={keyId}
                type={show ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={meta.placeholder}
                autoComplete="off"
                spellCheck={false}
                className="pr-10 font-mono"
                aria-invalid={!!error}
                autoFocus
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="absolute top-1/2 right-1 size-7 -translate-y-1/2"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide key" : "Show key"}
              >
                {show ? <EyeOff /> : <Eye />}
              </Button>
            </div>
            <a href={meta.keyUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-body-sm text-brand hover:underline">
              Get a {meta.label} API key <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>

          <div className="space-y-2">
            <Label htmlFor={modelId}>Model</Label>
            {isClaude ? (
              <>
                <Select value={claudeChoice} onValueChange={setClaudeChoice}>
                  <SelectTrigger id={modelId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLAUDE_MODELS.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.label} <span className="text-muted-foreground">· {m.note}</span>
                      </SelectItem>
                    ))}
                    <SelectItem value={CUSTOM}>Other model id…</SelectItem>
                  </SelectContent>
                </Select>
                {claudeChoice === CUSTOM && (
                  <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="claude-…" aria-label="Custom Claude model id" className="font-mono" />
                )}
              </>
            ) : (
              <>
                <Input id={modelId} value={model} onChange={(e) => setModel(e.target.value)} placeholder="Model id" className="font-mono" required />
                <p className="text-body-sm text-muted-foreground">e.g. your preferred GPT model id. Required for OpenAI.</p>
              </>
            )}
          </div>

          {error && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit}>
              {save.isPending ? <Loader2 className="animate-spin" /> : <ShieldCheck />} Verify &amp; save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
