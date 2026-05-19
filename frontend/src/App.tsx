import React, { useMemo, useState } from "react";

const workflowStages = ["minimize", "heating", "nvt_equil", "npt_equil", "production"];
const approveOptions = ["none", "submit", "advance_stage", "retry"];
const tabs = ["workflow", "analysis", "viewer", "guide"] as const;
type TabName = (typeof tabs)[number];

function sectionCard(title: string, children: React.ReactNode) {
  return (
    <div className="rounded-3xl border border-slate-200 shadow-sm bg-white">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pass: "bg-green-100 text-green-700 border-green-200",
    warn: "bg-amber-100 text-amber-700 border-amber-200",
    fail: "bg-red-100 text-red-700 border-red-200",
    Complete: "bg-green-100 text-green-700 border-green-200",
    Ready: "bg-blue-100 text-blue-700 border-blue-200",
    Pending: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span className={`inline-flex text-xs px-2 py-1 rounded-full border ${styles[status] || styles.Pending}`}>
      {status}
    </span>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
      />
    </label>
  );
}

function LabeledSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-slate-300"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function CommandBox({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-slate-950 text-slate-100 p-3 text-sm overflow-x-auto">
        <code>{command}</code>
      </div>
      <button
        onClick={copy}
        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium bg-slate-50 hover:bg-slate-100"
      >
        {copied ? "Copied" : "Copy command"}
      </button>
    </div>
  );
}

function JsonUploadCard({
  title,
  onLoad,
}: {
  title: string;
  onLoad: (data: any) => void;
}) {
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setError("");
      onLoad(parsed);
    } catch {
      setError("Could not parse JSON file.");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 shadow-sm bg-white p-5 space-y-3">
      <div className="font-semibold text-slate-900">{title}</div>
      <input
        type="file"
        accept=".json,application/json"
        onChange={handleFile}
        className="block w-full text-sm text-slate-700"
      />
      {error ? <div className="text-sm text-red-600">{error}</div> : null}
    </div>
  );
}

function KeyValueList({ data }: { data: Record<string, any> }) {
  const entries = Object.entries(data || {}).filter(([, value]) => value !== undefined && value !== null && value !== "");
  if (!entries.length) {
    return <div className="text-sm text-slate-500">No data loaded.</div>;
  }
  return (
    <div className="space-y-2">
      {entries.slice(0, 12).map(([key, value]) => (
        <div key={key} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 px-3 py-2 text-sm">
          <div className="font-medium text-slate-700">{key}</div>
          <div className="text-slate-500 text-right break-all">
            {typeof value === "object" ? JSON.stringify(value) : String(value)}
          </div>
        </div>
      ))}
    </div>
  );
}

function InfoTile({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4 bg-white">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="text-2xl font-semibold mt-1 text-slate-900">{value}</div>
    </div>
  );
}

