import { useState, useSyncExternalStore } from "react";
import {
  Accessibility,
  Activity,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Link2,
  Loader2,
  LogIn,
  RefreshCw,
  Rows3,
  Server,
  Trash2,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useConnectionStatus, useReconnectDevelopmentToken } from "@/hooks/useSystem";
import { useToast } from "@/hooks/useToast";
import { getPreferences, savePreferences } from "@/lib/preferences";
import { clearApiDiagnostics, getApiDiagnostics, subscribeApiDiagnostics } from "@/lib/apiDiagnostics";

function DetailRow({ icon: DetailIcon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3.5 last:border-0">
      <div className="flex items-center gap-2.5 text-sm text-slate-500">
        <DetailIcon size={15} className="text-slate-400" />
        {label}
      </div>
      <span className="max-w-[60%] truncate text-right text-sm font-medium text-slate-700">
        {value || "—"}
      </span>
    </div>
  );
}

function PreferenceRow({ icon: PreferenceIcon, label, description, checked, onChange }) {
  return <div className="flex items-center gap-4 border-b border-slate-100 py-4 last:border-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><PreferenceIcon size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-700">{label}</p><p className="mt-0.5 text-xs leading-5 text-slate-400">{description}</p></div><button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors focus-ring", checked ? "bg-indigo-600" : "bg-slate-200")}><span className={cn("absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform", checked && "translate-x-5")} /></button></div>;
}

