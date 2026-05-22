import React from 'react';
export function MetricCard({ label, value, helper }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft border border-slate-100">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value ?? 'N/A'}</p>
      {helper ? <p className="mt-2 text-sm text-slate-500">{helper}</p> : null}
    </div>
  );
}
