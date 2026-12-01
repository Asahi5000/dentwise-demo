import { Link } from 'react-router-dom'
import { ArrowLeft, Stethoscope } from 'lucide-react'
import { toast } from 'sonner'

export default function ForgotPassword() {
  function submit(event) {
    event.preventDefault()
    toast.success('Password reset instructions sent')
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-4">
      <div className="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_12px_40px_rgba(15,23,42,.08)]">
        <span className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-[#10233b] text-white"><Stethoscope size={22} /></span>
        <h1 className="text-2xl font-bold text-slate-900">Reset your password</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Enter your email and we'll send you instructions to reset your password.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span><input type="email" required placeholder="doctor@dentwise.com" className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-blue-500" /></label>
          <button type="submit" className="h-12 w-full rounded-xl bg-[#286fc7] text-sm font-semibold text-white">Send reset link</button>
        </form>
        <Link to="/login" className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={16} /> Back to sign in</Link>
      </div>
    </main>
  )
}
