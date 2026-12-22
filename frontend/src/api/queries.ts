import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, authHeaders, toApiError } from "@/lib/api";
import { apiUrl } from "@/lib/config";
import type {
  AdminCosts,
  AppConfig,
  CodeState,
  Company,
  DrillsResponse,
  IngestResponse,
  MeResponse,
  Preset,
  ProviderInfo,
  QuestionSummary,
  RunRequest,
  RunResult,
  SessionCreate,
  SessionCreated,
  SessionDetail,
  SessionSummary,
  ProviderKey,
  ProviderKeyIn,
  ProviderKeyTestResult,
  SavedResume,
  SavedResumeSummary,
} from "./types";

export const qk = {
  config: ["config"] as const,
  me: ["me"] as const,
  providers: ["providers"] as const,
  questions: ["questions"] as const,
  sessions: ["sessions"] as const,
  session: (id: string) => ["session", id] as const,
  presets: ["presets"] as const,
  companies: ["companies"] as const,
  drills: ["drills"] as const,
  providerKeys: ["provider-keys"] as const,
  resumes: ["resumes"] as const,
  adminCosts: (days: number) => ["admin-costs", days] as const,
};

export const fetchConfig = () => api<AppConfig>("/config");

export function useMe(enabled = true) {
  return useQuery({ queryKey: qk.me, queryFn: () => api<MeResponse>("/auth/me"), enabled, staleTime: 5 * 60_000 });
}

export function useAppConfig() {
  return useQuery({ queryKey: qk.config, queryFn: fetchConfig, staleTime: Infinity });
}

export function useProviders() {
  return useQuery({ queryKey: qk.providers, queryFn: () => api<ProviderInfo[]>("/providers"), staleTime: 5 * 60_000 });
}

export function useProviderKeys(enabled = true) {
  return useQuery({ queryKey: qk.providerKeys, queryFn: () => api<ProviderKey[]>("/provider-keys"), enabled });
}

function useInvalidateProviders() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: qk.providers });
    void qc.invalidateQueries({ queryKey: qk.providerKeys });
  };
}

export function useSaveProviderKey() {
  const invalidate = useInvalidateProviders();
  return useMutation({
    mutationFn: ({ provider, ...body }: ProviderKeyIn & { provider: string }) =>
      api<ProviderKey>(`/provider-keys/${provider}`, { method: "PUT", json: body }),
    onSuccess: invalidate,
  });
}

export function useTestProviderKey() {
  const invalidate = useInvalidateProviders();
  return useMutation({
    mutationFn: (provider: string) => api<ProviderKeyTestResult>(`/provider-keys/${provider}/test`, { method: "POST" }),
    onSuccess: invalidate,
  });
}

export function useDeleteProviderKey() {
  const invalidate = useInvalidateProviders();
  return useMutation({
    mutationFn: (provider: string) => api<void>(`/provider-keys/${provider}`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

export function useAdminCosts(days: number, enabled = true) {
  return useQuery({
    queryKey: qk.adminCosts(days),
    queryFn: () => api<AdminCosts>(`/admin/costs?days=${days}`),
    enabled,
    placeholderData: (prev) => prev, // keep the last range on screen while the next one loads
  });
}

export function useQuestions(enabled = true) {
  return useQuery({ queryKey: qk.questions, queryFn: () => api<QuestionSummary[]>("/questions"), enabled, staleTime: 10 * 60_000 });
}

export function useSessions() {
  return useQuery({ queryKey: qk.sessions, queryFn: () => api<SessionSummary[]>("/sessions") });
}

export function useSession(id: string | undefined) {
  return useQuery({
    queryKey: qk.session(id ?? ""),
    queryFn: () => api<SessionDetail>(`/sessions/${id}`),
    enabled: !!id,
  });
}

export function useCreateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SessionCreate) => api<SessionCreated>("/sessions", { method: "POST", json: body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.sessions }),
  });
}

export function useDeleteSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/sessions/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.sessions }),
  });
}

export function useDeleteAllSessions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>("/sessions", { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.sessions });
      void qc.invalidateQueries({ queryKey: qk.drills });
    },
  });
}

export function usePresets() {
  return useQuery({ queryKey: qk.presets, queryFn: () => api<Preset[]>("/presets"), staleTime: 10 * 60_000 });
}

export function useCompanies() {
  return useQuery({ queryKey: qk.companies, queryFn: () => api<Company[]>("/companies"), staleTime: 10 * 60_000 });
}

export function useDrills() {
  return useQuery({ queryKey: qk.drills, queryFn: () => api<DrillsResponse>("/drills") });
}

/** Fetch an authenticated attachment as an object URL (caller revokes it). */
export async function fetchAttachmentUrl(sessionId: string, messageId: number, index = 0): Promise<string> {
  const res = await fetch(apiUrl(`/sessions/${sessionId}/attachments/${messageId}/${index}`), { headers: await authHeaders() });
  if (!res.ok) throw await toApiError(res);
  return URL.createObjectURL(await res.blob());
}

export function useSaveCode(id: string) {
  return useMutation({
    mutationFn: (body: CodeState) => api<void>(`/sessions/${id}/code`, { method: "PUT", json: body }),
  });
}

export function useRunCode(id: string) {
  return useMutation({
    mutationFn: (body: RunRequest) => api<RunResult>(`/sessions/${id}/run`, { method: "POST", json: body }),
  });
}

async function postFile<T>(path: string, file: File): Promise<T> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(apiUrl(path), { method: "POST", headers: await authHeaders(), body: form });
  if (!res.ok) throw await toApiError(res);
  return res.json() as Promise<T>;
}

/** Extract a résumé's text for this session only (nothing is saved). */
export const uploadResume = (file: File) => postFile<IngestResponse>("/ingest/resume", file);

/** Extract and save a résumé to the user's list (409 `resume_limit` when the list is full). */
export const saveResume = (file: File) => postFile<SavedResume>("/resumes", file);

/** A saved résumé with its text (also marks it as just used). */
export const fetchSavedResume = (id: string) => api<SavedResume>(`/resumes/${id}`);

export function useSavedResumes(enabled = true) {
  return useQuery({ queryKey: qk.resumes, queryFn: () => api<SavedResumeSummary[]>("/resumes"), enabled });
}

export function useRenameResume() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => api<SavedResumeSummary>(`/resumes/${id}`, { method: "PATCH", json: { name } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.resumes }),
  });
}

export function useDeleteResume() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/resumes/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.resumes }),
  });
}

export function useDeleteAllResumes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>("/resumes", { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.resumes }),
  });
}

export async function downloadExport(id: string): Promise<void> {
  const res = await fetch(apiUrl(`/sessions/${id}/export.md`), { headers: await authHeaders() });
  if (!res.ok) throw await toApiError(res);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `interview-${id.slice(0, 8)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
