import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  Mail,
  User,
  Building2,
  ArrowRight,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { SentinelLogo } from '../components/ui/SentinelLogo';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { BackgroundDecorations } from '../components/ui/BackgroundDecorations';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [orgName, setOrgName] = useState<string>('');
  const [accountType, setAccountType] = useState<'consumer' | 'enterprise_analyst'>('enterprise_analyst');
  const [consentChecked, setConsentChecked] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [demoLoading, setDemoLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'register' && !consentChecked) {
      setError('You must acknowledge the Sentinel Privacy & Platform Boundary Policy to register.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await SentinelApiService.login(email, password);
      } else {
        await SentinelApiService.register({
          email,
          password,
          full_name: fullName,
          role: accountType,
          organization_name: accountType === 'enterprise_analyst' ? orgName || 'Enterprise Security' : undefined,
        });
      }
      navigate('/app/overview');
    } catch (err: any) {
      setError(err?.message || 'Unable to authenticate with Sentinel backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSession = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      await SentinelApiService.loginDemoAnalyst();
      navigate('/app/overview');
    } catch (err: any) {
      setError(err?.message || 'Backend unreachable; entering offline demonstration mode.');
      setTimeout(() => navigate('/app/overview'), 900);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] text-white flex flex-col justify-center py-12 px-6">
      <BackgroundDecorations />

      <div className="relative z-10 max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center space-x-2 text-xs text-slate-400 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <SentinelLogo size="sm" />
        </div>

        <GlassCard className="p-7 space-y-6">
          <div className="space-y-1.5">
            <span className="meta-technical text-[10px] text-sky-400 font-bold">
              SENTINEL PLATFORM ACCESS
            </span>
            <h1 className="font-display text-2xl font-extrabold text-white">
              {mode === 'login' ? 'Sign In to Security Console' : 'Create Analyst Account'}
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Access isolated binary auditing, consent-based VpnService telemetry, and evidence-backed PDF reporting.
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 rounded-xl bg-[#0a0a0f] p-1 border border-white/5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 rounded-lg font-bold transition ${
                mode === 'login'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 rounded-lg font-bold transition ${
                mode === 'register'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-300 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {mode === 'register' && (
              <>
                <div>
                  <label className="text-slate-400 block mb-1.5 font-medium">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Alex Rivera"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1.5 font-medium">Account Tier</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAccountType('enterprise_analyst')}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        accountType === 'enterprise_analyst'
                          ? 'border-sky-500/60 bg-sky-500/10 text-white'
                          : 'border-white/5 bg-[#0a0a0f] text-slate-400'
                      }`}
                    >
                      <p className="font-bold text-[11px]">Enterprise Analyst</p>
                      <p className="text-[10px] text-slate-500">Fleet + Threat Intel</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountType('consumer')}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        accountType === 'consumer'
                          ? 'border-sky-500/60 bg-sky-500/10 text-white'
                          : 'border-white/5 bg-[#0a0a0f] text-slate-400'
                      }`}
                    >
                      <p className="font-bold text-[11px]">Consumer</p>
                      <p className="text-[10px] text-slate-500">Personal App Audits</p>
                    </button>
                  </div>
                </div>

                {accountType === 'enterprise_analyst' && (
                  <div>
                    <label className="text-slate-400 block mb-1.5 font-medium">Organization (Optional)</label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="Acme Mobile SecOps"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="text-slate-400 block mb-1.5 font-medium">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.org"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1.5 font-medium">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {mode === 'register' && (
              <label className="flex items-start space-x-2.5 p-3 rounded-xl bg-[#0a0a0f]/60 border border-white/5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 accent-sky-500"
                />
                <span className="text-[11px] text-slate-400 leading-relaxed">
                  I understand Sentinel Mobile analyzes binaries in isolated containers and strictly requires explicit device-owner consent for on-device metadata telemetry.
                </span>
              </label>
            )}

            <Button
              type="submit"
              variant="cta"
              size="md"
              className="w-full"
              loading={loading}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              {mode === 'login' ? 'Authenticate & Enter Console' : 'Create Account & Continue'}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="bg-[#14141d] px-2 meta-technical text-slate-500">OR INSTANT ACCESS</span>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="md"
            className="w-full"
            loading={demoLoading}
            onClick={handleDemoSession}
            icon={<Sparkles className="w-4 h-4 text-sky-400" />}
          >
            Launch Live Enterprise Analyst Session
          </Button>
        </GlassCard>

        <p className="text-center text-[11px] text-slate-500">
          Evidence-first security auditing • Zero speculative verdicts
        </p>
      </div>
    </div>
  );
};
