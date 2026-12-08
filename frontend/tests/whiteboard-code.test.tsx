import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// OctoDraw and Monaco don't run in jsdom: replace them with light stand-ins.
vi.mock("@octonote/octodraw", () => ({
  lightTheme: {},
  darkTheme: {},
  PALETTE_NAMES: [],
  listIconNames: () => [],
  validateDiagram: (source: string) => ({
    type: "flow",
    diagnostics: source.includes("[[") ? [{ severity: "error", message: "Unclosed bracket", line: 1, column: 1, endColumn: 2 }] : [],
    errors: [],
  }),
  renderSourceSvg: vi.fn(async (source: string) => ({ svg: `<svg xmlns="http://www.w3.org/2000/svg"><text>${source}</text></svg>`, width: 400, height: 200 })),
  renderCanvasSvg: vi.fn(() => ({ svg: "<svg/>", width: 100, height: 100 })),
  svgToPng: vi.fn(async () => new Blob(["png"], { type: "image/png" })),
  useCanvasHistory: (init: () => unknown) => {
    const [doc, setDoc] = useState(init);
    return { doc, change: setDoc, undo: () => {}, redo: () => {} };
  },
  OctoCanvas: () => <div data-testid="octo-canvas" />,
  OctoDiagram: ({ source }: { source: string }) => <div data-testid="octo-diagram">{source}</div>,
}));
vi.mock("@/lib/monaco", () => ({ monaco: {} }));
vi.mock("@/lib/octodraw-monaco", () => ({
  OCTODRAW_LANGUAGE: "octodraw",
  OCTODRAW_THEME: { light: "octodraw-light", dark: "octodraw-dark" },
  registerOctodrawLanguage: () => {},
  monaco: { editor: { setModelMarkers: () => {} }, MarkerSeverity: { Error: 8, Warning: 4 } },
}));
vi.mock("@monaco-editor/react", () => ({
  default: ({ value, onChange, options }: { value: string; onChange: (v: string) => void; options?: { ariaLabel?: string } }) => (
    <textarea aria-label={options?.ariaLabel ?? "editor"} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

import Whiteboard, { storageKeys, type WhiteboardExporter } from "@/features/interview/whiteboard/Whiteboard";
import { STARTER_SOURCE } from "@/features/interview/whiteboard/templates";

const SID = "sess-1";

function mount() {
  let exporter: WhiteboardExporter | null = null;
  const utils = render(<Whiteboard sessionId={SID} onReady={(e) => (exporter = e)} />);
  return { ...utils, exporter: () => exporter! };
}

describe("system design whiteboard: diagram as code", () => {
  beforeEach(() => localStorage.clear());

  it("opens in Code mode with the DSL editor and a live diagram of the starter", async () => {
    mount();
    expect(screen.getByRole("radio", { name: "Diagram as code" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText("OctoDraw diagram code editor")).toHaveValue(STARTER_SOURCE);
    expect(screen.getByTestId("octo-diagram")).toHaveTextContent("API gateway");
  });

  it("switches to Canvas mode and remembers mode and source per session", async () => {
    const user = userEvent.setup();
    const { unmount } = mount();
    fireEvent.change(screen.getByLabelText("OctoDraw diagram code editor"), { target: { value: "Web > API" } });
    await user.click(screen.getByRole("radio", { name: "Free-form canvas" }));
    expect(screen.getByTestId("octo-canvas")).toBeInTheDocument();
    expect(localStorage.getItem(storageKeys(SID).mode)).toBe("canvas");
    expect(localStorage.getItem(storageKeys(SID).source)).toBe("Web > API");
    unmount();

    mount();
    expect(screen.getByTestId("octo-canvas")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Diagram as code" }));
    expect(screen.getByLabelText("OctoDraw diagram code editor")).toHaveValue("Web > API");
  });

  it("keeps the last valid diagram and reports errors while the code doesn't parse", async () => {
    vi.useFakeTimers();
    mount();
    fireEvent.change(screen.getByLabelText("OctoDraw diagram code editor"), { target: { value: "A > B [[" } });
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByRole("status")).toHaveTextContent(/1 error: Unclosed bracket/);
    expect(screen.getByTestId("octo-diagram")).toHaveTextContent("API gateway"); // previous valid render
    vi.useRealTimers();
  });

  it("shares the DSL source and a PNG of it in Code mode", async () => {
    const { exporter } = mount();
    await waitFor(() => expect(exporter()).toBeTruthy());
    expect(exporter().mode?.()).toBe("code");
    expect(exporter().isEmpty()).toBe(false);
    expect(exporter().source()).toBe(STARTER_SOURCE.trim());
    const png = await exporter().image();
    expect(png?.type).toBe("image/png");
    const { renderSourceSvg } = await import("@octonote/octodraw");
    expect(renderSourceSvg).toHaveBeenCalledWith(STARTER_SOURCE, expect.objectContaining({ iconSet: "open" }));
  });

  it("loads a template from the Templates menu", async () => {
    const user = userEvent.setup();
    mount();
    screen.getByRole("button", { name: /templates/i }).focus();
    await user.keyboard("{Enter}");
    await user.click(await screen.findByRole("menuitem", { name: /URL shortener/i }));
    expect((screen.getByLabelText("OctoDraw diagram code editor") as HTMLTextAreaElement).value).toContain("title URL shortener");
  });
});
