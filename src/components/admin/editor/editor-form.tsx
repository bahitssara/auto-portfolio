"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { useEditor } from "@/components/admin/editor/editor-provider";
import { formDataToObject } from "@/lib/form-data";

const CommitContext = createContext<() => void>(() => {});

/**
 * Pushes the form's current values into the editor state whenever `dependency` changes. For things that
 * change the form without an input event, such as adding, removing or moving a row.
 */
export function useCommitOnChange(dependency: unknown) {
  const commit = useContext(CommitContext);
  useEffect(() => {
    commit();
  }, [commit, dependency]);
}

/**
 * The fields are uncontrolled, so typing stays cheap. Every edit copies the whole form into the shared editor
 * state, which is what keeps it when you leave this section and come back.
 */
export function EditorForm({ section, children }: { section: string; children: ReactNode }) {
  const { setSectionFromForm, save } = useEditor();
  const formRef = useRef<HTMLFormElement>(null);

  const commit = useCallback(() => {
    if (formRef.current) setSectionFromForm(section, formDataToObject(new FormData(formRef.current)));
  }, [section, setSectionFromForm]);

  return (
    <CommitContext value={commit}>
      <form
        ref={formRef}
        className="flex flex-col gap-8"
        noValidate
        onInput={commit}
        onChange={commit}
        onSubmit={(event) => {
          event.preventDefault();
          commit();
          void save();
        }}
      >
        {children}
      </form>
    </CommitContext>
  );
}
