import { useMemo, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { Activity, Loader2, MessageSquare, RefreshCw, Send, UserRound } from "lucide-react";
import { useAddTaskComment, useTaskActivity } from "@/hooks/useTasks";
import { useToast } from "@/hooks/useToast";

function plainText(value) {
  return value?.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim() || "Activity updated";
}

function displayTime(value) {
  if (!value) return "";
  const date = parseISO(value.replace(" ", "T"));
  return isValid(date) ? format(date, "MMM d, yyyy · h:mm a") : value;
}

function versionSummary(version) {
  try {
    const data = typeof version.data === "string" ? JSON.parse(version.data) : version.data;
    const fields = (data?.changed ?? []).map((change) => change[0]).filter(Boolean);
    return fields.length ? `Updated ${fields.slice(0, 4).join(", ")}${fields.length > 4 ? " and more" : ""}` : "Task details updated";
  } catch {
    return "Task details updated";
  }
}

export default function TaskActivityPanel({ taskId }) {
  const [comment, setComment] = useState("");
  const activityQuery = useTaskActivity(taskId);
  const addComment = useAddTaskComment();
  const toast = useToast();
  const entries = useMemo(() => {
    const data = activityQuery.data;
    if (!data) return [];
    return [
      ...data.comments.map((item) => ({ id: `comment-${item.name}`, type: "comment", author: item.comment_by || item.owner, date: item.creation, body: plainText(item.content) })),
      ...data.communications.map((item) => ({ id: `communication-${item.name}`, type: "comment", author: item.sender_full_name || item.sender || item.owner, date: item.creation, body: plainText(item.content) })),
      ...data.versions.map((item) => ({ id: `version-${item.name}`, type: "change", author: item.owner, date: item.creation, body: versionSummary(item) })),
    ].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [activityQuery.data]);

  function submit(event) {
    event.preventDefault();
    const content = comment.trim();
    if (!content) return;
    addComment.mutate({ taskId, content }, {
      onSuccess: () => { setComment(""); toast.success("Comment added", "The comment is now visible in ERPNext."); },
      onError: (error) => toast.error("Comment could not be added", error?.message ?? "Check your ERPNext permissions."),
    });
  }

  return <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
    <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Activity size={14} className="text-indigo-500" /><p className="text-xs font-bold uppercase tracking-wider text-slate-600">Comments & activity</p></div><button type="button" onClick={() => activityQuery.refetch()} disabled={activityQuery.isFetching} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600" aria-label="Refresh activity"><RefreshCw size={13} className={activityQuery.isFetching ? "animate-spin" : ""} /></button></div>
    <form onSubmit={submit} className="mt-3 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"><textarea value={comment} onChange={(event) => setComment(event.target.value)} disabled={addComment.isPending} rows={2} placeholder="Write a comment to ERPNext…" className="w-full resize-none border-0 px-2 py-1 text-sm text-slate-700 outline-none placeholder:text-slate-400" /><div className="flex justify-end border-t border-slate-100 pt-2"><button type="submit" disabled={!comment.trim() || addComment.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">{addComment.isPending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />} Comment</button></div></form>
    <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
      {activityQuery.isPending ? <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400"><Loader2 size={13} className="animate-spin" /> Loading ERPNext activity…</div> : activityQuery.isError ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">{activityQuery.error?.message || "Activity could not be loaded."}</p> : entries.length ? entries.map((entry) => <article key={entry.id} className="flex gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${entry.type === "comment" ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>{entry.type === "comment" ? <MessageSquare size={13} /> : <UserRound size={13} />}</span><div className="min-w-0"><div className="flex flex-wrap items-center gap-x-2"><p className="text-xs font-bold text-slate-700">{entry.author || "ERPNext user"}</p><time className="text-[9px] text-slate-400">{displayTime(entry.date)}</time></div><p className="mt-1 text-xs leading-5 text-slate-500">{entry.body}</p></div></article>) : <div className="py-7 text-center"><MessageSquare size={18} className="mx-auto text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-500">No activity yet</p><p className="mt-0.5 text-[10px] text-slate-400">Start the conversation above.</p></div>}
    </div>
  </section>;
}
