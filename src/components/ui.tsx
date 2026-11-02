import type { ReactNode } from 'react'

export const inputCls =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs transition duration-150 ease-in-out focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/10'

export const btnCls =
  'inline-flex items-center justify-center font-semibold rounded-xl bg-gradient-to-r from-brand-600 to-navy-800 text-white px-4 py-2.5 text-sm shadow-xs hover:from-brand-700 hover:to-navy-900 active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none'

export const secondaryBtnCls =
  'inline-flex items-center justify-center font-medium rounded-xl border border-slate-200 bg-white text-slate-700 px-3.5 py-2 text-xs shadow-xs hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none'

export const cardCls =
  'rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 transition-all duration-200'

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-xs font-semibold tracking-wide text-slate-700 uppercase">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
          <span>⚠️</span> {error}
        </p>
      )}
    </div>
  )
}

export function Notice({
  kind,
  children,
}: {
  kind: 'error' | 'success'
  children: ReactNode
}) {
  const isError = kind === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`mb-5 flex items-start gap-3 rounded-xl border p-4 text-xs font-medium sm:text-sm ${
        isError
          ? 'border-red-200 bg-red-50/90 text-red-800'
          : 'border-emerald-200 bg-emerald-50/90 text-emerald-800'
      }`}
    >
      <span className="text-base select-none">{isError ? '🛑' : '✅'}</span>
      <div className="flex-1 leading-relaxed">{children}</div>
    </div>
  )
}
