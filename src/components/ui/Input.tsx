
import { forwardRef, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = "", id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={[
            "w-full rounded-xl border px-4 py-2.5 text-sm text-gray-900 dark:text-white",
            "bg-white dark:bg-gray-800 placeholder-gray-400 dark:placeholder-gray-500",
            "focus:outline-none focus:ring-2 transition-colors",
            error
              ? "border-red-400 dark:border-red-600 focus:ring-red-300"
              : "border-gray-300 dark:border-gray-600 focus:ring-[#0F4C81]/40 focus:border-[#0F4C81]",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs text-gray-400 dark:text-gray-500">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
export default Input;
  