"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { saveDraftAction, type SaveState } from "@/app/admin/(editor)/edit/actions";
import { isSameContent, sectionValueFromForm, type EditorState } from "@/lib/editor-state";
import type { Portfolio } from "@/lib/resume-schema";

type EditorContextValue = {
  /** The whole draft as currently edited, including changes that are not saved yet. */
  state: EditorState;
  hasDraft: boolean;
  dirty: boolean;
  saving: boolean;
  /** The outcome of the last save. Hidden again as soon as something is edited. */
  result: SaveState | null;
  /** Validation messages by field path, such as `work.1.startDate`. */
  fieldErrors: Record<string, string>;
  setSectionFromForm: (section: string, form: Record<string, unknown>) => void;
  save: () => Promise<void>;
};

const EditorContext = createContext<EditorContextValue | null>(null);

export function useEditor() {
  const value = useContext(EditorContext);
  if (!value) throw new Error("useEditor must be used inside EditorProvider");
  return value;
}

/** Message for one field path, or undefined. */
export function useFieldError(path: string) {
  return useEditor().fieldErrors[path];
}

/**
 * Holds the draft for every editor page, so edits survive moving between sections and to the preview and back.
 * It lives in a layout, which Next keeps mounted while you navigate inside it. Leaving the editor for the
 * dashboard, or reloading, discards unsaved edits, so both ask first.
 */
export function EditorProvider({ initial, hasDraft: initialHasDraft, children }: { initial: Portfolio; hasDraft: boolean; children: ReactNode }) {
  const [state, setState] = useState<EditorState>(initial);
  const [saved, setSaved] = useState<EditorState>(initial);
  const [hasDraft, setHasDraft] = useState(initialHasDraft);
  const [saving, setSaving] = useState(false);
  const [outcome, setOutcome] = useState<{ value: SaveState; for: EditorState } | null>(null);

  // Written synchronously, so a save that follows an edit in the same event sees that edit.
  const latest = useRef<EditorState>(initial);

  const setSectionFromForm = useCallback((section: string, form: Record<string, unknown>) => {
    const value = sectionValueFromForm(section, form, latest.current);
    if (isSameContent(value, latest.current[section])) return;
    latest.current = { ...latest.current, [section]: value };
    setState(latest.current);
  }, []);

  const save = useCallback(async () => {
    const snapshot = latest.current;
    setSaving(true);
    try {
      const value = await saveDraftAction(snapshot);
      if (!("error" in value)) {
        setSaved(snapshot);
        setHasDraft(true);
      }
      setOutcome({ value, for: snapshot });
    } catch {
      setOutcome({ value: { error: "Could not reach the server. Check your connection and try again." }, for: snapshot });
    } finally {
      setSaving(false);
    }
  }, []);

  const dirty = useMemo(() => !isSameContent(state, saved), [state, saved]);
  const result = outcome && outcome.for === state ? outcome.value : null;

  const fieldErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    if (result && "issues" in result) for (const issue of result.issues ?? []) errors[issue.path] ??= issue.message;
    return errors;
  }, [result]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const value = useMemo(
    () => ({ state, hasDraft, dirty, saving, result, fieldErrors, setSectionFromForm, save }),
    [state, hasDraft, dirty, saving, result, fieldErrors, setSectionFromForm, save],
  );

  return <EditorContext value={value}>{children}</EditorContext>;
}
