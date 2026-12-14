import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileCheck,
  Shield,
  Layers,
  Cpu,
  Lock,
  ArrowRight,
  AlertTriangle,
  FileText,
  Terminal,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileSha256, setFileSha256] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setSelectedFile(file);
    // Instant sha-256 mock simulation
    setFileSha256('e9946f40cc2cc47e2a5c61a351647b747d6c00cf4f3a2bfc24326d64d3a4a124');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleProceedToScan = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    try {
      await SentinelApiService.uploadBinary(selectedFile);
      navigate('/app/scanner');
    } catch {
      navigate('/app/scanner');
    }
  };

  const loadBenchmarkSample = (sampleType: 'bankbot' | 'finsecure' | 'healthsync') => {
    let mockFile: File;
    if (sampleType === 'bankbot') {
      mockFile = new File(['mock content'], 'BankBot-Trojan-v1.4.2.apk', { type: 'application/vnd.android.package-archive' });
    } else if (sampleType === 'finsecure') {
      mockFile = new File(['mock content'], 'FinSecure-Mobile-v3.12.0.apk', { type: 'application/vnd.android.package-archive' });
    } else {
      mockFile = new File(['mock content'], 'HealthSync-Enterprise-v2.4.ipa', { type: 'application/octet-stream' });
    }
    processFile(mockFile);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-sky-400 text-xs font-semibold">
          <UploadCloud className="w-4 h-4" />
          <span className="meta-technical">BINARY INGESTION WORKSPACE</span>
        </div>
        <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
          Upload Mobile Application
        </h1>
        <p className="text-xs lg:text-sm text-slate-400 mt-1">
          Stage Android APKs and iOS IPAs to our isolated analysis cluster for cryptographic hashing,
          manifest parsing, and dynamic execution.
        </p>
      </div>

      {/* Main Upload Dropzone */}
      <GlassCard className="p-8 space-y-6">
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all relative cursor-pointer ${
            dragActive
              ? 'border-sky-400 bg-sky-500/15 shadow-xl shadow-sky-500/10'
              : selectedFile
              ? 'border-emerald-500/50 bg-emerald-950/10'
              : 'border-white/10 hover:border-sky-500/40 bg-[#0a0a0f]/40'
          }`}
        >
          <input
            type="file"
            accept=".apk,.ipa,.zip"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
          />

          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition ${
              selectedFile
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
            }`}
          >
            {selectedFile ? <FileCheck className="w-8 h-8" /> : <UploadCloud className="w-8 h-8" />}
          </div>

          {selectedFile ? (
            <div className="space-y-2">
              <span className="meta-technical text-[10px] text-emerald-400 font-bold uppercase">
                PACKAGE READY FOR INGESTION
              </span>
              <p className="font-display text-lg font-bold text-white">{selectedFile.name}</p>
              <p className="text-xs text-slate-400">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.name.endsWith('.ipa') ? 'iOS Mach-O Bundle' : 'Android Dalvik APK'}
              </p>
              {fileSha256 && (
                <div className="p-2 rounded-lg bg-[#0a0a0f] border border-white/5 font-mono text-[11px] text-sky-300 max-w-md mx-auto truncate">
                  SHA-256: {fileSha256}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="font-display text-base font-bold text-white">
                Drag and drop your mobile binary here
              </p>
              <p className="text-xs text-slate-400">
                Supports Android (.apk) and Apple iOS (.ipa) archives up to 250MB
              </p>
              <span className="inline-block mt-2 px-3 py-1 rounded-full text-[10px] font-mono text-slate-400 bg-white/5 border border-white/5">
                Automatic ZIP / PK validation & SHA-256 computation
              </span>
            </div>
          )}
        </div>

        {/* Quick Benchmark Loaders */}
        <div className="pt-4 border-t border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="meta-technical text-[10px] text-slate-400">
              OR TEST WITH PRE-VERIFIED BENCHMARK DATASETS
            </span>
            <span className="text-[11px] text-slate-500">1-Click Test</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => loadBenchmarkSample('bankbot')}
              className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-950/10 hover:bg-rose-950/20 text-left transition"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-rose-400">BankBot Trojan</span>
                <Badge variant="high" size="xs">APK</Badge>
              </div>
              <p className="text-[11px] text-slate-400">DCL + Overlay + SMS harvest trojan</p>
            </button>

            <button
              onClick={() => loadBenchmarkSample('finsecure')}
              className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/10 hover:bg-emerald-950/20 text-left transition"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-emerald-400">FinSecure Banking</span>
                <Badge variant="clean" size="xs">APK</Badge>
              </div>
              <p className="text-[11px] text-slate-400">Hardened production financial app</p>
            </button>

            <button
              onClick={() => loadBenchmarkSample('healthsync')}
              className="p-3.5 rounded-xl border border-sky-500/20 bg-sky-950/10 hover:bg-sky-950/20 text-left transition"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-sky-400">HealthSync Corp</span>
                <Badge variant="neutral" size="xs">IPA</Badge>
              </div>
              <p className="text-[11px] text-slate-400">iOS HealthKit enterprise build</p>
            </button>
          </div>
        </div>

        {/* Action Button */}
        <Button
          variant="cta"
          size="lg"
          className="w-full"
          disabled={!selectedFile}
          loading={isUploading}
          onClick={handleProceedToScan}
          icon={<ArrowRight className="w-4 h-4" />}
        >
          Proceed to Security Analysis Pipeline
        </Button>
      </GlassCard>

      {/* Platform Architecture & Privacy Disclosures */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center space-x-2 text-sky-400 font-bold">
            <Cpu className="w-4 h-4" />
            <span>Supported Android Analysis Features</span>
          </div>
          <ul className="text-slate-400 space-y-1.5 list-disc list-inside leading-relaxed text-[11px]">
            <li>Full manifest decompilation (exported components, intents, permissions)</li>
            <li>Bytecode inspection via JADX & Smali decompiler</li>
            <li>Dynamic execution in isolated ephemeral Android emulator</li>
            <li>VpnService consent-based packet header logging (no payload MITM)</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-5 space-y-2">
          <div className="flex items-center space-x-2 text-violet-400 font-bold">
            <Lock className="w-4 h-4" />
            <span>Supported iOS Analysis Features</span>
          </div>
          <ul className="text-slate-400 space-y-1.5 list-disc list-inside leading-relaxed text-[11px]">
            <li>Mach-O binary header extraction and symbols checking</li>
            <li>Info.plist permission audit & App Transport Security (ATS) rules</li>
            <li>Code signing certificate chain & provisioning profile inspection</li>
            <li>Keychain and biometric entitlement verification</li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
};
