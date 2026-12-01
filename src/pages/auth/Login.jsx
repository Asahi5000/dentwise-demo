import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Stethoscope } from 'lucide-react'
import { toast } from 'sonner'

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  function submit(event) {
    event.preventDefault()
  }

  function demoLogin() {
    setLoading(true)
    localStorage.setItem('dentwise_demo_session', 'demo-owner')
    toast.success('Welcome to DentWise')
    setTimeout(() => navigate('/'), 250)
  }

  return (
    <main className="grid min-h-screen bg-[#f4f7fb] lg:grid-cols-[44%_56%]">
      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-[420px]">
          <Link to="/" className="mb-10 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#10233b] text-white"><Stethoscope size={23} /></span>
            <span><span className="block text-xl font-bold text-slate-900">DentWise</span><span className="block text-xs text-slate-400">Dental Management</span></span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in to manage your dental practice.</p>
          <form className="mt-8 space-y-5" onSubmit={submit}>
            <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span><input type="email" required placeholder="doctor@dentwise.com" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></label>
            <label className="block">
              <span className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700"><span>Password</span><Link to="/forgot-password" className="font-medium text-blue-600">Forgot password?</Link></span>
              <span className="relative block"><input type={showPassword ? 'text' : 'password'} required placeholder="Enter your password" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-slate-400" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>
            </label>
            <button type="button" onClick={demoLogin} disabled={loading} className="h-12 w-full rounded-xl bg-[#286fc7] text-sm font-semibold text-white shadow-lg shadow-blue-600/15 transition hover:bg-[#205faa] disabled:opacity-60">{loading ? 'Signing in...' : 'Sign in to demo'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">Don't have an account? <Link to="/register" className="font-semibold text-blue-600">Create account</Link></p>
        </div>
      </section>
      <section className="relative hidden overflow-hidden bg-[#10233b] lg:block">
        <div className="absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full border-[80px] border-white/[0.025]" />
        <div className="absolute bottom-[-160px] left-[-100px] h-[380px] w-[380px] rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute inset-0 flex items-center justify-center px-16">
          <div className="max-w-lg text-white">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-blue-300">Practice management</p>
            <h2 className="text-5xl font-bold leading-tight">Better care starts with a smarter workspace.</h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-slate-300">Manage appointments, queues, patients, payments, and staff from one focused dental dashboard.</p>
          </div>
        </div>
      </section>
    </main>
  )
}
