import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Building2, Check, ChevronsUpDown, FileText, Info, KeyRound, Loader2, Shuffle, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type UseFormReturn } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { KEY_SETTINGS_PATH, toastApiError } from "@/lib/provider-errors";
import { keyNudge } from "@/features/settings/ConnectProviderNudge";
import { ApiError } from "@/lib/api";
import { loadPrefs, loadSaveResume, storeSaveResume } from "@/lib/prefs";
import {
  fetchSavedResume,
  qk,
  saveResume,
  uploadResume,
  useAppConfig,
  useCompanies,
  useCreateSession,
  usePresets,
  useProviders,
  useQuestions,
  useSavedResumes,
} from "@/api/queries";
import type { Company, InterviewType, Language, SavedResumeSummary } from "@/api/types";
import { assets } from "@/components/app/brand";
import { ChoiceCard, ChoiceCardGroup } from "@/components/app/choice-card";
import { LANGUAGE_LABEL } from "@/components/app/language";
import { FileDrop } from "@/components/app/file-drop";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatRelative, LEVEL_LABEL, TYPE_LABEL } from "@/lib/format";
import { RESUMES_SETTINGS_PATH } from "@/features/settings/SavedResumesCard";
import { cn } from "@/lib/utils";
import {
  companyPrefill,
  DEFAULT_QUESTIONS,
  defaultValues,
  fromSearchParams,
  presetPrefill,
  setupSchema,
  STEP_FIELDS,
  toSearchParams,
  toSessionCreate,
  type SetupValues,
} from "./setup-schema";

const TYPE_TEXT: Record<InterviewType, string> = {
  coding: "Solve problems in a live editor and run your code.",
  system_design: "Design a system end to end and defend the trade-offs.",
  resume_jd: "Questions drawn from your resume and the job description.",
};
const STEPS = ["Type & mode", "Details", "Review"];
const ALL_LANGS: Language[] = ["python", "javascript", "typescript", "java", "cpp", "go"];
const STORE_KEY = "setup-long-fields";

function loadLongFields(): Pick<SetupValues, "resumeText" | "jdText"> {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return { resumeText: "", jdText: "" };
}

