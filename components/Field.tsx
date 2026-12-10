import { inputClass, labelClass } from "@/components/ui";

export function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required = true,
  hint,
  children,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children ?? (
        <input
          className={inputClass}
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          autoComplete="off"
        />
      )}
      {hint ? <span className="mt-1.5 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}
