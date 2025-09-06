import { useState } from "react";

export type FileError = { message: string; file?: File };

type Opts = {
  maxFiles?: number;
  maxSize?: number;
  accept?: Record<string, string[]>;
};

const DEFAULT_ACCEPT = {
  "image/*": [],
  "application/pdf": [],
  "video/*": [],
  "application/msword": [],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [],
  "application/vnd.ms-excel": [],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [],
  "text/plain": [],
};

export function useFileUpload(opts: Opts = {}) {
  const maxFiles = opts.maxFiles ?? 5;
  const maxSize = opts.maxSize ?? 10 * 1024 * 1024;
  const accept = opts.accept ?? DEFAULT_ACCEPT;

  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FileError[]>([]);

  const addFiles = (incoming: File[]) => {
    const next: File[] = [...files];
    const errs: FileError[] = [];
    for (const f of incoming) {
      if (next.length >= maxFiles) {
        errs.push({ message: `Only ${maxFiles} files allowed`, file: f });
        continue;
      }
      if (f.size > maxSize) {
        errs.push({
          message: `Max size ${Math.round(maxSize / (1024 * 1024))}MB`,
          file: f,
        });
        continue;
      }
      next.push(f);
    }
    setFiles(next);
    if (errs.length) setErrors(errs);
  };

  const removeAt = (idx: number) => {
    setFiles((fs) => fs.filter((_, i) => i !== idx));
  };

  const reset = () => {
    setFiles([]);
    setErrors([]);
  };

  return {
    files,
    errors,
    addFiles,
    removeAt,
    reset,
    accept,
    maxFiles,
    maxSize,
  };
}