export default function SetupPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const create = useCreateSession();
  const [step, setStep] = useState(() => Math.min(2, Math.max(0, Number(params.get("step") ?? 0) || 0)));

  const initial = useMemo<SetupValues>(() => {
    const fromUrl = fromSearchParams(params);
    const base = defaultValues(fromUrl.interviewType ?? "coding");
    const merged = { ...base, ...fromUrl, ...loadLongFields() };
    return setupSchema.innerType().safeParse(merged).success ? merged : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const form = useForm<SetupValues>({ resolver: zodResolver(setupSchema), defaultValues: initial, mode: "onTouched" });
  const values = useWatch({ control: form.control }) as SetupValues;

  useEffect(() => {
    setParams(toSearchParams(values, step), { replace: true });
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ resumeText: values.resumeText, jdText: values.jdText }));
    } catch {
      /* ignore */
    }
  }, [values, step, setParams]);

  const next = async () => {
    const ok = await form.trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(2, s + 1));
  };

  const submit = form.handleSubmit(async (v) => {
    try {
      const created = await create.mutateAsync(toSessionCreate(v));
      sessionStorage.removeItem(STORE_KEY);
      navigate(`/app/interview/${created.id}?autostart=1`);
    } catch (e) {
      toastApiError(e, "Could not create the interview", navigate);
    }
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-h1">New interview</h2>
        <p className="text-muted-foreground">
          Step {step + 1} of 3 · {STEPS[step]}
        </p>
        <Progress value={((step + 1) / 3) * 100} className="mt-3 h-1.5" aria-label="Setup progress" />
      </div>

      <Form {...form}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (step < 2) void next();
            else void submit();
          }}
          noValidate
        >
          {step === 0 && <StepType form={form} />}
          {step === 1 && <StepDetails form={form} />}
          {step === 2 && <StepReview form={form} />}

          <div className="mt-6 flex items-center justify-between">
            <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ArrowLeft /> Back
            </Button>
            {step < 2 ? (
              <Button type="submit">
                Continue <ArrowRight />
              </Button>
            ) : (
              <Button type="submit" size="lg" disabled={create.isPending}>
                {create.isPending && <Loader2 className="animate-spin" />} Start interview
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

type StepProps = { form: UseFormReturn<SetupValues> };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Apply a company set's suggested level, focus, length and time. Fields the user (or a preset) already
 * set are kept; values the previously selected company filled in are replaced.
 */
function applyCompany(form: UseFormReturn<SetupValues>, company: Company | null, type: InterviewType, previous: Company | null, previousType: InterviewType = type) {
  const defaults = form.formState.defaultValues ?? {};
  const previousFill = companyPrefill(previous, previousType);
  const keep = (k: "level" | "focus" | "numQuestions" | "timeLimitMin") => {
    const current = form.getValues(k);
    if (k === "numQuestions" && current === DEFAULT_QUESTIONS[type]) return false;
    return !same(current, defaults[k]) && !same(current, previousFill[k]);
  };
  for (const [k, v] of Object.entries(companyPrefill(company, type, keep))) {
    form.setValue(k as keyof SetupValues, v as never, { shouldDirty: true });
  }
}

function StepType({ form }: StepProps) {
  const { data: companies } = useCompanies();
  return (
    <Card>
      <CardHeader>
        <CardTitle>What do you want to practice?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <FormField
          control={form.control}
          name="interviewType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Interview type</FormLabel>
              <FormControl>
                <ChoiceCardGroup
                  value={field.value}
                  onValueChange={(v) => {
                    const t = v as InterviewType;
                    const before = form.getValues("interviewType");
                    const company = companies?.find((c) => c.id === form.getValues("companyId")) ?? null;
                    field.onChange(t);
                    form.setValue("numQuestions", DEFAULT_QUESTIONS[t]);
                    form.setValue("language", t === "coding" ? (form.getValues("language") ?? "python") : null);
                    if (t !== "coding") form.setValue("questionId", null);
                    form.setValue("presetId", null);
                    // Keep the target company when it covers the new round (and refresh its suggestions).
                    if (company) applyCompany(form, company.interviewTypes.includes(t) ? company : null, t, company, before);
                  }}
                  className="sm:grid-cols-3"
                  aria-label="Interview type"
                >
                  {(Object.keys(TYPE_LABEL) as InterviewType[]).map((t) => (
                    <ChoiceCard key={t} value={t} title={TYPE_LABEL[t]} description={TYPE_TEXT[t]} image={assets.icons[t]} />
                  ))}
                </ChoiceCardGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="mode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mode</FormLabel>
              <FormControl>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={field.value}
                  onValueChange={(v) => v && field.onChange(v)}
                  className="w-full sm:w-auto"
                >
                  <ToggleGroupItem value="mock" className="flex-1 px-6">
                    Mock
                  </ToggleGroupItem>
                  <ToggleGroupItem value="practice" className="flex-1 px-6">
                    Practice
                  </ToggleGroupItem>
                </ToggleGroup>
              </FormControl>
              <FormDescription>
                {field.value === "mock"
                  ? "Realistic: no feedback until the end, up to 2 hints per question."
                  : "Coaching: live feedback after every answer, up to 3 hints per question."}
              </FormDescription>
            </FormItem>
          )}
        />
        <PresetPicker form={form} />
        <CompanyPicker form={form} />
      </CardContent>
    </Card>
  );
}

