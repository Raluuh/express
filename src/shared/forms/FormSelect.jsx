import { useId } from "react";
import FormError from "./FormError.jsx";

export default function FormSelect({
  id,
  label,
  error,
  className = "",
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id ?? props.name ?? generatedId;
  const errorId = `${selectId}-error`;
  const describedBy = [props["aria-describedby"], error ? errorId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1">
      <label className="block text-sm text-slate-300" htmlFor={selectId}>
        {label}
      </label>
      <select
        {...props}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : props["aria-invalid"]}
        className={`w-full rounded-xl border bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500 ${
          error ? "border-red-500" : "border-slate-700"
        } ${className}`}
        id={selectId}
      >
        {children}
      </select>
      <FormError id={errorId} message={error} />
    </div>
  );
}
