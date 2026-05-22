import { UploadCloud } from 'lucide-react';
import React from 'react';

export function UploadPanel({ onFile, loading, error }) {
  return (
    <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-soft">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
        <UploadCloud className="h-7 w-7 text-slate-700" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-semibold text-slate-950">Upload a server log file</h2>
      <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        Supports standard text logs, JSON log lines, different timestamp formats, missing status codes, and extra quoted fields.
      </p>
      <label className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-within:ring-4 focus-within:ring-slate-300">
        {loading ? 'Analyzing...' : 'Choose log file'}
        <input
          className="sr-only"
          type="file"
          accept=".log,.txt,.json,text/plain,application/json"
          onChange={(event) => event.target.files?.[0] && onFile(event.target.files[0])}
          disabled={loading}
        />
      </label>
      {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}
    </section>
  );
}
