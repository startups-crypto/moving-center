import { useEffect, useRef, useState } from "react";
import type { PlannerCopy } from "./planner-copy";
import styles from "./planner.module.css";

export type Photos = Record<string, File[]>;

function Preview({ file }: { file: File }) {
  const preview = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    preview.current!.style.backgroundImage = `url("${objectUrl}")`;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return <span ref={preview} className={styles.preview} aria-hidden="true" />;
}

export function MovePhotos({ copy, label, files, onChange }: {
  copy: PlannerCopy;
  label: string;
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const [invalid, setInvalid] = useState(false);
  return (
    <div className={styles.photos}>
      <label>
        <span>{label}</span>
        <span>+ {copy.photos}</span>
        <input
          type="file"
          accept="image/*,.heic,.heif"
          multiple
          aria-label={`${copy.photos} · ${label}`}
          onChange={event => {
            const chosen = Array.from(event.target.files ?? []);
            event.target.value = "";
            const valid = chosen.filter(file =>
              (file.type.startsWith("image/") || /\.hei[cf]$/i.test(file.name)) &&
              file.size > 0 && file.size <= 20 * 1024 * 1024
            );
            setInvalid(valid.length !== chosen.length);
            onChange([...files, ...valid]);
          }}
        />
      </label>
      {invalid && <p role="alert">{copy.invalidPhoto}</p>}
      {files.map((file, index) => (
        <div className={styles.file} key={index}>
          <Preview file={file} />
          <span dir="auto">{file.name}</span>
          <button
            type="button"
            aria-label={`${copy.remove} · ${file.name}`}
            onClick={() => onChange(files.filter((_, i) => i !== index))}
          >×</button>
        </div>
      ))}
    </div>
  );
}
