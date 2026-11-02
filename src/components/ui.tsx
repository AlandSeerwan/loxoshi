import type { ReactNode } from 'react'

export const inputCls =
  'mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2 text-slate-900 shadow-sm aria-[invalid=true]:border-red-600'
export const btnCls =
  'rounded-md bg-brand-600 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60'
export const cardCls = 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6'

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  )
}

export function Notice({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  const cls = kind === 'error' ? 'border-red-300 bg-red-50 text-red-800' : 'border-green-300 bg-green-50 text-green-800'
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`mb-4 rounded border p-3 text-sm ${cls}`}>
      {kind === 'error' ? 'Error: ' : 'Success: '}{children}
    </p>
  )
}

