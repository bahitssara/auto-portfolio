"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileTrigger } from "react-aria-components";
import { ErrorNotice } from "@/components/admin/error-notice";
import { Button } from "@/components/base/buttons/button";
import { Toggle } from "@/components/base/toggle/toggle";

type Status = { kind: "idle" } | { kind: "working" } | { kind: "error"; message: string } | { kind: "done"; warnings: string[] };

const types = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".pdf", ".docx"];
const maxBytes = 5 * 1024 * 1024;

export function ResumeUpload({ hasDraft }: { hasDraft: boolean }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [replace, setReplace] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const working = status.kind === "working";

  async function submit() {
    if (!file) return;
    setStatus({ kind: "working" });
    const body = new FormData();
    body.set("file", file);
    body.set("replace", String(replace));

    try {
      const response = await fetch("/api/admin/resume", { method: "POST", body });
      const result = (await response.json().catch(() => null)) as { error?: string; warnings?: string[] } | null;
      if (!response.ok) return setStatus({ kind: "error", message: result?.error ?? "The import failed. Please try again." });
      setStatus({ kind: "done", warnings: result?.warnings ?? [] });
      setFile(null);
      router.refresh();
    } catch {
      setStatus({ kind: "error", message: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {hasDraft && (
        <Toggle
          isSelected={replace}
          onChange={setReplace}
          isDisabled={working}
          label="Replace my current draft"
          hint="You have a draft in progress. Importing replaces its content with what is in the resume. Your site settings are kept."
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <FileTrigger
          acceptedFileTypes={types}
          onSelect={(files) => {
            const picked = files?.[0] ?? null;
            if (picked && picked.size > maxBytes) return setStatus({ kind: "error", message: "That file is larger than 5 MB." });
            setFile(picked);
            setStatus({ kind: "idle" });
          }}
        >
          <Button type="button" size="md" color="secondary" isDisabled={working}>
            {file ? "Choose a different file" : "Choose a PDF or Word file"}
          </Button>
        </FileTrigger>
        {file && <span className="text-md text-secondary">{file.name}</span>}
      </div>
      <div>
        <Button type="button" size="md" isLoading={working} isDisabled={!file || (hasDraft && !replace)} onClick={submit}>
          Import resume
        </Button>
      </div>

      {working && (
        <p role="status" className="text-sm text-secondary">
          Reading your resume. This can take up to a minute.
        </p>
      )}
      {status.kind === "error" && <ErrorNotice message={status.message} />}
      {status.kind === "done" && (
        <div role="status" className="flex flex-col gap-3 rounded-xl border border-secondary p-4">
          <p className="text-md font-semibold text-primary">Imported into your draft.</p>
          <p className="text-sm text-secondary">Resume parsing can make mistakes, so read through every section before you publish.</p>
          {status.warnings.length > 0 && (
            <>
              <p className="text-sm font-semibold text-secondary">{status.warnings.length} thing{status.warnings.length === 1 ? "" : "s"} to check:</p>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-secondary">
                {status.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </>
          )}
          <div>
            <Button size="md" href="/admin/edit/basics">
              Review in the editor
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