/** Optional interview style: pre-fills level, focus, length and time (all still editable). */
function PresetPicker({ form }: StepProps) {
  const { data: presets } = usePresets();
  const type = useWatch({ control: form.control, name: "interviewType" });
  const presetId = useWatch({ control: form.control, name: "presetId" });
  const options = (presets ?? []).filter((p) => p.interviewTypes.includes(type));
  if (!options.length) return null;

  const choose = (id: string) => {
    const preset = id === "custom" ? null : (options.find((p) => p.id === id) ?? null);
    for (const [k, v] of Object.entries(presetPrefill(preset, type))) {
      form.setValue(k as keyof SetupValues, v as never, { shouldDirty: true });
    }
  };

  return (
    <FormItem>
      <FormLabel>Interview style (optional)</FormLabel>
      <ChoiceCardGroup value={presetId ?? "custom"} onValueChange={choose} className="sm:grid-cols-2 lg:grid-cols-3" aria-label="Interview style">
        <ChoiceCard value="custom" title="Custom" description="Set the level, focus and length yourself." />
        {options.map((p) => (
          <ChoiceCard key={p.id} value={p.id} title={p.label} description={p.description} />
        ))}
      </ChoiceCardGroup>
      <FormDescription>A style pre-fills the next step. You can still change everything.</FormDescription>
    </FormItem>
  );
}