export default function AgenticMDHPCDashboard() {
  const [activeTab, setActiveTab] = useState<TabName>("workflow");

  const [configPath, setConfigPath] = useState("config.local.yaml");
  const [stage, setStage] = useState("minimize");
  const [resume, setResume] = useState(false);
  const [dryRun, setDryRun] = useState(true);
  const [approve, setApprove] = useState("none");

  const [analysisPath, setAnalysisPath] = useState("path/to/analysis.json");
  const [runDir, setRunDir] = useState("runs/production");
  const [exportJson, setExportJson] = useState(false);
  const [outputJson, setOutputJson] = useState("reports/analysis_bundle.json");
  const [rmsdWindow, setRmsdWindow] = useState("20");
  const [rmsdThreshold, setRmsdThreshold] = useState("0.25");
  const [targetTemp, setTargetTemp] = useState("300");
  const [tempTol, setTempTol] = useState("5");
  const [targetPressure, setTargetPressure] = useState("1.0");
  const [pressureTol, setPressureTol] = useState("0.2");

  const [runBundle, setRunBundle] = useState<any>(null);
  const [analysisBundle, setAnalysisBundle] = useState<any>(null);

  const workflowCommand = useMemo(() => {
    const parts = ["python -m md_agent.cli", `--config ${configPath}`, `--stage ${stage}`];
    if (dryRun) parts.push("--dry-run");
    if (resume) parts.push("--resume");
    if (approve !== "none") parts.push(`--approve ${approve}`);
    return parts.join(" ");
  }, [configPath, stage, dryRun, resume, approve]);

  const statusCommand = useMemo(() => {
    return `python -m md_agent.cli --config ${configPath} --status --all-stages --summary-only`;
  }, [configPath]);

  const analysisCommand = useMemo(() => {
    const parts = [
      "python -m md_agent.cli",
      `--config ${configPath}`,
      "--analysis-report",
      `--analysis-results ${analysisPath}`,
      `--rmsd-window ${rmsdWindow}`,
      `--rmsd-range-threshold ${rmsdThreshold}`,
      `--target-temperature ${targetTemp}`,
      `--temperature-tolerance ${tempTol}`,
      `--target-pressure ${targetPressure}`,
      `--pressure-tolerance ${pressureTol}`,
    ];
    if (exportJson) parts.push(`--analysis-output-json ${outputJson}`);
    return parts.join(" ");
  }, [configPath, analysisPath, rmsdWindow, rmsdThreshold, targetTemp, tempTol, targetPressure, pressureTol, exportJson, outputJson]);

  const discoveredCommand = useMemo(() => {
    const parts = [
      "python -m md_agent.cli",
      `--config ${configPath}`,
      `--analyze-run-dir ${runDir}`,
      `--rmsd-window ${rmsdWindow}`,
      `--rmsd-range-threshold ${rmsdThreshold}`,
      `--target-temperature ${targetTemp}`,
      `--temperature-tolerance ${tempTol}`,
      `--target-pressure ${targetPressure}`,
      `--pressure-tolerance ${pressureTol}`,
    ];
    if (exportJson) parts.push(`--analysis-output-json ${outputJson}`);
    return parts.join(" ");
  }, [configPath, runDir, rmsdWindow, rmsdThreshold, targetTemp, tempTol, targetPressure, pressureTol, exportJson, outputJson]);

  const qcStatus = analysisBundle?.trajectory_qc?.qc_status || runBundle?.qc_summary?.qc_status || "n/a";

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        <div className="rounded-3xl border border-slate-200 shadow-sm bg-white p-8 grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex rounded-full bg-slate-900 text-white px-3 py-1 text-xs font-medium">Interactive workspace</span>
              <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-xs font-medium">Command builder</span>
              <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-xs font-medium">Bundle viewer</span>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight">MD Workflow Console</h1>
            <p className="text-slate-600 max-w-3xl">
              A clean workspace for building workflow commands, preparing analysis runs, and reviewing exported bundle JSON files in one place.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <InfoTile title="Workflow stages" value="5" />
            <InfoTile title="Analysis inputs" value="JSON / CSV" />
            <div className="rounded-2xl border border-slate-200 p-4 bg-white">
              <div className="text-sm text-slate-500">Current QC</div>
              <div className="text-2xl font-semibold mt-1 text-slate-900">{qcStatus}</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-1 bg-slate-50 grid grid-cols-2 md:grid-cols-4 gap-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-4 py-2 text-sm font-medium capitalize ${activeTab === tab ? "bg-white shadow-sm border border-slate-200" : "text-slate-600"}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "workflow" && (
          <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6">
            {sectionCard(
              "Workflow setup",
              <div className="space-y-4">
                <LabeledInput label="Config path" value={configPath} onChange={setConfigPath} />
                <LabeledSelect label="Stage" value={stage} onChange={setStage} options={workflowStages} />
                <LabeledSelect label="Approval action" value={approve} onChange={setApprove} options={approveOptions} />
                <ToggleRow label="Dry run" checked={dryRun} onChange={setDryRun} />
                <ToggleRow label="Resume" checked={resume} onChange={setResume} />
              </div>
            )}
            <div className="space-y-6">
              {sectionCard("Run command", <CommandBox command={workflowCommand} />)}
              {sectionCard("Status command", <CommandBox command={statusCommand} />)}
            </div>
          </div>
        )}

        {activeTab === "analysis" && (
          <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6">
            {sectionCard(
              "Analysis setup",
              <div className="space-y-4">
                <LabeledInput label="Config path" value={configPath} onChange={setConfigPath} />
                <LabeledInput label="Analysis file path" value={analysisPath} onChange={setAnalysisPath} />
                <LabeledInput label="Run directory" value={runDir} onChange={setRunDir} />
                <div className="grid md:grid-cols-2 gap-4">
                  <LabeledInput label="RMSD window" value={rmsdWindow} onChange={setRmsdWindow} />
                  <LabeledInput label="RMSD threshold" value={rmsdThreshold} onChange={setRmsdThreshold} />
                  <LabeledInput label="Target temperature" value={targetTemp} onChange={setTargetTemp} />
                  <LabeledInput label="Temperature tolerance" value={tempTol} onChange={setTempTol} />
                  <LabeledInput label="Target pressure" value={targetPressure} onChange={setTargetPressure} />
                  <LabeledInput label="Pressure tolerance" value={pressureTol} onChange={setPressureTol} />
                </div>
                <ToggleRow label="Export JSON" checked={exportJson} onChange={setExportJson} />
                {exportJson ? (
                  <LabeledInput label="Output JSON path" value={outputJson} onChange={setOutputJson} />
                ) : null}
              </div>
            )}
            <div className="space-y-6">
              {sectionCard("Artifact analysis command", <CommandBox command={analysisCommand} />)}
              {sectionCard("Run-directory analysis command", <CommandBox command={discoveredCommand} />)}
            </div>
          </div>
        )}

        {activeTab === "viewer" && (
          <div className="space-y-6">
            <div className="grid xl:grid-cols-2 gap-6">
              <JsonUploadCard title="Upload run bundle JSON" onLoad={setRunBundle} />
              <JsonUploadCard title="Upload analysis bundle JSON" onLoad={setAnalysisBundle} />
            </div>
            <div className="grid xl:grid-cols-2 gap-6">
              {sectionCard(
                "Run bundle overview",
                <div className="space-y-4">
                  {runBundle?.qc_summary?.qc_status ? <StatusBadge status={runBundle.qc_summary.qc_status} /> : null}
                  <KeyValueList
                    data={{
                      workflow_name: runBundle?.workflow_name,
                      stage: runBundle?.stage,
                      qc_status: runBundle?.qc_summary?.qc_status,
                      recommended_action: runBundle?.qc_summary?.recommended_action,
                      final_report_text: runBundle?.final_report_text,
                    }}
                  />
                </div>
              )}
              {sectionCard(
                "Analysis bundle overview",
                <div className="space-y-4">
                  {analysisBundle?.trajectory_qc?.qc_status ? <StatusBadge status={analysisBundle.trajectory_qc.qc_status} /> : null}
                  <KeyValueList
                    data={{
                      analysis_results_path: analysisBundle?.analysis_results_path,
                      qc_status: analysisBundle?.trajectory_qc?.qc_status,
                      recommended_action: analysisBundle?.trajectory_qc?.recommended_action,
                      trajectory_summary: analysisBundle?.trajectory_summary,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "guide" && (
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { title: "1. Configure the project", text: "Copy config.example.yaml to config.local.yaml and update placeholders." },
              { title: "2. Validate before submission", text: "Use dry-run first before any real execution." },
              { title: "3. Run or resume stages", text: "Use stage-specific commands with approvals if needed." },
              { title: "4. Review analysis outputs", text: "Analyze one artifact or a full run directory with discovery." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 shadow-sm bg-white p-5 space-y-3">
                <div className="w-10 h-10 rounded-2xl border border-slate-200 flex items-center justify-center text-sm font-semibold">
                  {item.title.split(".")[0]}
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-6">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
