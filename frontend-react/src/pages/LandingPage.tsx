import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  ArrowRight,
  UploadCloud,
  Layers,
  Activity,
  Globe,
  Lock,
  FileText,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Terminal,
  Cpu,
  AlertTriangle,
  Sparkles,
  Download,
  Smartphone,
} from 'lucide-react';
import { SentinelLogo } from '../components/ui/SentinelLogo';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { GlassCard } from '../components/ui/GlassCard';
import { RiskGauge } from '../components/ui/RiskGauge';
import { BackgroundDecorations } from '../components/ui/BackgroundDecorations';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'sample1' | 'sample2'>('sample2');

  const features = [
    {
      title: 'App Security Scanner',
      desc: 'Decompile and inspect Android APK (DEX, manifest) and iOS IPA (Mach-O, Info.plist) packages inside an isolated environment.',
      icon: UploadCloud,
      tag: 'STATIC ENGINE',
    },
    {
      title: 'Permission Intelligence',
      desc: 'Audit sensitive runtime capabilities, detect privilege escalation patterns, and distinguish declared permissions from active usage.',
      icon: Lock,
      tag: 'PRIVILEGE AUDIT',
    },
    {
      title: 'Behavior Analysis',
      desc: 'Execute untrusted code in an ephemeral dynamic sandbox to observe reflective API invocations, dynamic class loading, and tampering.',
      icon: Activity,
      tag: 'DYNAMIC SANDBOX',
    },
    {
      title: 'Network Intelligence',
      desc: 'Capture egress connection metadata, extract hardcoded command-and-control IPs, and identify insecure cleartext HTTP traffic.',
      icon: Globe,
      tag: 'TELEMETRY',
    },
    {
      title: 'Continuous Monitoring',
      desc: 'Track supported Android activity over 24, 48, or 72-hour sessions via consent-approved VpnService packet header telemetry.',
      icon: Cpu,
      tag: 'RUNTIME GUARDIAN',
    },
    {
      title: 'AI Security Reports',
      desc: 'Synthesize verifiable findings, calibrated ML risk scores, and developer remediation roadmaps into publication-ready executive PDFs.',
      icon: FileText,
      tag: 'AI ANALYST',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Upload or Authorize',
      desc: 'Upload an Android APK or iOS IPA package, or authorize on-device network telemetry via Android VpnService with explicit consent.',
      icon: UploadCloud,
    },
    {
      step: '02',
      title: 'Multi-Engine Inspection',
      desc: 'Our pipeline executes 9 automated stages: bytecode decompilation, YARA rule matching, ML classification, and isolated sandbox execution.',
      icon: Layers,
    },
    {
      step: '03',
      title: 'Evidence-Backed Verdict',
      desc: 'Receive a concrete risk assessment backed by observable indicators. Never claim an app is malicious without verifiable technical proof.',
      icon: Shield,
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] text-white selection:bg-[#0ea5e9]/30 selection:text-white">
      <BackgroundDecorations />

      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <SentinelLogo size="md" />

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#overview" className="hover:text-sky-400 transition">Overview</a>
            <a href="#features" className="hover:text-sky-400 transition">Features</a>
            <a href="#how-it-works" className="hover:text-sky-400 transition">How It Works</a>
            <a href="#security" className="hover:text-sky-400 transition">Security Boundaries</a>
          </nav>

          {/* CTA Actions */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(localStorage.getItem('sentinel_token') ? '/app/overview' : '/auth')}
              className="text-xs font-semibold text-slate-300 hover:text-white px-3.5 py-2 rounded-xl transition"
            >
              {localStorage.getItem('sentinel_token') ? 'Console' : 'Sign In'}
            </button>
            <Button
              variant="cta"
              size="sm"
              onClick={() => navigate('/app/scanner')}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="overview" className="relative z-10 pt-24 pb-20 px-6 max-w-7xl mx-auto text-center">
        {/* Beta Status Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border-white/10 mb-8 animate-reveal-up">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="meta-technical text-[10px] text-sky-300 font-bold">
            v1.0.0 PUBLIC PLATFORM BETA
          </span>
          <span className="text-white/20">•</span>
          <span className="text-xs text-slate-400">Android & iOS Analysis Engine</span>
        </div>

        {/* Editorial Headline with Shimmer */}
        <h1 className="font-heading font-black text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[1.05] max-w-5xl mx-auto mb-6">
          Know What Your Apps{' '}
          <span className="text-shimmer">Are Really Doing.</span>
        </h1>

        {/* Supporting Copy */}
        <p className="font-body text-base md:text-xl text-[#94a3b8] max-w-3xl mx-auto leading-relaxed mb-10">
          Sentinel Mobile analyzes mobile applications, identifies suspicious behavior, and helps
          you understand what data your apps access and transmit—backed by observable bytecode evidence,
          not assumptions.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 mb-14">
          <Button
            variant="cta"
            size="lg"
            onClick={() => navigate('/app/scanner')}
            icon={<UploadCloud className="w-5 h-5" />}
          >
            Start Free Scan
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/app/overview')}
            icon={<ExternalLink className="w-4 h-4 text-sky-400" />}
          >
            Explore Platform Console
          </Button>
          <a
            href="/downloads/SentinelMobile-v1.0.0.apk"
            download="SentinelMobile-v1.0.0.apk"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 transition shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download Android APK (v1.0.0)</span>
          </a>
        </div>

        {/* Technical Truth & Trust Row */}
        <div className="pt-8 border-t border-white/5 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="meta-technical text-[10px] text-slate-400">Zero Inferred Malice</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="meta-technical text-[10px] text-slate-400">Isolated Ephemeral VM</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="meta-technical text-[10px] text-slate-400">Consent-Driven VPN</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="meta-technical text-[10px] text-slate-400">No TLS Decryption</span>
          </div>
        </div>
      </section>

      {/* Stats Capabilities Section */}
      <section className="relative z-10 py-12 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            {
              title: 'APK + IPA Analysis',
              detail: 'Full support for Android DEX & iOS Mach-O binaries',
              badge: 'CROSS-PLATFORM',
            },
            {
              title: 'Static + Dynamic Sandbox',
              detail: 'Heuristic YARA rules paired with CPU/RAM-capped emulation',
              badge: 'DUAL ENGINE',
            },
            {
              title: '24–72 Hour Monitoring',
              detail: 'Continuous on-device metadata observation via VpnService',
              badge: 'TELEMETRY',
            },
            {
              title: 'Evidence-Based Reports',
              detail: 'Concrete decompiled proof with executive PDF roadmaps',
              badge: 'AUDIT GRADE',
            },
          ].map((stat, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col justify-between">
              <span className="meta-technical text-[10px] text-sky-400 font-bold mb-3">
                {stat.badge}
              </span>
              <h3 className="font-heading font-black text-2xl text-white tracking-tight mb-1">
                {stat.title}
              </h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Realistic Interactive Dashboard Preview */}
      <section className="relative z-10 py-16 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <Badge variant="accent" size="sm" className="mb-2">LIVE DEMONSTRATION</Badge>
          <h2 className="font-heading font-black text-3xl md:text-4xl text-white tracking-tight">
            Interactive Security Console Preview
          </h2>
          <p className="text-xs text-slate-400 max-w-xl mx-auto mt-2">
            Illustrative sample data demonstrating side-by-side contrast between a clean enterprise application
            and a high-risk banking trojan.
          </p>
        </div>

        {/* Glassmorphic Panel Window */}
        <div className="glass-panel rounded-3xl border-white/10 p-6 md:p-8 shadow-2xl shadow-sky-950/20 max-w-6xl mx-auto relative overflow-hidden">
          {/* Sample Selector Tabs */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10 flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <span className="meta-technical text-[10px] text-slate-400">Target Sample:</span>
              <div className="flex bg-[#0a0a0f] p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => setActiveTab('sample1')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'sample1'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SecureBank Mobile (Clean)
                </button>
                <button
                  onClick={() => setActiveTab('sample2')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'sample2'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  BankBot Trojan (Malicious)
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-xs">
              <span className="text-slate-400">Status:</span>
              <Badge variant={activeTab === 'sample1' ? 'clean' : 'high'}>
                {activeTab === 'sample1' ? 'VERDICT: CLEAN' : 'VERDICT: SUSPICIOUS'}
              </Badge>
            </div>
          </div>

          {/* Preview Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            {/* Left: Risk Score & Dimension Breakdown */}
            <div className="p-6 rounded-2xl bg-[#0a0a0f]/80 border border-white/5 flex flex-col items-center justify-center text-center">
              <RiskGauge
                score={activeTab === 'sample1' ? 0.0 : 68.0}
                riskLevel={activeTab === 'sample1' ? 'Low' : 'High'}
                verdict={activeTab === 'sample1' ? 'CLEAN' : 'SUSPICIOUS'}
                size="md"
              />

              <div className="w-full mt-6 pt-6 border-t border-white/5 space-y-2 text-left">
                <span className="meta-technical text-[9px] text-slate-400 block mb-2">
                  5-Dimension Weighted Score
                </span>
                {[
                  { name: 'Static Bytecode', score: activeTab === 'sample1' ? 0 : 95, weight: '20%' },
                  { name: 'Runtime Sandbox', score: activeTab === 'sample1' ? 0 : 20, weight: '25%' },
                  { name: 'Network Egress', score: activeTab === 'sample1' ? 0 : 20, weight: '20%' },
                  { name: 'Data Exposure', score: activeTab === 'sample1' ? 0 : 95, weight: '25%' },
                  { name: 'Reputation', score: activeTab === 'sample1' ? 0 : 71, weight: '10%' },
                ].map((d, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{d.name}</span>
                    <span className="font-mono font-bold text-slate-200">
                      {d.score} / 100 <span className="text-[10px] text-slate-500 font-normal">({d.weight})</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Security Findings Feed & Technical Evidence */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-heading font-bold text-sm text-white uppercase tracking-wider">
                  {activeTab === 'sample1' ? '0 Security Findings Identified' : '10 Confirmed Technical Findings'}
                </h4>
                <span className="text-[11px] font-mono text-slate-400">
                  Confidence: <span className="text-emerald-400 font-bold">95.0%</span>
                </span>
              </div>

              {activeTab === 'sample1' ? (
                <div className="p-8 rounded-2xl bg-[#0a0a0f]/60 border border-emerald-500/20 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <p className="font-heading font-bold text-white text-base">
                    No Security Anomalies or Malicious Signatures Detected
                  </p>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Application uses strict transport security, valid release certificates, non-debuggable flags,
                    and requests zero high-privilege dangerous permissions.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {[
                    {
                      rule: 'RULE-PERM-003',
                      title: 'Overlay Attack & Accessibility Service Threat',
                      sev: 'CRITICAL',
                      evidence: 'SYSTEM_ALERT_WINDOW + BIND_ACCESSIBILITY_SERVICE declared',
                    },
                    {
                      rule: 'RULE-CODE-001',
                      title: 'Dynamic Untrusted Code Loading (DCL)',
                      sev: 'CRITICAL',
                      evidence: 'DexClassLoader.loadClass() observed in primary bytecode',
                    },
                    {
                      rule: 'RULE-NET-001',
                      title: 'Hardcoded Command & Control Non-Standard IP',
                      sev: 'HIGH',
                      evidence: 'Direct egress IP: 198.51.100.42:8080 (Non-TLS HTTP)',
                    },
                    {
                      rule: 'DYN-ACC-001',
                      title: 'Active Accessibility Event Interception',
                      sev: 'HIGH',
                      evidence: 'Observed runtime TYPE_WINDOW_STATE_CHANGED scraping in sandbox',
                    },
                  ].map((f, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-[#0a0a0f]/90 border border-white/5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white">{f.title}</span>
                        <Badge variant={f.sev === 'CRITICAL' ? 'critical' : 'high'} size="xs">
                          {f.sev}
                        </Badge>
                      </div>
                      <p className="font-mono text-[11px] text-cyan-300 truncate">
                        Evidence: {f.evidence}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Console Link CTA */}
              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">Want to inspect real binary results?</span>
                <button
                  onClick={() => navigate('/app/scanner')}
                  className="font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                >
                  <span>Launch Live Scanner</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="accent" size="sm" className="mb-3">TECHNICAL CAPABILITIES</Badge>
          <h2 className="font-heading font-black text-4xl md:text-5xl text-white tracking-tight">
            Built for High-Assurance Mobile Audits
          </h2>
          <p className="text-sm text-[#94a3b8] max-w-2xl mx-auto mt-3">
            Comprehensive security intelligence for enterprise analysts, compliance officers,
            and privacy-conscious engineers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => (
            <GlassCard
              key={i}
              glowOnHover
              className="flex flex-col justify-between"
              title={
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500/10 to-violet-500/10 border border-white/10 flex items-center justify-center text-sky-400">
                    <feat.icon className="w-5 h-5" />
                  </div>
                  <span className="meta-technical text-[9px] text-sky-400 block">{feat.tag}</span>
                  <span className="font-heading font-bold text-lg text-white block">{feat.title}</span>
                </div>
              }
            >
              <p className="text-xs text-[#94a3b8] leading-relaxed mt-2">{feat.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="accent" size="sm" className="mb-3">WORKFLOW ARCHITECTURE</Badge>
          <h2 className="font-heading font-black text-4xl md:text-5xl text-white tracking-tight">
            How Sentinel Mobile Works
          </h2>
          <p className="text-sm text-[#94a3b8] max-w-2xl mx-auto mt-3">
            A transparent three-step security lifecycle providing reproducible, verifiable verdicts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((st, i) => (
            <div key={i} className="glass-panel p-8 rounded-3xl border-white/5 relative">
              <span className="font-heading font-black text-6xl text-white/5 absolute top-6 right-6">
                {st.step}
              </span>
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-6">
                <st.icon className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-black text-xl text-white tracking-tight mb-2">
                {st.title}
              </h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform & Security Limitations Charter */}
      <section id="security" className="relative z-10 py-16 px-6 max-w-5xl mx-auto">
        <div className="glass-panel p-8 rounded-3xl border-sky-500/20 bg-sky-950/10 space-y-4">
          <div className="flex items-center space-x-3">
            <Lock className="w-6 h-6 text-sky-400 flex-shrink-0" />
            <h3 className="font-heading font-black text-xl text-white">
              Platform Boundaries & Transparency Guarantee
            </h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Sentinel Mobile operates under strict ethical and technical boundaries:
          </p>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li>We do not claim access to other applications' private internal storage or private sandboxes.</li>
            <li>On-device network monitoring operates strictly with explicit user consent via authorized OS interfaces (e.g., Android VpnService).</li>
            <li>We inspect connection metadata (destination IPs, ports, DNS query names). We do not transparently decrypt HTTPS payloads.</li>
            <li>iOS dynamic analysis is independently gated, requiring compatible macOS or research virtualization environments.</li>
          </ul>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative z-10 py-24 px-6 max-w-5xl mx-auto text-center">
        <div className="glass-panel rounded-3xl border-white/10 p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-sky-500/5 via-violet-500/5 to-transparent pointer-events-none" />
          <h2 className="font-heading font-black text-4xl md:text-6xl text-white tracking-tight mb-4">
            Your Apps. Your Data. <span className="text-shimmer">Your Visibility.</span>
          </h2>
          <p className="text-sm text-[#94a3b8] max-w-xl mx-auto mb-8 leading-relaxed">
            Eliminate security blindspots. Analyze application packages in seconds with complete
            technical evidence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              variant="cta"
              size="lg"
              onClick={() => navigate('/app/scanner')}
              icon={<ArrowRight className="w-5 h-5" />}
            >
              Start Analyzing Apps
            </Button>
            <a
              href="/downloads/SentinelMobile-v1.0.0.apk"
              download="SentinelMobile-v1.0.0.apk"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 transition"
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>Download Mobile APK</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-12 px-6 bg-[#07070a]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <SentinelLogo size="sm" />
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <a href="#overview" className="hover:text-white transition">Overview</a>
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#security" className="hover:text-white transition">Security Charter</a>
            <a href="/downloads/Sentinel_Mobile_Architecture_and_ML.pdf" download="Sentinel_Mobile_Architecture_and_ML.pdf" className="text-sky-400 hover:text-sky-300 transition">Architecture &amp; ML PDF</a>
            <a href="/api/v1/health" target="_blank" rel="noreferrer" className="hover:text-white transition">API Health</a>
            <a href="/docs" target="_blank" rel="noreferrer" className="hover:text-white transition">REST Docs</a>
          </div>
          <p className="text-[11px] font-mono text-slate-500">
            © 2026 Sentinel Mobile. Open source cybersecurity MVP.
          </p>
        </div>
      </footer>
    </div>
  );
};