/** Optional target company: a format modelled on public descriptions; fills in what the user hasn't set. */
function CompanyPicker({ form }: StepProps) {
  const { data: companies, isLoading } = useCompanies();
  const [open, setOpen] = useState(false);
  const type = useWatch({ control: form.control, name: "interviewType" });
  const companyId = useWatch({ control: form.control, name: "companyId" });
  const options = (companies ?? []).filter((c) => c.interviewTypes.includes(type));
  const selected = options.find((c) => c.id === companyId) ?? null;
  if (!isLoading && !options.length) return null;

  const choose = (c: Company | null) => {
    applyCompany(form, c, type, selected);
    setOpen(false);
  };

  return (
    <FormItem>
      <FormLabel>Target company (optional)</FormLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={open} aria-label="Target company" className="w-full justify-between font-normal">
            <span className="flex items-center gap-2 truncate">
              <Building2 className="opacity-60" />
              {selected ? selected.name : "No specific company"}
            </span>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search companies…" />
            <CommandList>
              <CommandEmpty>{isLoading ? "Loading…" : "No companies found."}</CommandEmpty>
              <CommandGroup>
                <CommandItem value="no specific company" onSelect={() => choose(null)}>
                  No specific company
                  {!selected && <Check className="ml-auto" />}
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Companies">
                {options.map((c) => (
                  <CommandItem key={c.id} value={`${c.name} ${c.description}`} onSelect={() => choose(c)}>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{c.name}</span>
                      <span className="truncate text-xs text-muted-foreground">{c.description}</span>
                    </div>
                    {selected?.id === c.id && <Check className="ml-auto" />}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {selected ? (
        <div className="space-y-2 rounded-md border bg-muted/40 p-3 text-body-sm">
          <p>{selected.description}</p>
          {selected.values.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selected.values.map((v) => (
                <Badge key={v} variant="secondary" className="font-normal">
                  {v}
                </Badge>
              ))}
            </div>
          )}
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            {selected.disclaimer}
          </p>
        </div>
      ) : (
        <FormDescription>Practise a format modelled on a company's publicly described interviews. It fills in anything you haven't set.</FormDescription>
      )}
    </FormItem>
  );
}

function FocusChips({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim().replace(/,$/, "");
    if (t && !value.includes(t) && value.length < 10) onChange([...value, t]);
    setDraft("");
  };
  return (
    <div className="space-y-2">
      <Input
        value={draft}
        placeholder="e.g. graphs, dynamic programming — press Enter to add"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
        aria-label="Focus areas"
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((f) => (
            <Badge key={f} variant="secondary" className="gap-1 pr-1">
              {f}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== f))} aria-label={`Remove ${f}`} className="rounded-sm hover:bg-muted-foreground/20">
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function QuestionPicker({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const { data: questions, isLoading } = useQuestions();
  const [open, setOpen] = useState(false);
  const selected = questions?.find((q) => q.id === value);
  const groups = (["easy", "medium", "hard"] as const).map((d) => ({ d, items: questions?.filter((q) => q.difficulty === d) ?? [] }));
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between font-normal">
          {selected ? selected.title : value === null ? "Surprise me (picked for your level)" : "Choose a question"}
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search questions or topics…" />
          <CommandList>
            <CommandEmpty>{isLoading ? "Loading…" : "No questions found."}</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="surprise me"
                onSelect={() => {
                  onChange(null);
                  setOpen(false);
                }}
              >
                <Shuffle /> Surprise me
                {value === null && <Check className="ml-auto" />}
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            {groups.map(
              (g) =>
                g.items.length > 0 && (
                  <CommandGroup key={g.d} heading={g.d.charAt(0).toUpperCase() + g.d.slice(1)}>
                    {g.items.map((q) => (
                      <CommandItem
                        key={q.id}
                        value={`${q.title} ${q.topics.join(" ")}`}
                        onSelect={() => {
                          onChange(q.id);
                          setOpen(false);
                        }}
                      >
                        <span className="truncate">{q.title}</span>
                        <span className="ml-auto truncate text-xs text-muted-foreground">{q.topics.slice(0, 2).join(", ")}</span>
                        {value === q.id && <Check />}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ),
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function SavedResumePicker({ selected, onPick }: { selected: string | null; onPick: (r: SavedResumeSummary) => void }) {
  const { data: resumes } = useSavedResumes();
  if (!resumes?.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Use a saved résumé</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Saved résumés">
        {resumes.map((r) => (
          <Button
            key={r.id}
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={selected === r.id}
            className={cn("h-auto py-1.5", selected === r.id && "border-brand bg-accent/40")}
            onClick={() => onPick(r)}
          >
            <FileText aria-hidden />
            <span className="max-w-48 truncate">{r.name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              · {formatRelative(r.lastUsedAt ?? r.createdAt)} · {r.chars.toLocaleString()} chars
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function ResumeField({ form }: StepProps) {
  const { data: config } = useAppConfig();
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState<string | null>(null);
  const [save, setSave] = useState(loadSaveResume);
  const [selected, setSelected] = useState<string | null>(null);
  const fill = (text: string) => form.setValue("resumeText", text, { shouldValidate: true, shouldDirty: true });
  const onFile = async (f: File) => {
    setFile(f);
    setUploading(true);
    setError(null);
    setLimitHit(null);
    setSelected(null);
    try {
      const saved = save ? await saveResume(f) : null;
      const res = saved ?? (await uploadResume(f));
      fill(res.text);
      if (saved) {
        setSelected(saved.id);
        void qc.invalidateQueries({ queryKey: qk.resumes });
      }
      if (res.truncated) toast.info("Your resume was long, so only the first part is used.");
    } catch (e) {
      if (e instanceof ApiError && e.code === "resume_limit") setLimitHit(e.message);
      else setError(e instanceof Error ? e.message : "Could not read that file");
      setFile(null);
    } finally {
      setUploading(false);
    }
  };
  const onPick = async (r: SavedResumeSummary) => {
    setError(null);
    setLimitHit(null);
    setFile(null);
    setSelected(r.id);
    try {
      fill((await fetchSavedResume(r.id)).text);
      void qc.invalidateQueries({ queryKey: qk.resumes });
    } catch (e) {
      setSelected(null);
      setError(e instanceof Error ? e.message : "Could not load that résumé");
    }
  };
  return (
    <FormField
      control={form.control}
      name="resumeText"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Resume</FormLabel>
          <SavedResumePicker selected={selected} onPick={(r) => void onPick(r)} />
          <FileDrop
            file={file}
            uploading={uploading}
            error={error}
            maxMb={config?.maxUploadMb ?? 5}
            onFile={onFile}
            onClear={() => {
              setFile(null);
              setSelected(null);
              field.onChange("");
            }}
          />
          <div className="flex items-center gap-2">
            <Checkbox
              id="save-resume"
              checked={save}
              onCheckedChange={(v) => {
                setSave(v === true);
                storeSaveResume(v === true);
              }}
            />
            <Label htmlFor="save-resume" className="text-sm font-normal">
              Save to my résumés
            </Label>
          </div>
          {limitHit && (
            <p className="text-sm text-destructive" role="alert">
              {limitHit}{" "}
              <Link to={RESUMES_SETTINGS_PATH} className="text-brand hover:underline">
                Manage saved résumés
              </Link>
            </p>
          )}
          {(field.value || file) && (
            <FormControl>
              <Textarea {...field} rows={6} className="font-mono text-xs" aria-label="Extracted resume text (editable)" />
            </FormControl>
          )}
          <FormDescription>We remove your name, email and phone before the interviewer sees it. You can edit the extracted text.</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function StepDetails({ form }: StepProps) {
  const { data: config } = useAppConfig();
  const type = useWatch({ control: form.control, name: "interviewType" });
  const questionId = useWatch({ control: form.control, name: "questionId" });
  const languages = config?.languages?.length ? config.languages : ALL_LANGS;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Interview details</CardTitle>
        <CardDescription>{TYPE_LABEL[type]} round</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target role</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g. Backend Engineer" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Level</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.entries(LEVEL_LABEL).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {type === "coding" && (
          <>
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Language</FormLabel>
                  <Select value={field.value ?? ""} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a language" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {languages.map((l) => (
                        <SelectItem key={l} value={l}>
                          {LANGUAGE_LABEL[l]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="questionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Question</FormLabel>
                  <QuestionPicker value={field.value} onChange={field.onChange} />
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}

        <FormField
          control={form.control}
          name="focus"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Focus areas (optional)</FormLabel>
              <FocusChips value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )}
        />

        {!(type === "coding" && questionId) && (
          <FormField
            control={form.control}
            name="numQuestions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Questions: <span className="tabular-nums">{field.value}</span>
                </FormLabel>
                <FormControl>
                  <Slider min={1} max={8} step={1} value={[field.value]} onValueChange={([v]) => field.onChange(v)} aria-label="Number of questions" />
                </FormControl>
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="timeLimitMin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Time limit: <span className="tabular-nums">{field.value} min</span>
              </FormLabel>
              <FormControl>
                <Slider min={10} max={120} step={5} value={[field.value]} onValueChange={([v]) => field.onChange(v)} aria-label="Time limit in minutes" />
              </FormControl>
            </FormItem>
          )}
        />

        {(type === "resume_jd" || type === "system_design") && (
          <div className="space-y-6 sm:col-span-2">
            {type === "resume_jd" && <ResumeField form={form} />}
            <FormField
              control={form.control}
              name="jdText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job description {type === "system_design" && "(optional)"}</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={6} placeholder="Paste the job description here" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StepReview({ form }: StepProps) {
  const { data: providers, isLoading } = useProviders();
  const { data: config } = useAppConfig();
  const { data: companies } = useCompanies();
  const v = useWatch({ control: form.control }) as SetupValues;
  const company = companies?.find((c) => c.id === v.companyId);
  const all = providers ?? [];
  const configured = all.filter((p) => p.configured);
  const trialUsed = keyNudge(all) === "trial-used";
  const preferred = loadPrefs().provider;
  const selected =
    configured.find((p) => p.name === v.provider) ??
    configured.find((p) => p.name === preferred) ??
    configured.find((p) => p.name === config?.defaultProvider) ??
    configured[0];

  useEffect(() => {
    // Pick a usable provider (the saved default first); drop a selection that isn't usable anymore.
    if (selected && v.provider !== selected.name && !configured.some((p) => p.name === v.provider)) form.setValue("provider", selected.name);
  }, [v.provider, selected, configured, form]);

  const rows: [string, string][] = [
    ["Interview", TYPE_LABEL[v.interviewType]],
    ["Mode", v.mode === "mock" ? "Mock" : "Practice"],
    ...(company ? ([["Target company", company.name]] as [string, string][]) : []),
    ["Role", `${v.role} · ${LEVEL_LABEL[v.level]}`],
    ...(v.interviewType === "coding" && v.language ? ([["Language", LANGUAGE_LABEL[v.language]]] as [string, string][]) : []),
    ["Questions", v.interviewType === "coding" && v.questionId ? "1 (selected)" : String(v.numQuestions)],
    ["Time limit", `${v.timeLimitMin} minutes`],
    ...(v.focus.length ? ([["Focus", v.focus.join(", ")]] as [string, string][]) : []),
    ...(v.resumeText ? ([["Resume", `${v.resumeText.length.toLocaleString()} characters`]] as [string, string][]) : []),
    ...(v.jdText ? ([["Job description", `${v.jdText.length.toLocaleString()} characters`]] as [string, string][]) : []),
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review and start</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[10rem_1fr]">
          {rows.map(([k, val]) => (
            <div key={k} className="contents">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium">{val}</dd>
            </div>
          ))}
        </dl>
        {!isLoading && configured.length === 0 && (
          <Alert>
            <KeyRound />
            <AlertTitle>{trialUsed ? "You've used your free interview" : "Connect an AI provider to start"}</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              {trialUsed ? "Add your own Anthropic Claude or OpenAI API key to keep practicing." : "Add your Anthropic Claude or OpenAI API key."} It's encrypted on
              the server and only used for your interviews.
              <Button size="sm" asChild>
                <Link to={KEY_SETTINGS_PATH}>
                  <KeyRound /> Add API key
                </Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="provider"
            render={({ field }) => (
              <FormItem>
                <FormLabel>AI provider</FormLabel>
                <Select
                  value={field.value ?? ""}
                  onValueChange={(p) => {
                    field.onChange(p);
                    form.setValue("model", null);
                  }}
                  disabled={isLoading || !configured.length}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={isLoading ? "Loading…" : "Add an API key first"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {all.map((p) => (
                      <SelectItem key={p.name} value={p.name} disabled={!p.configured}>
                        <span>{p.label}</span>
                        <span className="text-muted-foreground">
                          {p.source === "user" ? "· your key" : p.source === "server" ? (p.freeSessionsLeft != null ? `· ${p.freeSessionsLeft} free interview${p.freeSessionsLeft === 1 ? "" : "s"} left` : "· server key") : p.source === "local" ? "· on this machine" : "· no key"}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {all.some((p) => !p.configured && p.supportsUserKeys) && configured.length > 0 && (
                  <FormDescription>
                    Want another provider?{" "}
                    <Link to={KEY_SETTINGS_PATH} className="text-brand hover:underline">
                      Add an API key
                    </Link>
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model</FormLabel>
                {selected?.models?.length ? (
                  <Select value={field.value ?? selected.defaultModel ?? ""} onValueChange={(m) => field.onChange(m)}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {selected.models.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <FormControl>
                    <Input
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value || null)}
                      placeholder={selected?.defaultModel ?? "Default"}
                    />
                  </FormControl>
                )}
                <FormDescription>
                  {selected?.source === "local"
                    ? "Runs on this machine with Ollama. Larger models are smarter but slower."
                    : `Leave blank to use ${selected?.source === "user" ? "the model saved with your key" : "the default"}.`}
                </FormDescription>
              </FormItem>
            )}
          />
        </div>
      </CardContent>
      <CardFooter className={cn("text-body-sm text-muted-foreground")}>
        Plan about {v.timeLimitMin} minutes. You can end early and still get a report.
      </CardFooter>
    </Card>
  );
}
