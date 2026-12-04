import { useState } from "react";
import { format } from "date-fns";
import { Clock3, Loader2, TimerReset } from "lucide-react";
import { useConnectionStatus, useTimeLogSetup } from "@/hooks/useSystem";
import { useCreateTaskTimesheet } from "@/hooks/useTasks";
import { useToast } from "@/hooks/useToast";
import ErrorState from "@/components/feedback/ErrorState";

const inputClass = "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10";

export default function TaskTimePanel({ taskId, projectId }) {
  const connection = useConnectionStatus();
  const setup = useTimeLogSetup(connection.data?.user);
  const createTimesheet = useCreateTaskTimesheet();
  const toast = useToast();
  const [form, setForm] = useState({ activityType: "", fromTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"), hours: "1", description: "" });
  const employee = setup.data?.employee;
  const activities = setup.data?.activityTypes ?? [];
  const selectedActivity = form.activityType || activities[0]?.name || "";

  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  function submit(event) {
    event.preventDefault();
    const hours = Number(form.hours);
    if (!employee?.name || !selectedActivity || !hours || hours <= 0) return;
    createTimesheet.mutate({ employee: employee.name, company: employee.company, project: projectId, taskId, activityType: selectedActivity, fromTime: `${form.fromTime.replace("T", " ")}:00`, hours, description: form.description.trim() }, {
      onSuccess: (timesheet) => { setForm((current) => ({ ...current, hours: "1", description: "" })); toast.success("Time logged", `${timesheet.name} was created as a draft ERPNext Timesheet.`); },
      onError: (error) => toast.error("Time could not be logged", error?.message ?? "Check Timesheet permissions and employee setup."),
    });
  }

  return <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"><div className="flex items-center gap-2"><TimerReset size={14} className="text-emerald-600" /><p className="text-xs font-bold uppercase tracking-wider text-slate-600">Log time</p></div><p className="mt-1 text-[10px] text-slate-400">Creates a draft Timesheet linked to this ERPNext task.</p>
    {setup.isPending ? <div className="flex items-center gap-2 py-5 text-xs text-slate-400"><Loader2 size={12} className="animate-spin" /> Loading employee setup…</div> : setup.isError ? <ErrorState compact error={setup.error} title="Time tracking setup could not be loaded" onRetry={() => setup.refetch()} retrying={setup.isFetching} className="mt-3" /> : !employee?.name ? <p className="mt-3 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-700">No active Employee record is linked to {connection.data?.user}. Add the user to an ERPNext Employee before logging time.</p> : !activities.length ? <p className="mt-3 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-700">Create at least one ERPNext Activity Type before logging time.</p> : <form onSubmit={submit} className="mt-3 space-y-3"><div className="grid gap-3 sm:grid-cols-2"><label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Activity<select name="activityType" value={selectedActivity} onChange={change} className={`${inputClass} mt-1.5 normal-case tracking-normal`}>{activities.map((item) => <option key={item.name}>{item.name}</option>)}</select></label><label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hours<input type="number" name="hours" min="0.25" step="0.25" value={form.hours} onChange={change} className={`${inputClass} mt-1.5 normal-case tracking-normal`} /></label></div><label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Started at<input type="datetime-local" name="fromTime" value={form.fromTime} onChange={change} className={`${inputClass} mt-1.5 normal-case tracking-normal`} /></label><textarea name="description" value={form.description} onChange={change} rows={2} placeholder="What work was completed?" className={`${inputClass} h-auto min-h-16 resize-y py-2`} /><div className="flex items-center justify-between"><p className="text-[10px] text-slate-400">{employee.employee_name || employee.name}</p><button type="submit" disabled={createTimesheet.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-50">{createTimesheet.isPending ? <Loader2 size={11} className="animate-spin" /> : <Clock3 size={11} />} Log to ERPNext</button></div></form>}
  </section>;
}
