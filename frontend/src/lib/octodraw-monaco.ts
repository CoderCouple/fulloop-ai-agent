// OctoDraw diagram-as-code language for our locally bundled Monaco (adapted from the user's
// octodraw-playground: tokens, editor themes and `[icon: …]` / `[color: …]` completions).
import { darkTheme, lightTheme, listIconNames, PALETTE_NAMES, type Theme } from "@octonote/octodraw";

import { monaco } from "./monaco";

export const OCTODRAW_LANGUAGE = "octodraw";
export const OCTODRAW_THEME = { light: "octodraw-light", dark: "octodraw-dark" } as const;

let registered = false;

function defineTheme(name: string, theme: Theme, base: "vs" | "vs-dark") {
  const light = theme.scheme === "light";
  monaco.editor.defineTheme(name, {
    base,
    inherit: true,
    rules: [
      // Keywords use the Fulloop brand purple.
      { token: "keyword", foreground: light ? "473bce" : "a59cf5", fontStyle: "bold" },
      { token: "operator", foreground: light ? "db2777" : "f9a8d4", fontStyle: "bold" },
      { token: "string.label", foreground: light ? "0f766e" : "5eead4" },
      { token: "attribute.name", foreground: light ? "2563eb" : "93c5fd" },
      { token: "attribute.value", foreground: light ? "b45309" : "fcd34d" },
      { token: "comment", foreground: light ? "a1a1aa" : "71717a", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": theme.color.surface,
      "editor.foreground": theme.color.text,
      "editorLineNumber.foreground": theme.color.textSubtle,
      "editorLineNumber.activeForeground": theme.color.textMuted,
      "editor.lineHighlightBackground": theme.color.hover,
      "editor.lineHighlightBorder": "#00000000",
      "editorGutter.background": theme.color.surface,
      "editorWidget.background": theme.color.raised,
      "editorWidget.border": theme.color.border,
      "editorSuggestWidget.background": theme.color.raised,
      "editorSuggestWidget.border": theme.color.border,
    },
  });
}

/** Registers the language, themes and completions once (safe to call repeatedly). */
export function registerOctodrawLanguage(): void {
  if (registered) return;
  registered = true;

  monaco.languages.register({ id: OCTODRAW_LANGUAGE });
  monaco.languages.setMonarchTokensProvider(OCTODRAW_LANGUAGE, {
    tokenizer: {
      root: [
        [/\/\/.*$/, "comment"],
        [/^\s*(direction|colorMode|styleMode|typeface|wrap|title|notation|autoNumber|activate|deactivate)\b/, "keyword"],
        [/^\s*(loop|alt|opt|par|break|else|and)(?=\s*[[{])/, "keyword"],
        [/^\s*(legend|flow)\b/, "keyword"],
        [/"[^"]*"/, "string"],
        [/\[/, { token: "delimiter.bracket", next: "@props" }],
        [/(<>|-->|--|\s-\s|>|<)/, "operator"],
        [/:.*?(?=\[|$)/, "string.label"],
        [/[{}]/, "delimiter.curly"],
        [/,/, "delimiter"],
      ],
      props: [
        [/\]/, { token: "delimiter.bracket", next: "@pop" }],
        [/[A-Za-z]+(?=\s*:)/, "attribute.name"],
        [/"[^"]*"/, "attribute.value"],
        [/:\s*[^,\]]+/, "attribute.value"],
        [/,/, "delimiter"],
      ],
    },
  });
  monaco.languages.setLanguageConfiguration(OCTODRAW_LANGUAGE, {
    comments: { lineComment: "//" },
    brackets: [
      ["{", "}"],
      ["[", "]"],
    ],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: '"', close: '"' },
    ],
    indentationRules: { increaseIndentPattern: /\{\s*$/, decreaseIndentPattern: /^\s*\}/ },
  });

  defineTheme(OCTODRAW_THEME.light, lightTheme, "vs");
  defineTheme(OCTODRAW_THEME.dark, darkTheme, "vs-dark");

  // Only the open-source icon set ships with this app (no vendor/Eraser catalogs).
  const iconNames = listIconNames();
  monaco.languages.registerCompletionItemProvider(OCTODRAW_LANGUAGE, {
    triggerCharacters: [":", " ", "-"],
    provideCompletionItems(model, position) {
      const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
      const match = /\b(icon|color)\s*:\s*([\w-]*)$/.exec(before);
      if (!match) return { suggestions: [] };
      const typed = match[2] ?? "";
      const range = new monaco.Range(position.lineNumber, position.column - typed.length, position.lineNumber, position.column);
      const values: readonly string[] = match[1] === "icon" ? iconNames : PALETTE_NAMES;
      return {
        suggestions: values.map((value) => ({
          label: value,
          kind: match[1] === "icon" ? monaco.languages.CompletionItemKind.Value : monaco.languages.CompletionItemKind.Color,
          insertText: value,
          range,
        })),
      };
    },
  });
}

export { monaco };
