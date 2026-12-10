import React from "react";

export const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string }> = ({ label, children, hint }) => (
  <label className="field">
    <span className="field-label">{label}</span>
    {children}
    {hint ? <span className="muted small">{hint}</span> : null}
  </label>
);

export const Num: React.FC<{
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  slider?: boolean;
}> = ({ value, onChange, min, max, step = 1, slider }) => (
  <div className="num">
    {slider ? (
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    ) : null}
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      value={Number(value.toFixed(2))}
      onChange={(e) => {
        const n = Number(e.target.value);
        if (!Number.isNaN(n)) onChange(n);
      }}
    />
  </div>
);

export const Color: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <div className="color">
    <input type="color" value={value || "#000000"} onChange={(e) => onChange(e.target.value)} />
    <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

export const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void; label: string }> = ({ value, onChange, label }) => (
  <label className="toggle">
    <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
    {label}
  </label>
);