export default function SettingsPage() {
  const { data, isPending, isError, error, refetch, isFetching } =
    useConnectionStatus();
  const toast = useToast();
  const reconnectToken = useReconnectDevelopmentToken();
  const [preferences, setPreferences] = useState(getPreferences);
  const diagnostics = useSyncExternalStore(subscribeApiDiagnostics, getApiDiagnostics, getApiDiagnostics);

  const healthy = data?.connected && data?.authenticated;
  const developmentTokenDisconnected = data?.authMode === "Development token disconnected";
  const signInUrl = `/login?redirect-to=${encodeURIComponent("/settings")}`;

  async function testConnection() {
    const result = await refetch();
    if (result.isError) {
      toast.error("ERPNext connection failed", result.error?.message ?? "Check the server and proxy configuration.");
    } else if (!result.data?.authenticated) {
      toast.info("ERPNext reached", "The server responded, but this session is connected as Guest.");
    } else {
      toast.success("Connection healthy", `Authenticated as ${result.data.user || "an ERPNext user"}.`);
    }
  }

  function updatePreference(key, value) {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    savePreferences(next);
    toast.success("Preference saved", "The display change applies immediately on this browser.");
  }

  function reconnect() {
    reconnectToken.mutate(undefined, {
      onSuccess: (connection) => toast.success("Development token reconnected", `Authenticated as ${connection.user}.`),
      onError: (reconnectError) => toast.error("Reconnection failed", reconnectError?.message ?? "Check the API key, secret, and proxy target."),
    });
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Check the dashboard’s connection and authentication with ERPNext.
        </p>
      </div>

      <section className="surface-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-xl",
                isError
                  ? "bg-rose-50"
                  : healthy
                    ? "bg-emerald-50"
                    : "bg-amber-50"
              )}
            >
              {isError ? (
                <AlertTriangle size={20} className="text-rose-500" />
              ) : healthy ? (
                <CheckCircle2 size={20} className="text-emerald-500" />
              ) : (
                <Server size={20} className="text-amber-500" />
              )}
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-800">
                ERPNext Connection
              </h2>
              <p className="text-xs text-slate-400">
                {isPending
                  ? "Checking connection…"
                  : isError
                    ? "ERPNext could not be reached"
                    : healthy
                      ? "Connected and authenticated"
                      : "Connected as Guest — authentication required"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={testConnection}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={13} className={isFetching ? "animate-spin" : ""} />
            Test connection
          </button>
        </div>

        {!healthy && (
          <div className="mx-6 mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm"><Link2 size={17} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-800">Connect to ERPNext</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Reconnect the configured development user, or sign in with another user’s normal ERPNext email and password.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {developmentTokenDisconnected && <button type="button" onClick={reconnect} disabled={reconnectToken.isPending} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{reconnectToken.isPending ? <Loader2 size={13} className="animate-spin" /> : <KeyRound size={13} />} Reconnect development token</button>}
                  <a href={signInUrl} className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-bold text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50"><LogIn size={13} /> Sign in with another ERPNext account</a>
                </div>
                {developmentTokenDisconnected && <p className="mt-2 text-[10px] text-slate-400">Development reconnect uses the API key currently stored in your local <code>.env</code>.</p>}
              </div>
            </div>
          </div>
        )}

        {isError ? (
          <div className="m-6 rounded-xl border border-rose-100 bg-rose-50 p-4">
            <p className="text-sm font-semibold text-rose-700">Connection failed</p>
            <p className="mt-1 text-xs leading-5 text-rose-600">
              {error?.message ?? "Check that ERPNext is running and the proxy target is correct."}
            </p>
          </div>
        ) : (
          <div className="px-6 py-2">
            <DetailRow icon={Server} label="API address" value={data?.apiBaseUrl} />
            <DetailRow icon={UserRound} label="Current user" value={data?.user} />
            <DetailRow icon={KeyRound} label="Authentication" value={data?.authMode} />
            <DetailRow
              icon={Activity}
              label="Response time"
              value={data ? `${data.latencyMs} ms` : null}
            />
          </div>
        )}
      </section>

      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-6"><div><h2 className="font-display text-base font-semibold text-slate-800">API diagnostics</h2><p className="mt-1 text-xs text-slate-400">Recent requests from this browser session; payloads and credentials are never recorded.</p></div><button type="button" onClick={clearApiDiagnostics} disabled={!diagnostics.length} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"><Trash2 size={13} /> Clear</button></div>
        {diagnostics.length ? <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">{diagnostics.slice(0, 20).map((entry, index) => <div key={entry.id || `${entry.timestamp}-${index}`} className="grid gap-2 px-6 py-3 text-xs sm:grid-cols-[4rem_1fr_auto_auto] sm:items-center"><span className="font-mono font-bold text-slate-500">{entry.method}</span><span className="truncate font-mono text-[10px] text-slate-500" title={entry.url}>{entry.url}</span><span className={cn("font-bold", entry.ok ? "text-emerald-600" : "text-rose-600")}>{entry.status || entry.category}</span><span className="text-right text-[10px] text-slate-400">{entry.durationMs} ms</span>{!entry.ok && <p className="sm:col-span-4 text-[10px] text-rose-600">{entry.message}{entry.id ? ` · Request ${entry.id.slice(0, 8)}` : ""}</p>}</div>)}</div> : <p className="px-6 py-10 text-center text-xs text-slate-400">No API requests have been recorded in this session yet.</p>}
      </section>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-slate-100 p-6"><h2 className="font-display text-base font-semibold text-slate-800">Display and accessibility</h2><p className="mt-1 text-xs text-slate-400">These preferences are saved locally for this browser.</p></div>
        <div className="px-6">
          <PreferenceRow icon={Rows3} label="Compact layout" description="Reduce page spacing to fit more project information on screen." checked={preferences.compact} onChange={(value) => updatePreference("compact", value)} />
          <PreferenceRow icon={Activity} label="Reduce motion" description="Disable transitions and animations throughout the dashboard." checked={preferences.reduceMotion} onChange={(value) => updatePreference("reduceMotion", value)} />
          <PreferenceRow icon={Accessibility} label="Higher contrast" description="Strengthen borders, focus indicators, and supporting text contrast." checked={preferences.highContrast} onChange={(value) => updatePreference("highContrast", value)} />
        </div>
      </section>

      <aside className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs leading-5 text-indigo-700">
        Production builds use ERPNext session authentication. API keys in
        <code className="mx-1 rounded bg-white/70 px-1 py-0.5">VITE_*</code>
        variables are intentionally ignored outside development because browser
        bundles cannot safely store secrets.
      </aside>
    </div>
  );
}
