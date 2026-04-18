import { motion } from 'framer-motion';
import { ArrowRight, Building2, LockKeyhole, MapPinned } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  { label: 'Admin demo', usernameOrEmail: 'admin', password: 'admin123' },
  { label: 'Investor demo', usernameOrEmail: 'investor', password: 'investor123' },
];

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ usernameOrEmail: 'admin', password: 'admin123' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true });
    }
  }, [token, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form);
      toast.success('Signed in to UrbanGrowth');
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      setError(submitError.message);
      toast.error(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-4 py-5 md:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-2.5rem)] max-w-7xl gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.section
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          className="panel panel-dark relative overflow-hidden p-8 md:p-10"
        >
          <div className="absolute right-[-3rem] top-[-3rem] h-48 w-48 rounded-full bg-[rgba(14,138,123,0.16)] blur-3xl" />
          <div className="absolute bottom-[-4rem] left-[-2rem] h-56 w-56 rounded-full bg-[rgba(203,107,57,0.16)] blur-3xl" />

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <p className="eyebrow !text-[#e7c785]">Production-ready SaaS Platform</p>
              <h1 className="heading-display mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
                Predictive Urban Growth Modeling for real estate investment in India.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/76 md:text-lg">
                Track high-growth zones, compare undervalued opportunities, model infrastructure spillover, and trigger retraining from live uploads in one decision workspace.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: Building2,
                  title: 'Top Growth Zones',
                  copy: 'Growth score, yield, and valuation signals blended for fast opportunity ranking.',
                },
                {
                  icon: MapPinned,
                  title: 'Map Intelligence',
                  copy: 'Heat layers, clickable markers, and city filters built on Leaflet.',
                },
                {
                  icon: LockKeyhole,
                  title: 'Admin Operations',
                  copy: 'CSV imports, ETL execution, and ML retraining secured behind JWT auth.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-[24px] border border-white/10 bg-white/6 p-5">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                      <Icon size={18} />
                    </div>
                    <h3 className="text-lg font-bold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-white/72">{item.copy}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          className="panel panel-strong flex items-center p-6 md:p-8"
        >
          <div className="w-full">
            <p className="eyebrow">Investor Login</p>
            <h2 className="heading-display mt-3 text-3xl font-bold">Enter the control room</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              Use one of the demo accounts below or sign in with your own API user once the backend is running.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {demoAccounts.map((account) => (
                <button
                  key={account.label}
                  type="button"
                  className="button-secondary"
                  onClick={() => setForm(account)}
                >
                  {account.label}
                </button>
              ))}
            </div>

            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]">Username or email</label>
                <input
                  className="field"
                  value={form.usernameOrEmail}
                  onChange={(event) => setForm((current) => ({ ...current, usernameOrEmail: event.target.value }))}
                  placeholder="admin"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--text-secondary)]">Password</label>
                <input
                  className="field"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder="••••••••"
                />
              </div>

              {error ? (
                <div className="rounded-[18px] border border-[rgba(203,107,57,0.22)] bg-[rgba(203,107,57,0.08)] px-4 py-3 text-sm text-[var(--accent-rust)]">
                  {error}
                </div>
              ) : null}

              <button type="submit" className="button-primary w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Open platform'}
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="mt-8 rounded-[24px] border border-[var(--line)] bg-white/65 p-5">
              <p className="text-sm font-semibold text-[var(--text-secondary)]">Demo credentials</p>
              <div className="mt-3 space-y-2 text-sm">
                <p><span className="font-bold">Admin:</span> `admin` / `admin123`</p>
                <p><span className="font-bold">Investor:</span> `investor` / `investor123`</p>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
