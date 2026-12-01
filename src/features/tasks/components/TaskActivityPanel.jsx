import { useMemo, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { Activity, ExternalLink, FileText, Loader2, MessageSquare, Paperclip, RefreshCw, Send, Upload, UserRound } from "lucide-react";
import { useAddTaskComment, useTaskActivity, useUploadTaskFile } from "@/hooks/useTasks";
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
  const uploadFile = useUploadTaskFile();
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

  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File is too large", "Choose a file smaller than 10 MB.");
      return;
    }
    uploadFile.mutate({ taskId, file }, {
      onSuccess: () => toast.success("File attached", `${file.name} is now attached in ERPNext.`),
      onError: (error) => toast.error("Upload failed", error?.message ?? "Check your ERPNext file permissions."),
    });
  }

  return <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
    <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Activity size={14} className="text-indigo-500" /><p className="text-xs font-bold uppercase tracking-wider text-slate-600">Comments & activity</p></div><button type="button" onClick={() => activityQuery.refetch()} disabled={activityQuery.isFetching} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600" aria-label="Refresh activity"><RefreshCw size={13} className={activityQuery.isFetching ? "animate-spin" : ""} /></button></div>
    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Paperclip size={13} className="text-slate-400" /><p className="text-xs font-bold text-slate-600">Attachments</p><span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">{activityQuery.data?.attachments?.length ?? 0}</span></div><label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px] font-bold text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"><input type="file" className="hidden" onChange={upload} disabled={uploadFile.isPending} />{uploadFile.isPending ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />} Upload</label></div>
      {activityQuery.data?.attachments?.length > 0 ? <div className="mt-2 space-y-1">{activityQuery.data.attachments.map((file) => <a key={file.name || file.file_url} href={file.file_url} target="_blank" rel="noreferrer" className="group flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-slate-50"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><FileText size={12} /></span><span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-600 group-hover:text-indigo-700">{file.file_name || file.name}</span>{file.is_private ? <span className="text-[8px] font-bold uppercase text-slate-400">Private</span> : null}<ExternalLink size={11} className="text-slate-300" /></a>)}</div> : <p className="mt-2 px-2 py-1 text-[10px] text-slate-400">No files attached to this task.</p>}
    </div>
    <form onSubmit={submit} className="mt-3 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"><textarea value={comment} onChange={(event) => setComment(event.target.value)} disabled={addComment.isPending} rows={2} placeholder="Write a comment to ERPNext…" className="w-full resize-none border-0 px-2 py-1 text-sm text-slate-700 outline-none placeholder:text-slate-400" /><div className="flex justify-end border-t border-slate-100 pt-2"><button type="submit" disabled={!comment.trim() || addComment.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">{addComment.isPending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />} Comment</button></div></form>
    <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
      {activityQuery.isPending ? <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-400"><Loader2 size={13} className="animate-spin" /> Loading ERPNext activity…</div> : activityQuery.isError ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">{activityQuery.error?.message || "Activity could not be loaded."}</p> : entries.length ? entries.map((entry) => <article key={entry.id} className="flex gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/70"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${entry.type === "comment" ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>{entry.type === "comment" ? <MessageSquare size={13} /> : <UserRound size={13} />}</span><div className="min-w-0"><div className="flex flex-wrap items-center gap-x-2"><p className="text-xs font-bold text-slate-700">{entry.author || "ERPNext user"}</p><time className="text-[9px] text-slate-400">{displayTime(entry.date)}</time></div><p className="mt-1 text-xs leading-5 text-slate-500">{entry.body}</p></div></article>) : <div className="py-7 text-center"><MessageSquare size={18} className="mx-auto text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-500">No activity yet</p><p className="mt-0.5 text-[10px] text-slate-400">Start the conversation above.</p></div>}
    </div>
  </section>;
}
