import { Link, useNavigate } from 'react-router-dom'
import { Stethoscope } from 'lucide-react'
import { toast } from 'sonner'

export default function Register() {
  const navigate = useNavigate()
  function submit(event) {
    event.preventDefault()
    localStorage.setItem('dentwise_demo_session', 'demo-owner')
    toast.success('Demo account created')
    navigate('/')
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-4 py-10">
      <div className="w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_12px_40px_rgba(15,23,42,.08)]">
        <Link to="/" className="mb-7 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#10233b] text-white"><Stethoscope size={21} /></span><span className="text-lg font-bold text-slate-900">DentWise</span></Link>
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Set up your dental practice workspace.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Full name</span><input required className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-blue-500" /></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span><input type="email" required className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-blue-500" /></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Password</span><input type="password" required minLength={8} className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-blue-500" /></label>
          <button type="submit" className="h-12 w-full rounded-xl bg-[#286fc7] text-sm font-semibold text-white">Create demo account</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-blue-600">Sign in</Link></p>
      </div>
    </main>
  )
}
