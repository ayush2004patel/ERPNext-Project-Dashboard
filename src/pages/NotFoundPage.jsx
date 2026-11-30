import { AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 ring-1 ring-indigo-500/20">
        <AlertCircle size={28} className="text-indigo-400" />
      </div>
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-800">
          404 — Page Not Found
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          The page you’re looking for doesn’t exist.
        </p>
      </div>
      <Link
        to="/"
        className="mt-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}
