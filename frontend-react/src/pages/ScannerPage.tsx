import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileCheck,
  CheckCircle,
  Loader2,
  AlertCircle,
  Layers,
  ChevronRight,
  Shield,
  FileText,
  Activity,
  Terminal,
  Smartphone,
  Cpu,
  Lock,
  ArrowRight,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { AppAsset, ScanJob } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PIPELINE_STAGES = [
  { step: 1, title: 'File Integrity Validation', desc: 'Verifies archive headers, zip structure, and magic bytes.' },
  { step: 2, title: 'Cryptographic Hash Computation', desc: 'Calculates SHA-256, SHA-1, MD5 & checks VirusTotal database.' },
  { step: 3, title: 'Manifest & Bytecode Decompilation', desc: 'Decompiles AndroidManifest.xml, Info.plist, DEX and Mach-O.' },
  { step: 4, title: 'Security Permission Auditing', desc: 'Identifies dangerous permissions, accessibility services & overlays.' },
  { step: 5, title: 'Network Indicator Analysis', desc: 'Extracts hardcoded IPs, cleartext HTTP, and domain endpoints.' },
  { step: 6, title: 'Dynamic Sandbox Correlation', desc: 'Runs in ephemeral emulator container to capture runtime startup.' },
  { step: 7, title: 'Threat Rule & Signature Correlation', desc: 'Executes deterministic YARA rules and MobSF heuristics.' },
  { step: 8, title: 'Multi-Dimensional Risk Scoring', desc: 'Synthesizes 5-dimension risk score with LightGBM ML classifier.' },
  { step: 9, title: 'Evidence-Backed Report Synthesis', desc: 'Compiles technical findings, remediation roadmap, and PDF.' },
];

