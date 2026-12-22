import { act, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setVoiceEnabled, useVoice } from "@/features/interview/useVoice";
import SettingsPage from "@/features/settings/SettingsPage";
import { renderWithProviders } from "./utils";

function queryWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("voice on/off", () => {
  const original = window.speechSynthesis;
  afterEach(() => {
    act(() => setVoiceEnabled(true));
    Object.defineProperty(window, "speechSynthesis", { value: original, configurable: true });
  });

  it("turns dictation and read-aloud off for every voice hook on the page", () => {
    (window as { SpeechRecognition?: unknown }).SpeechRecognition = class {};
    const cancel = vi.fn();
    Object.defineProperty(window, "speechSynthesis", { value: { speak: vi.fn(), cancel }, configurable: true });
    const a = renderHook(() => useVoice(), { wrapper: queryWrapper() });
    const b = renderHook(() => useVoice(), { wrapper: queryWrapper() });
    expect(a.result.current.enabled).toBe(true);
    expect(a.result.current.canListen && a.result.current.canSpeak).toBe(true);

    act(() => setVoiceEnabled(false));
    for (const h of [a, b]) {
      expect(h.result.current.enabled).toBe(false);
      expect(h.result.current.canListen).toBe(false);
      expect(h.result.current.canSpeak).toBe(false);
    }
    expect(cancel).toHaveBeenCalled(); // anything being read aloud stops
    expect(localStorage.getItem("voice-enabled")).toBe("0");
  });

  it("has a switch in Settings", async () => {
    renderWithProviders(<SettingsPage />);
    const toggle = await screen.findByRole("switch", { name: /voice features/i });
    expect(toggle).toBeChecked();
    await userEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(localStorage.getItem("voice-enabled")).toBe("0");
  });
});
