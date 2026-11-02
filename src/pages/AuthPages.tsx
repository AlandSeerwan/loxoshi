import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase, isConfigured } from '../lib/supabase'
import { loginSchema, registerSchema } from '../lib/schemas'
import { Field, Notice, inputCls, btnCls } from '../components/ui'
import { useAuth } from '../lib/auth'

type Errors = Record<string, string>

function useForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  return { errors, setErrors, formError, setFormError, info, setInfo, busy, setBusy }
}

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Errors {
  const out: Errors = {}
  for (const i of issues) out[String(i.path[0])] ??= i.message
  return out
}

function ConfigWarning() {
  return isConfigured ? null : <Notice kind="error">Supabase is not configured. Copy .env.example to .env.local.</Notice>
}

export function Login() {
  const f = useForm()
  const nav = useNavigate()
  const loc = useLocation()
  const { user } = useAuth()
  const from = (loc.state as { from?: string } | null)?.from ?? '/dashboard'

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const parsed = loginSchema.safeParse({ email: fd.get('email'), password: fd.get('password') })
    if (!parsed.success) return f.setErrors(fieldErrors(parsed.error.issues))
    f.setErrors({}); f.setFormError(''); f.setBusy(true)
    const { error } = await supabase.auth.signInWithPassword(parsed.data)
    f.setBusy(false)
    if (error) {
      f.setFormError(error.message === 'Email not confirmed'
        ? 'Please confirm your email first. Check your inbox for the verification link.'
        : 'Incorrect email or password.')
      return
    }
    nav(from, { replace: true })
  }

  return (
    <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Log in</h1>
      <ConfigWarning />
      {user && <Notice kind="success">You are already signed in. <Link className="underline" to="/dashboard">Go to dashboard</Link></Notice>}
      {f.formError && <Notice kind="error">{f.formError}</Notice>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="email" label="Email" error={f.errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!f.errors.email} aria-describedby={f.errors.email ? 'email-error' : undefined} />
        </Field>
        <Field id="password" label="Password" error={f.errors.password}>
          <input id="password" name="password" type="password" autoComplete="current-password" className={inputCls} aria-invalid={!!f.errors.password} aria-describedby={f.errors.password ? 'password-error' : undefined} />
        </Field>
        <button className={btnCls} disabled={f.busy}>{f.busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-4 text-sm">
        <Link className="underline" to="/forgot-password">Forgot password?</Link> ·{' '}
        <Link className="underline" to="/register">Create account</Link>
      </p>
    </div>
  )
}

export function Register() {
  const f = useForm()
  const nav = useNavigate()

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const parsed = registerSchema.safeParse({
      displayName: fd.get('displayName'), email: fd.get('email'), password: fd.get('password'),
    })
    if (!parsed.success) return f.setErrors(fieldErrors(parsed.error.issues))
    f.setErrors({}); f.setFormError(''); f.setInfo(''); f.setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { display_name: parsed.data.displayName },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })
    f.setBusy(false)
    if (error) return f.setFormError(error.message)
    // Supabase returns a user with no identities when the email is already registered.
    if (data.user && data.user.identities?.length === 0) {
      return f.setFormError('That email may already be registered. Try logging in or resetting your password.')
    }
    // Session present => email confirmation is OFF in the Supabase project.
    if (data.session) nav('/account/edit', { replace: true })
    // No session => confirmation is ON: the user must click the emailed link first.
    else f.setInfo('Account created. Check your email for a confirmation link, then log in.')
  }

  return (
    <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Create an account</h1>
      <ConfigWarning />
      {f.formError && <Notice kind="error">{f.formError}</Notice>}
      {f.info && <Notice kind="success">{f.info}</Notice>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="displayName" label="Display name" error={f.errors.displayName}>
          <input id="displayName" name="displayName" autoComplete="nickname" className={inputCls} aria-invalid={!!f.errors.displayName} aria-describedby={f.errors.displayName ? 'displayName-error' : undefined} />
        </Field>
        <Field id="email" label="Email" error={f.errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!f.errors.email} aria-describedby={f.errors.email ? 'email-error' : undefined} />
        </Field>
        <Field id="password" label="Password (min. 8 characters)" error={f.errors.password}>
          <input id="password" name="password" type="password" autoComplete="new-password" className={inputCls} aria-invalid={!!f.errors.password} aria-describedby={f.errors.password ? 'password-error' : undefined} />
        </Field>
        <button className={btnCls} disabled={f.busy}>{f.busy ? 'Creating account…' : 'Register'}</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link className="underline" to="/login">Log in</Link></p>
    </div>
  )
}

export function ForgotPassword() {
  const f = useForm()

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim()
    if (!/^\S+@\S+\.\S+$/.test(email)) return f.setErrors({ email: 'Enter a valid email' })
    f.setErrors({}); f.setFormError(''); f.setBusy(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    })
    f.setBusy(false)
    if (error) return f.setFormError(error.message)
    // Same message whether or not the account exists.
    f.setInfo('If that email has an account, a reset link has been sent.')
  }

  return (
    <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Reset password</h1>
      {f.formError && <Notice kind="error">{f.formError}</Notice>}
      {f.info && <Notice kind="success">{f.info}</Notice>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="email" label="Email" error={f.errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!f.errors.email} />
        </Field>
        <button className={btnCls} disabled={f.busy}>{f.busy ? 'Sending…' : 'Send reset link'}</button>
      </form>
      <p className="mt-4 text-sm"><Link className="underline" to="/login">Back to log in</Link></p>
    </div>
  )
}

export function UpdatePassword() {
  const f = useForm()
  const nav = useNavigate()
  const { user, loading } = useAuth()

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const pw = String(new FormData(e.currentTarget).get('password') ?? '')
    if (pw.length < 8) return f.setErrors({ password: 'Password must be at least 8 characters' })
    f.setErrors({}); f.setFormError(''); f.setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    f.setBusy(false)
    if (error) return f.setFormError(error.message)
    nav('/account', { replace: true })
  }

  if (!loading && !user) {
    return (
      <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <Notice kind="error">This reset link is invalid or has expired.</Notice>
        <Link className="underline" to="/forgot-password">Request a new link</Link>
      </div>
    )
  }
  return (
    <div className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">Choose a new password</h1>
      {f.formError && <Notice kind="error">{f.formError}</Notice>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="password" label="New password (min. 8 characters)" error={f.errors.password}>
          <input id="password" name="password" type="password" autoComplete="new-password" className={inputCls} aria-invalid={!!f.errors.password} />
        </Field>
        <button className={btnCls} disabled={f.busy}>{f.busy ? 'Saving…' : 'Update password'}</button>
      </form>
    </div>
  )
}

