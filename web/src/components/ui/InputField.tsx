import React from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  prefixText?: string;
  rightSlot?: React.ReactNode;
}

export function InputField({
  label,
  error,
  helperText,
  prefixText,
  rightSlot,
  id,
  className = '',
  ...props
}: InputFieldProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-semibold tracking-wider text-charcoal uppercase"
        >
          {label}
        </label>
        {rightSlot}
      </div>

      <div
        className={`flex min-h-12 items-center rounded-2xl border px-4 transition-all ${
          error
            ? 'border-error/45 bg-error/5'
            : 'border-dusty-rose/60 bg-input-surface focus-within:border-champagne focus-within:bg-white focus-within:shadow-[0_6px_18px_rgba(57,45,48,0.06)]'
        }`}
      >
        {prefixText ? (
          <span className="mr-1.5 text-sm font-medium text-champagne">
            {prefixText}
          </span>
        ) : null}
        <input
          id={inputId}
          className={`w-full bg-transparent py-3 text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none ${className}`}
          {...props}
        />
      </div>

      {error ? (
        <p className="mt-1.5 text-xs text-error" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1.5 text-xs text-charcoal/55">{helperText}</p>
      ) : null}
    </div>
  );
}
