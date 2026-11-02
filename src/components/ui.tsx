import type { HTMLAttributes, ReactNode } from 'react'

export const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition duration-150 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/10'

export const btnCls =
  'inline-flex items-center justify-center gap-1.5 font-medium rounded-lg bg-navy-900 text-white px-4 py-2 text-sm shadow-xs hover:bg-navy-800 active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer'

export const secondaryBtnCls =
  'inline-flex items-center justify-center gap-1.5 font-medium rounded-lg border border-slate-200 bg-white text-slate-700 px-3 py-1.5 text-xs shadow-xs hover:bg-slate-50 hover:text-slate-900 active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer'

export const cardCls =
  'rounded-xl border border-slate-200/90 bg-white shadow-xs'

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
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 flex items-center gap-1 text-xs text-red-600">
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
      className={`mb-4 flex items-start gap-2.5 rounded-lg border p-3.5 text-xs font-medium sm:text-sm ${
        isError
          ? 'border-red-200 bg-red-50/80 text-red-800'
          : 'border-emerald-200 bg-emerald-50/80 text-emerald-800'
      }`}
    >
      <span className="text-sm select-none">{isError ? '🛑' : '✅'}</span>
      <div className="flex-1 leading-relaxed">{children}</div>
    </div>
  )
}

/* Shadcn-Style Card Primitives */
export function Card({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-xl border border-slate-200/90 bg-white text-slate-900 shadow-xs ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex flex-col space-y-1.5 p-5 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ className = '', children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={`font-semibold tracking-tight text-slate-900 leading-none ${className}`} {...props}>
      {children}
    </h3>
  )
}

export function CardDescription({ className = '', children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-xs text-slate-500 leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  )
}

export function CardContent({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-5 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex items-center p-5 pt-0 ${className}`} {...props}>
      {children}
    </div>
  )
}

/* Shadcn-Style Badge */
export function Badge({
  variant = 'default',
  className = '',
  children,
}: {
  variant?: 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive'
  className?: string
  children: ReactNode
}) {
  const variants = {
    default: 'bg-navy-900 text-white hover:bg-navy-800',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    outline: 'border border-slate-200 text-slate-700',
    success: 'border border-emerald-200 bg-emerald-50 text-emerald-800',
    warning: 'border border-amber-200 bg-amber-50 text-amber-900',
    destructive: 'border border-red-200 bg-red-50 text-red-700',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
