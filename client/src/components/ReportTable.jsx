import React from 'react';
export function ReportTable({ title, rows, columns }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-soft border border-slate-100">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              {columns.map((column) => (
                <th key={column.key} className="py-2 pr-4 font-semibold">{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(rows || []).length ? rows.map((row, index) => (
              <tr key={index} className="border-b border-slate-100 last:border-0">
                {columns.map((column) => (
                  <td key={column.key} className="py-3 pr-4 text-slate-700">
                    {column.render ? column.render(row) : row[column.key] ?? 'N/A'}
                  </td>
                ))}
              </tr>
            )) : (
              <tr><td className="py-4 text-slate-500" colSpan={columns.length}>No data available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
