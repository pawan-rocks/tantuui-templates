"use client";
import { useState, type ChangeEvent } from "react";
import { Button, Text } from "@/shared/ui";
import { Icon } from "./Icon";
import { ResponsiveDrawer } from "./ResponsiveDrawer";
import { download, parseCsv } from "@/shared/utils/csv";

export interface CsvValidation<R> {
  valid: R[];
  errors: string[];
}

interface CsvImportDrawerProps<R> {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** Plural noun, e.g. "projects" */
  noun: string;
  /** Shown under the drop zone, e.g. the expected columns */
  hint: string;
  templateName: string;
  /** CSV text for the template, built when the user downloads it */
  template: () => string;
  /** Parsed rows (header first) -> rows to import and per-row errors */
  validate: (rows: string[][]) => CsvValidation<R>;
  onImport: (rows: R[]) => void;
}

const MAX_BYTES = 1_000_000;

/** Upload a CSV, see what will be imported and why rows are skipped, then import. */
export function CsvImportDrawer<R>({ isOpen, onClose, title, noun, hint, templateName, template, validate, onImport }: CsvImportDrawerProps<R>) {
  const [file, setFile] = useState<string | null>(null);
  const [result, setResult] = useState<CsvValidation<R> | null>(null);
  const close = () => {
    setFile(null);
    setResult(null);
    onClose();
  };
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setFile(f.name);
    setResult(f.size > MAX_BYTES ? { valid: [], errors: ["File is larger than 1 MB"] } : validate(parseCsv(await f.text())));
  };
  const count = result?.valid.length ?? 0;
  const singular = noun.replace(/s$/, "");
  return (
    <ResponsiveDrawer
      isOpen={isOpen}
      onClose={close}
      title={title}
      subtitle="Upload a CSV file"
      width="560px"
      footer={
        <>
          <Button variant="outline" size="md" onClick={close}>Cancel</Button>
          <Button intent="indigo" size="md" disabled={!count} onClick={() => { if (result) onImport(result.valid); close(); }}>
            Import {count ? `${count} ${count === 1 ? singular : noun}` : ""}
          </Button>
        </>
      }
    >
      <div className="tui-flex tui-flex-col tui-gap-4">
        <label className="tui-flex tui-flex-col tui-items-center tui-gap-2 tui-p-6 tui-rounded-xl tui-border-2 tui-border-dashed tui-border-coal-200 tui-bg-coal-50 tui-cursor-pointer tui-text-center">
          <Icon name="upload_file" size="2xl" className="tui-text-indigo-600" />
          <Text size="sm" weight="semibold">{file ?? "Choose a CSV file"}</Text>
          <Text size="xs" color="secondary">Up to 1 MB. {hint}</Text>
          <input type="file" accept=".csv,text/csv" className="tui-sr-only" onChange={onFile} />
        </label>
        <div>
          <Button variant="plain" size="sm" intent="indigo" leadingIcon={<Icon name="download" size="sm" />} onClick={() => download(templateName, template(), "text/csv")}>
            Download template
          </Button>
        </div>
        {result && (
          <div className="tui-flex tui-flex-col tui-gap-2" aria-live="polite">
            <Text size="sm" weight="semibold">{count} ready to import{result.errors.length ? `, ${result.errors.length} skipped` : ""}</Text>
            {result.errors.length > 0 && (
              <ul className="tui-flex tui-flex-col tui-gap-1 tui-p-3 tui-rounded-lg tui-bg-danger-50 tui-border-1 tui-border-danger-100 tui-overflow-y-auto" style={{ maxHeight: "12rem" }}>
                {result.errors.map((err) => (
                  <li key={err}><Text size="xs" className="tui-text-danger-700">{err}</Text></li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </ResponsiveDrawer>
  );
}