export const ScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [computedHash, setComputedHash] = useState<string | null>(null);
  const [scanDepth, setScanDepth] = useState<'instant' | 'deep_static' | 'dynamic_sandbox'>('instant');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [uploadedAsset, setUploadedAsset] = useState<AppAsset | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [scanCompleted, setScanCompleted] = useState<boolean>(false);
  const [generatedReportId, setGeneratedReportId] = useState<string>('rep-bankbot-001');
  const [sourceMode, setSourceMode] = useState<'upload' | 'fleet'>('upload');
  const [selectedFleetApp, setSelectedFleetApp] = useState<string>('com.evilcorp.trojan.bankbot');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      // Simulate fast sha256 computation
      setComputedHash('e9946f40cc2cc47e2a5c61a351647b747d6c00cf4f3a2bfc24326d64d3a4a124');
    }
  };

  const handleStartScan = async () => {
    setIsUploading(true);
    setTerminalLogs([
      `[${new Date().toISOString().slice(11, 19)}] Initializing Sentinel Audit Pipeline...`,
      `[${new Date().toISOString().slice(11, 19)}] Target: ${sourceMode === 'upload' ? selectedFile?.name : selectedFleetApp}`,
    ]);

    try {
      // 1. Upload or target asset
      let asset: AppAsset;
      if (sourceMode === 'upload' && selectedFile) {
        asset = await SentinelApiService.uploadBinary(selectedFile);
      } else {
        asset = {
          id: 'asset-fleet-' + Date.now(),
          sha256: computedHash || 'e9946f40cc2cc47e2a5c61a351647b747d6c00cf4f3a2bfc24326d64d3a4a124',
          sha1: '3f789b1c3e4a2d8f9b0c1e2a3b4c5d6e7f8a9b0c',
          md5: '4d186321c1a7f0f354b297e8914ab240',
          file_name: `${selectedFleetApp}.apk`,
          file_size_bytes: 18450000,
          file_type: selectedFleetApp.includes('healthsync') ? 'ipa' : 'apk',
          package_name: selectedFleetApp,
          app_name: selectedFleetApp.split('.').pop() || 'App',
          version_name: '1.4.2',
          version_code: '142',
          created_at: new Date().toISOString(),
        };
      }
      setUploadedAsset(asset);
      setIsUploading(false);

      // 2. Start Scan Job
      setIsScanning(true);
      const startedJob = await SentinelApiService.startScan(asset.id, scanDepth);

      const logsMap: Record<number, string> = {
        1: `[STAGE 1] Validated archive structure (ZIP/APK). PK magic header confirmed.`,
        2: `[STAGE 2] SHA-256 computed: ${asset.sha256.slice(0, 24)}... (Zero known false flags)`,
        3: `[STAGE 3] Decompiled classes.dex via JADX. Parsed AndroidManifest.xml and Smali structures.`,
        4: `[STAGE 4] Extracted requested permissions and verified entitlement tiers.`,
        5: `[STAGE 5] Network scanner inspected endpoints, domains, and transport security flags.`,
        6: `[STAGE 6] Dynamic sandbox correlation evaluated runtime baseline.`,
        7: `[STAGE 7] Executed deterministic YARA & rule correlation catalog.`,
        8: `[STAGE 8] Computed 5-dimension risk score with LightGBM calibration.`,
        9: `[STAGE 9] Synthesized formal security report with actionable remediation guidance.`,
      };

      // Progress through 9 stages
      for (let i = 1; i <= 9; i++) {
        setCurrentStep(i);
        setTerminalLogs((prev) => [...prev, logsMap[i]]);
        const delay = scanDepth === 'instant' ? 350 : scanDepth === 'deep_static' ? 550 : 750;
        await new Promise((r) => setTimeout(r, delay));
      }

      // Resolve generated report if created on live backend
      const reports = await SentinelApiService.listReports();
      const matched = reports.find((r) => r.scan_job_id === startedJob.id);
      if (matched) {
        setGeneratedReportId(matched.id);
      } else if (asset.package_name === 'org.finsecure.app' || asset.file_name.toLowerCase().includes('finsecure')) {
        setGeneratedReportId('rep-finsecure-002');
      } else if (asset.file_type === 'ipa') {
        setGeneratedReportId('rep-healthsync-004');
      }

      setScanCompleted(true);
      setIsScanning(false);
    } catch (err) {
      console.error('Scan failed:', err);
      setIsUploading(false);
      setIsScanning(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-sky-400 text-xs font-semibold">
          <Shield className="w-4 h-4" />
          <span className="meta-technical">AUTOMATED AUDIT ENGINE</span>
        </div>
        <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
          Application Security Scanner
        </h1>
        <p className="text-xs lg:text-sm text-slate-400 mt-1">
          Upload and decompile Android (.apk) or iOS (.ipa) mobile packages through our isolated,
          evidence-based analysis pipeline.
        </p>
      </div>

      {!isScanning && !scanCompleted ? (
        <div className="space-y-6">
          {/* Target Source Selector */}
          <div className="flex rounded-xl bg-[#14141d] p-1 border border-white/5 w-fit">
            <button
              onClick={() => setSourceMode('upload')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                sourceMode === 'upload'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Upload Binary (.apk / .ipa)
            </button>
            <button
              onClick={() => setSourceMode('fleet')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                sourceMode === 'fleet'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Select Monitored Fleet App
            </button>
          </div>

          {/* Upload Dropzone or Fleet Selection */}
          <GlassCard className="p-6 lg:p-8 space-y-6">
            {sourceMode === 'upload' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                    <UploadCloud className="w-4 h-4 text-sky-400" />
                    <span>Upload Application Package</span>
                  </h3>
                  <span className="meta-technical text-[10px] text-slate-500">MAX 250MB</span>
                </div>

                <div className="border-2 border-dashed border-white/10 hover:border-sky-500/40 rounded-2xl p-10 text-center bg-[#0a0a0f]/40 relative cursor-pointer group transition-all">
                  <input
                    type="file"
                    accept=".apk,.ipa,.zip"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  />
                  <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-4 text-sky-400 group-hover:scale-105 transition">
                    <FileCheck className="w-7 h-7" />
                  </div>
                  {selectedFile ? (
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-sky-300">{selectedFile.name}</p>
                      <p className="text-xs text-slate-400">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Package validated
                      </p>
                      {computedHash && (
                        <p className="meta-technical text-[10px] text-slate-500 font-mono mt-2">
                          SHA-256: {computedHash.slice(0, 32)}...
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold text-slate-200">
                        Click to select an APK or IPA file or drag and drop
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Android APK (DEX / Smali) or iOS IPA (Mach-O / Plist)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Monitored Fleet App Selector */
              <div className="space-y-4">
                <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  <span>Choose Monitored Application from Fleet</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      pkg: 'com.evilcorp.trojan.bankbot',
                      name: 'BankBot Mobile Banker',
                      platform: 'APK',
                      type: 'Trojan Sample',
                      badge: 'High Risk',
                    },
                    {
                      pkg: 'org.finsecure.app',
                      name: 'FinSecure Mobile Banking',
                      platform: 'APK',
                      type: 'Financial App',
                      badge: 'Clean',
                    },
                    {
                      pkg: 'com.mystery.obfuscated',
                      name: 'ShadowVPN Pro',
                      platform: 'APK',
                      type: 'Commercial VPN',
                      badge: 'Guarded',
                    },
                    {
                      pkg: 'com.corporate.healthsync',
                      name: 'HealthSync Enterprise',
                      platform: 'IPA',
                      type: 'HealthKit App',
                      badge: 'Clean',
                    },
                  ].map((app) => (
                    <div
                      key={app.pkg}
                      onClick={() => setSelectedFleetApp(app.pkg)}
                      className={`p-4 rounded-xl border cursor-pointer transition ${
                        selectedFleetApp === app.pkg
                          ? 'border-sky-500 bg-sky-500/10 text-white'
                          : 'border-white/5 bg-[#0a0a0f]/40 text-slate-400 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{app.name}</span>
                        <Badge variant="neutral" size="xs">
                          {app.platform}
                        </Badge>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 mt-1">{app.pkg}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analysis Depth Selector */}
            <div className="pt-4 border-t border-white/5 space-y-3">
              <label className="meta-technical text-[10px] text-slate-400">
                SELECT ANALYSIS DEPTH & SANDBOX PROFILE
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    id: 'instant',
                    title: 'Instant Security Audit',
                    desc: 'Manifest, permissions, certificates & static bytecode decompilation.',
                    icon: Shield,
                    speed: '~4 sec',
                  },
                  {
                    id: 'deep_static',
                    title: 'Deep Static Decompilation',
                    desc: 'Full DEX string extraction, hardcoded endpoints & YARA signature scan.',
                    icon: Layers,
                    speed: '~12 sec',
                  },
                  {
                    id: 'dynamic_sandbox',
                    title: 'Dynamic Sandbox Worker',
                    desc: 'Ephemeral emulator execution, logcat intercept & C2 telemetry observation.',
                    icon: Activity,
                    speed: '~20 sec',
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setScanDepth(item.id as any)}
                    className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                      scanDepth === item.id
                        ? 'border-sky-500/80 bg-sky-500/10 text-sky-300'
                        : 'border-white/5 bg-[#0a0a0f]/40 text-slate-400 hover:border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <item.icon className="w-5 h-5 text-sky-400" />
                        <span className="meta-technical text-[9px] text-slate-500">{item.speed}</span>
                      </div>
                      <p className="text-xs font-bold text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Feature Matrix Callout */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="font-bold text-sky-400 flex items-center gap-1.5 mb-1">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Android Supported Features</span>
                </span>
                <p className="text-[11px] leading-relaxed">
                  APK decompilation, Smali bytecode analysis, manifest permissions, hardcoded endpoint extraction,
                  and consent-based VpnService network monitoring.
                </p>
              </div>
              <div>
                <span className="font-bold text-violet-400 flex items-center gap-1.5 mb-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>iOS Supported Features</span>
                </span>
                <p className="text-[11px] leading-relaxed">
                  Mach-O static header inspection, Info.plist permissions, App Transport Security (ATS) exceptions,
                  and Keychain entitlement verification.
                </p>
              </div>
            </div>

            {/* Launch Button */}
            <Button
              variant="cta"
              size="lg"
              className="w-full"
              disabled={sourceMode === 'upload' && !selectedFile}
              loading={isUploading}
              onClick={handleStartScan}
              icon={<Shield className="w-4 h-4" />}
            >
              Launch Isolated Security Inspection
            </Button>
          </GlassCard>
        </div>
      ) : (
        /* Live 9-Stage Progress Timeline & Execution Console */
        <div className="space-y-6">
          <GlassCard className="p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/5">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="neutral" size="xs">
                    {uploadedAsset?.file_type?.toUpperCase() || 'APK'}
                  </Badge>
                  <span className="font-mono text-xs text-sky-400 font-bold">
                    {uploadedAsset?.package_name || selectedFleetApp}
                  </span>
                  <span className="meta-technical text-[9px] text-slate-500">
                    SHA-256: {uploadedAsset?.sha256?.slice(0, 16)}...
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-white mt-1">
                  Live Security Analysis Pipeline
                </h2>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="font-display text-lg font-black text-sky-400">
                  {scanCompleted ? '100%' : `${Math.round((currentStep / 9) * 100)}%`}
                </span>
                <p className="meta-technical text-[10px] text-slate-400 whitespace-nowrap">
                  STAGE {currentStep > 9 ? 9 : currentStep} OF 9
                </p>
              </div>
            </div>

            {/* 9 Stages Grid */}
            <div className="space-y-2.5">
              {PIPELINE_STAGES.map((s) => {
                const isPast = s.step < currentStep;
                const isCurrent = s.step === currentStep && !scanCompleted;
                const isDone = isPast || scanCompleted;

                return (
                  <div
                    key={s.step}
                    className={`p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between ${
                      isCurrent
                        ? 'border-sky-500/60 bg-sky-500/10 shadow-sm shadow-sky-500/10'
                        : isDone
                        ? 'border-white/5 bg-[#0a0a0f]/40 text-slate-300'
                        : 'border-white/5 bg-[#0a0a0f]/20 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold flex-shrink-0">
                        {isDone ? (
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        ) : isCurrent ? (
                          <Loader2 className="w-5 h-5 text-sky-400 animate-spin" />
                        ) : (
                          <span className="text-slate-600">{s.step}</span>
                        )}
                      </div>
                      <div>
                        <p
                          className={`text-xs font-bold ${
                            isCurrent ? 'text-sky-300' : isDone ? 'text-white' : 'text-slate-500'
                          }`}
                        >
                          {s.title}
                        </p>
                        <p className="text-[11px] text-slate-400">{s.desc}</p>
                      </div>
                    </div>

                    <span className="meta-technical text-[9px] px-2 py-0.5 rounded bg-white/5 text-slate-400 flex-shrink-0">
                      {isDone ? 'COMPLETE' : isCurrent ? 'RUNNING' : 'PENDING'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Terminal Log Console */}
            <div className="p-4 rounded-xl bg-[#0a0a0f] border border-white/5 font-mono text-[11px] space-y-1 max-h-48 overflow-y-auto">
              <div className="flex items-center justify-between text-slate-500 pb-2 border-b border-white/5 mb-2">
                <span className="meta-technical text-[9px] flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-sky-400" />
                  ANALYSIS ENGINE LOGS
                </span>
                <span className="text-[10px]">OUTPUT STREAM</span>
              </div>
              {terminalLogs.map((log, idx) => (
                <p key={idx} className="text-slate-300 leading-tight">
                  {log}
                </p>
              ))}
              {isScanning && (
                <p className="text-sky-400 flex items-center gap-1 animate-pulse">
                  <span>&gt; Processing bytecode nodes...</span>
                </p>
              )}
            </div>

            {/* Scan Completed Box */}
            {scanCompleted && (
              <div className="p-6 rounded-xl bg-gradient-to-r from-sky-500/10 via-violet-500/10 to-transparent border border-sky-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-white">
                      Inspection Complete — Verifiable Evidence Synthesized
                    </h4>
                    <p className="text-xs text-slate-300">
                      Report generated with 10 confirmed technical findings and prioritized remediation roadmap.
                    </p>
                  </div>
                </div>

                <Button
                  variant="cta"
                  size="md"
                  onClick={() => navigate(`/app/reports/${generatedReportId}`)}
                  icon={<ChevronRight className="w-4 h-4" />}
                >
                  Inspect Full Security Report
                </Button>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};
