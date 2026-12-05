import { useId } from "react";
import FormError from "./FormError.jsx";

export default function FormTextarea({
  id,
  label,
  error,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const textareaId = id ?? props.name ?? generatedId;
  const errorId = `${textareaId}-error`;
  const describedBy = [props["aria-describedby"], error ? errorId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1">
      <label className="block text-sm text-slate-300" htmlFor={textareaId}>
        {label}
      </label>
      <textarea
        {...props}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={`w-full rounded-xl border bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 ${
          error ? "border-red-500" : "border-slate-700"
        } ${className}`}
        id={textareaId}
      />
      <FormError id={errorId} message={error} />
    </div>
  );
}
