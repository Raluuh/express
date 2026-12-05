import { useId } from "react";
import FormError from "./FormError.jsx";

const baseClassName =
  "w-full rounded-xl border bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500";

export default function FormInput({
  id,
  label,
  error,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;
  const errorId = `${inputId}-error`;
  const describedBy = [
    props["aria-describedby"],
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1">
      <label className="block text-sm text-slate-300" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...props}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={`${baseClassName} ${
          error ? "border-red-500" : "border-slate-700"
        } ${className}`}
        id={inputId}
      />
      <FormError id={errorId} message={error} />
    </div>
  );
}
