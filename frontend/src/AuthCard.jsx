const BACKGROUND = "bg-gradient-to-br from-slate-900 via-slate-800 to-teal-700";

export const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 " +
  "outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200";

export const buttonClass =
  "w-full rounded-lg bg-teal-600 py-2.5 font-semibold text-white transition " +
  "hover:bg-teal-700 disabled:opacity-60";

export function Field({ label, ...props }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input {...props} required className={inputClass} />
    </label>
  );
}

export default function AuthCard({ title, subtitle, error, children }) {
  return (
    <div className={`flex min-h-screen items-center justify-center p-4 ${BACKGROUND}`}>
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-teal-100 text-2xl">
            🎓
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {children}
      </div>
    </div>
  );
}