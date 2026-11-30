import type { ReactNode } from 'react';

interface ChipGroupProps<T extends string | boolean> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  labelOf: (value: T) => string;
  /** Disables every chip (e.g. while a 3D shot is running). */
  disabled?: boolean;
  /** Per-chip disabled state and tooltip, on top of `disabled`. */
  optionDisabled?: (value: T) => boolean;
  optionTitle?: (value: T) => string | undefined;
  children?: ReactNode;
}

/** One labelled row of choice chips in the export window. */
export default function ChipGroup<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  labelOf,
  disabled = false,
  optionDisabled,
  optionTitle,
  children,
}: ChipGroupProps<T>) {
  return (
    <div className="export-preview__section">
      <label className="export-preview__label">{label}</label>
      <div className="export-preview__chips">
        {options.map((o) => (
          <button
            key={String(o)}
            className={`export-preview__chip${value === o ? ' export-preview__chip--active' : ''}`}
            disabled={disabled || optionDisabled?.(o)}
            title={optionTitle?.(o)}
            onClick={() => { if (value !== o) onChange(o); }}
          >
            {labelOf(o)}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
