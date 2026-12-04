import { useMemo, useState } from "react";
import { Activity, ExternalLink, FileText, Loader2, MessageSquare, Paperclip, RefreshCw, Send, Upload, UserRound } from "lucide-react";
import { useAddProjectComment, useProjectActivity, useUploadProjectFile } from "@/hooks/useProjects";
import { useToast } from "@/hooks/useToast";
import { activityDisplayTime, activityPlainText, activityVersionSummary } from "@/lib/activity";
import ErrorState from "@/components/feedback/ErrorState";

export default function ProjectActivity({ projectId }) {
  const [comment, setComment] = useState("");
  const activityQuery = useProjectActivity(projectId);
  const addComment = useAddProjectComment();
  const uploadFile = useUploadProjectFile();
  const toast = useToast();
  const canWrite = !activityQuery.data?.permissions || Boolean(activityQuery.data.permissions.write);
  const entries = useMemo(() => {
    const data = activityQuery.data;
    if (!data) return [];
    return [...data.comments.map((item) => ({ id: `comment-${item.name}`, type: "comment", author: item.comment_by || item.owner, date: item.creation, body: activityPlainText(item.content) })), ...data.communications.map((item) => ({ id: `communication-${item.name}`, type: "comment", author: item.sender_full_name || item.sender || item.owner, date: item.creation, body: activityPlainText(item.content) })), ...data.versions.map((item) => ({ id: `version-${item.name}`, type: "change", author: item.owner, date: item.creation, body: activityVersionSummary(item, "Project") }))].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [activityQuery.data]);

  function submit(event) {
    event.preventDefault(); const content = comment.trim(); if (!content || !canWrite) return;
    addComment.mutate({ projectId, content }, { onSuccess: () => { setComment(""); toast.success("Project comment added", "The comment is now visible in ERPNext."); }, onError: (error) => toast.error("Comment could not be added", error?.message ?? "Check your ERPNext permissions.") });
  }

  function upload(event) {
    const file = event.target.files?.[0]; event.target.value = ""; if (!file || !canWrite) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("File is too large", "Choose a file smaller than 10 MB."); return; }
    uploadFile.mutate({ projectId, file }, { onSuccess: () => toast.success("Project file attached", `${file.name} is now stored in ERPNext.`), onError: (error) => toast.error("Upload failed", error?.message ?? "Check your ERPNext file permissions.") });
  }

  return <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
    <section className="surface-card h-fit overflow-hidden"><header className="flex items-center justify-between border-b border-slate-100 p-5"><div className="flex items-center gap-2"><Paperclip size={15} className="text-indigo-500" /><div><h2 className="text-sm font-bold text-slate-800">Project files</h2><p className="text-[10px] text-slate-400">Private ERPNext attachments</p></div></div>{canWrite && <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-[10px] font-bold text-white hover:bg-indigo-600"><input type="file" className="hidden" onChange={upload} disabled={uploadFile.isPending} />{uploadFile.isPending ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />} Upload</label>}</header>
      {activityQuery.data?.attachments?.length ? <div className="divide-y divide-slate-100">{activityQuery.data.attachments.map((file) => <a key={file.name || file.file_url} href={file.file_url} target="_blank" rel="noreferrer" className="group flex items-center gap-3 p-4 hover:bg-slate-50"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><FileText size={14} /></span><span className="min-w-0 flex-1 truncate text-xs font-bold text-slate-600 group-hover:text-indigo-700">{file.file_name || file.name}</span>{file.is_private ? <span className="text-[8px] font-bold uppercase text-slate-400">Private</span> : null}<ExternalLink size={12} className="text-slate-300" /></a>)}</div> : <p className="px-5 py-12 text-center text-xs text-slate-400">No files are attached to this project.</p>}
    </section>
    <section className="surface-card overflow-hidden"><header className="flex items-center justify-between border-b border-slate-100 p-5"><div className="flex items-center gap-2"><Activity size={15} className="text-indigo-500" /><div><h2 className="text-sm font-bold text-slate-800">Project conversation and history</h2><p className="text-[10px] text-slate-400">Live ERPNext comments and changes</p></div></div><button type="button" onClick={() => activityQuery.refetch()} disabled={activityQuery.isFetching} aria-label="Refresh project activity" className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-indigo-600"><RefreshCw size={13} className={activityQuery.isFetching ? "animate-spin" : ""} /></button></header>
      {canWrite ? <form onSubmit={submit} className="m-4 rounded-xl border border-slate-200 p-3"><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows="2" placeholder="Write a project comment to ERPNext…" className="w-full resize-none text-sm text-slate-700 outline-none" /><div className="mt-2 flex justify-end border-t border-slate-100 pt-2"><button type="submit" disabled={!comment.trim() || addComment.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40">{addComment.isPending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />} Comment</button></div></form> : <p className="m-4 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-700">Your ERPNext account has read-only access to this project.</p>}
      <div className="max-h-[32rem] space-y-2 overflow-y-auto p-4 pt-0">{activityQuery.isPending ? <p className="py-10 text-center text-xs text-slate-400">Loading ERPNext activity…</p> : activityQuery.isError ? <ErrorState compact error={activityQuery.error} title="Project activity could not be loaded" onRetry={() => activityQuery.refetch()} retrying={activityQuery.isFetching} /> : entries.length ? entries.map((entry) => <article key={entry.id} className="flex gap-3 rounded-xl bg-slate-50 p-3"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${entry.type === "comment" ? "bg-indigo-50 text-indigo-600" : "bg-slate-200 text-slate-500"}`}>{entry.type === "comment" ? <MessageSquare size={13} /> : <UserRound size={13} />}</span><div><div className="flex flex-wrap gap-x-2"><p className="text-xs font-bold text-slate-700">{entry.author || "ERPNext user"}</p><time className="text-[9px] text-slate-400">{activityDisplayTime(entry.date)}</time></div><p className="mt-1 text-xs leading-5 text-slate-500">{entry.body}</p></div></article>) : <p className="py-10 text-center text-xs text-slate-400">No project activity yet.</p>}</div>
    </section>
  </div>;
}
