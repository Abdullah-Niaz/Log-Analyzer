import { useState } from "react";
import React from "react";
import { AlertTriangle, Activity } from "lucide-react";
import { analyzeLog } from "./lib/api";
import { UploadPanel } from "./components/UploadPanel";
import { MetricCard } from "./components/MetricCard";
import { ReportTable } from "./components/ReportTable";
import { DistributionChart } from "./components/Charts";

export default function App() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file) {
    setLoading(true);
    setError("");
    try {
      const result = await analyzeLog(file);
      setReportData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const report = reportData?.report;

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950">
              Resilient Log Analyzer
            </h1>
            <p className="mt-3 max-w-3xl text-slate-600">
              Built for unknown evaluator logs. It parses mixed formats, counts
              bad lines, exposes anomalies, and turns noisy server data into
              useful operational insight.
            </p>
          </div>
          {reportData ? (
            <div className="rounded-2xl bg-white px-4 py-3 text-sm shadow-soft border border-slate-100">
              <p className="font-semibold text-slate-950">
                {reportData.fileName}
              </p>
              <p className="text-slate-500">
                Analyzed {new Date(reportData.analyzedAt).toLocaleString()}
              </p>
            </div>
          ) : null}
        </header>

        <UploadPanel onFile={handleFile} loading={loading} error={error} />

        {report ? (
          <div className="mt-8 space-y-8">
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Parsed lines"
                value={report.totals.parsedLines}
                helper={`${report.totals.parseSuccessRate}% success rate`}
              />
              <MetricCard
                label="Skipped lines"
                value={report.totals.skippedLines}
                helper="Malformed, blank, or unsupported"
              />
              <MetricCard
                label="Error rate"
                value={`${report.totals.errorRate}%`}
                helper={`${report.totals.errorCount} requests with 4xx or 5xx`}
              />
              <MetricCard
                label="P95 latency"
                value={
                  report.latency.p95Ms ? `${report.latency.p95Ms}ms` : "N/A"
                }
                helper={`Average ${report.latency.avgMs ?? "N/A"}ms`}
              />
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <DistributionChart
                title="Status distribution"
                data={report.distributions.statuses}
              />
              <DistributionChart
                title="Detected anomalies"
                data={report.distributions.anomalies}
              />
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <ReportTable
                title="Slowest endpoints"
                rows={report.top.slowestEndpoints}
                columns={[
                  { key: "endpoint", label: "Endpoint" },
                  { key: "count", label: "Requests" },
                  { key: "avgMs", label: "Avg ms" },
                  { key: "maxMs", label: "Max ms" },
                  { key: "errorRate", label: "Error %" },
                ]}
              />
              <ReportTable
                title="Most active IPs"
                rows={report.top.ips}
                columns={[
                  { key: "key", label: "IP address" },
                  { key: "count", label: "Requests" },
                ]}
              />
            </section>

            <ReportTable
              title="10 slowest requests"
              rows={report.top.slowestRequests}
              columns={[
                { key: "lineNumber", label: "Line" },
                { key: "method", label: "Method" },
                { key: "path", label: "Path" },
                { key: "status", label: "Status" },
                { key: "responseTimeMs", label: "ms" },
                { key: "ip", label: "IP" },
              ]}
            />

            <section className="rounded-2xl bg-white p-5 shadow-soft border border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <h3 className="text-lg font-semibold text-slate-950">
                  Malformed samples
                </h3>
              </div>
              <div className="mt-4 space-y-3">
                {report.malformedSamples.length ? (
                  report.malformedSamples.map((sample) => (
                    <div
                      key={`${sample.lineNumber}-${sample.reason}`}
                      className="rounded-xl bg-slate-50 p-3 text-sm"
                    >
                      <p className="font-semibold text-slate-800">
                        Line {sample.lineNumber}: {sample.reason}
                      </p>
                      <code className="mt-1 block break-words text-slate-600">
                        {sample.raw || "(blank line)"}
                      </code>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No malformed samples captured.
                  </p>
                )}
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </main>
  );
}
