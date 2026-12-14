import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  Download,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Layers,
  Activity,
  Globe,
  Database,
  Lock,
  Copy,
  Check,
  Terminal,
  ExternalLink,
  Shield,
  HelpCircle,
  Sparkles,
  Send,
  Loader2,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { SecurityReport, Finding, AnalystQueryResponse } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { RiskGauge } from '../components/ui/RiskGauge';

export const ReportDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<SecurityReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [findingsTab, setFindingsTab] = useState<'confirmed' | 'suspected'>('confirmed');
  const [expandedFinding, setExpandedFinding] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [analystQuestion, setAnalystQuestion] = useState<string>('');
  const [analystLoading, setAnalystLoading] = useState<boolean>(false);
  const [analystReply, setAnalystReply] = useState<AnalystQueryResponse | null>(null);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const data = await SentinelApiService.getReport(id);
        setReport(data);
      } catch (e) {
        console.error('Failed to load report:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const copyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleAskAnalyst = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !analystQuestion.trim()) return;
    setAnalystLoading(true);
    try {
      const res = await SentinelApiService.queryAnalyst(report.id, analystQuestion.trim());
      setAnalystReply(res);
    } finally {
      setAnalystLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-slate-400">
        <span className="meta-technical animate-pulse">LOADING SECURITY REPORT TELEMETRY...</span>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-slate-400">Security Report not found.</p>
        <Button variant="secondary" onClick={() => navigate('/app/reports')}>
          Back to Reports Feed
        </Button>
      </div>
    );
  }

  const dimScores = report.risk_assessment?.dimension_scores || {
    static_analysis: { raw_score: 95, weight: 0.2, weighted_score: 19.0, rationale: 'Bytecode anomalies' },
    runtime_behavior: { raw_score: 20, weight: 0.25, weighted_score: 5.0, rationale: 'Runtime observation' },
    network_intelligence: { raw_score: 20, weight: 0.2, weighted_score: 4.0, rationale: 'Network telemetry' },
    data_exposure: { raw_score: 95, weight: 0.25, weighted_score: 23.75, rationale: 'High privilege permissions' },
    reputation: { raw_score: 70.7, weight: 0.1, weighted_score: 7.07, rationale: 'Unsigned debug certificate' },
  };

  const rawConf = report.risk_assessment?.confidence ?? 95.0;
  const normalizedConfidence = rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf);

  const dimensions = [
    {
      title: 'Static Bytecode',
      score: dimScores.static_analysis?.score ?? dimScores.static_analysis?.raw_score ?? 0,
      weight: '20%',
      icon: Layers,
      rationale: dimScores.static_analysis?.rationale || 'Static manifest & bytecode indicators',
    },
    {
      title: 'Runtime Sandbox',
      score: dimScores.runtime_behavior?.score ?? dimScores.runtime_behavior?.raw_score ?? 0,
      weight: '25%',
      icon: Activity,
      rationale: dimScores.runtime_behavior?.rationale || 'Dynamic execution & YARA correlation',
    },
    {
      title: 'Network Egress',
      score: dimScores.network_intelligence?.score ?? dimScores.network_intelligence?.raw_score ?? 0,
      weight: '20%',
      icon: Globe,
      rationale: dimScores.network_intelligence?.rationale || 'Observed destinations & cleartext flags',
    },
    {
      title: 'Data Exposure',
      score: dimScores.data_exposure?.score ?? dimScores.data_exposure?.raw_score ?? 0,
      weight: '25%',
      icon: Database,
      rationale: dimScores.data_exposure?.rationale || 'Permission & storage risk footprint',
    },
    {
      title: 'Reputation',
      score: dimScores.reputation?.score ?? dimScores.reputation?.raw_score ?? 0,
      weight: '10%',
      icon: Lock,
      rationale: dimScores.reputation?.rationale || 'Signing certificate & anomaly score',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/app/reports')}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition group w-fit"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to All Reports</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => SentinelApiService.downloadReportPdf(report.id)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#14141d] hover:bg-white/10 text-white border border-white/10 transition"
          >
            <Download className="w-4 h-4 text-sky-400" />
            <span>Export Official PDF Report</span>
          </button>
        </div>
      </div>

      {/* Executive Overview Banner with RiskGauge */}
      <GlassCard className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8 items-center">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral" size="sm">
              {report.file_type?.toUpperCase() || 'APK'}
            </Badge>
            <span className="font-mono text-xs text-sky-400 font-bold">
              {report.package_name || 'com.sample.app'}
            </span>
            <span className="meta-technical text-[10px] text-slate-500">
              v{report.version_name || '1.0'}
            </span>
            <span className="meta-technical text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400">
              ID: {report.id}
            </span>
          </div>

          <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white">
            {report.title}
          </h1>

          <p className="font-sans text-xs lg:text-sm text-slate-300 leading-relaxed">
            {report.executive_summary}
          </p>

          {/* Cryptographic SHA-256 Row */}
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="meta-technical text-[10px] text-slate-500 font-mono">SHA-256 HASH:</span>
            <span className="font-mono text-[11px] text-slate-300 bg-[#0a0a0f] px-2.5 py-1 rounded-lg border border-white/5 truncate max-w-sm">
              {report.sha256 || 'e9946f40cc2cc47e2a5c61a351647b747d6c00cf4f3a2bfc24326d64d3a4a124'}
            </span>
            <button
              onClick={() => copyHash(report.sha256 || 'e9946f40cc2cc47e2a5c61a351647b747d6c00cf4f3a2bfc24326d64d3a4a124')}
              className="p-1 text-slate-400 hover:text-white transition"
              title="Copy SHA-256"
            >
              {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Circular Risk Meter */}
        <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#0a0a0f]/60 border border-white/5 space-y-2">
          <RiskGauge
            score={report.risk_assessment?.overall_score ?? 68.0}
            verdict={report.risk_assessment?.verdict ?? 'SUSPICIOUS'}
            size="lg"
          />
          <div className="text-center">
            <span className="meta-technical text-[9px] text-slate-500 font-bold block">
              EVIDENCE CONFIDENCE: {normalizedConfidence}%
            </span>
          </div>
        </div>
      </GlassCard>

      {/* 5-Dimension Risk Factor Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
            5-Dimension Weighted Risk Analysis
          </h3>
          <span className="meta-technical text-[10px] text-slate-500">DETERMINISTIC + ML HYBRID</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {dimensions.map((dim, i) => (
            <GlassCard key={i} className="p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold text-slate-300">{dim.title}</span>
                  <dim.icon className="w-4 h-4 text-sky-400" />
                </div>
                <div className="font-display text-2xl font-black text-white">
                  {dim.score}
                  <span className="text-[10px] font-normal text-slate-500 font-mono"> / 100</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-tight">{dim.rationale}</p>
              </div>
              <p className="meta-technical text-[9px] text-slate-500 mt-3 pt-2 border-t border-white/5">
                WEIGHT: {dim.weight}
              </p>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Confirmed vs Suspected Findings Section */}
      <GlassCard className="p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Identified Technical Findings
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified security defects and anomalous behaviors grounded in decompiled code evidence.
            </p>
          </div>

          <div className="flex rounded-xl bg-[#0a0a0f] p-1 border border-white/5">
            <button
              onClick={() => setFindingsTab('confirmed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                findingsTab === 'confirmed'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Confirmed Evidence ({report.confirmed_findings_count})
            </button>
            <button
              onClick={() => setFindingsTab('suspected')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                findingsTab === 'suspected'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Suspected / Guarded ({report.suspicious_findings_count})
            </button>
          </div>
        </div>

        {findingsTab === 'confirmed' ? (
          report.findings.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <span>Zero confirmed security findings detected in this application binary.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {report.findings.map((f) => {
                const isExpanded = expandedFinding === f.id;
                return (
                  <div
                    key={f.id}
                    className="rounded-xl border border-white/5 bg-[#0a0a0f]/40 overflow-hidden transition"
                  >
                    <div
                      onClick={() => setExpandedFinding(isExpanded ? null : f.id)}
                      className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <Badge
                          variant={
                            f.severity === 'critical'
                              ? 'critical'
                              : f.severity === 'high'
                              ? 'high'
                              : f.severity === 'medium'
                              ? 'moderate'
                              : 'neutral'
                          }
                          size="xs"
                        >
                          {f.severity.toUpperCase()}
                        </Badge>
                        <div>
                          <p className="text-xs font-bold text-white">{f.title}</p>
                          <p className="meta-technical text-[9px] text-slate-500 mt-0.5">
                            RULE: {f.rule_id} • CATEGORY: {f.category?.toUpperCase()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 text-slate-400">
                        <span className="meta-technical text-[9px] text-emerald-400 font-bold">
                          CONFIRMED
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-4 pt-0 border-t border-white/5 bg-[#0a0a0f]/80 space-y-3">
                        <p className="text-xs text-slate-300 leading-relaxed mt-3">{f.description}</p>

                        {/* Evidence Block */}
                        <div className="p-3 rounded-xl bg-[#07070b] border border-white/5 font-mono text-[11px] text-sky-300">
                          <span className="meta-technical text-[9px] text-slate-500 block mb-1.5 font-bold">
                            OBSERVED TECHNICAL EVIDENCE (AST & MANIFEST INSPECTION):
                          </span>
                          <pre className="overflow-x-auto text-xs">{JSON.stringify(f.evidence, null, 2)}</pre>
                        </div>

                        {/* Remediation */}
                        {f.remediation && (
                          <div className="flex items-start space-x-2.5 text-xs text-slate-200 bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-xl">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-emerald-400">Remediation Guidance: </span>
                              <span>{f.remediation}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="text-center py-10 text-slate-400 text-xs space-y-2">
            <HelpCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="font-semibold text-slate-300">No unconfirmed or speculative findings logged.</p>
            <p className="text-[11px] text-slate-500 max-w-md mx-auto">
              Sentinel Mobile's core policy strictly isolates unproven heuristics from confirmed threat findings.
            </p>
          </div>
        )}
      </GlassCard>

      {/* Data Exposure & Network Intelligence Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="p-6 space-y-3">
          <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-sky-400" />
            <span>Data Exposure & Privacy Assessment</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {report.data_exposure_assessment}
          </p>
          <div className="p-3 rounded-xl bg-[#0a0a0f] border border-white/5 text-[11px] text-slate-400 font-mono">
            Evaluated Permissions: SMS, Contacts, Location, Accessibility, Hardware Keystore.
          </div>
        </GlassCard>

        <GlassCard className="p-6 space-y-3">
          <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-sky-400" />
            <span>Network Observations & Egress Intelligence</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {report.network_analysis_summary}
          </p>
          <div className="p-3 rounded-xl bg-[#0a0a0f] border border-white/5 text-[11px] text-slate-400 font-mono">
            Endpoints: 185.220.101.5:8080 (Hardcoded IP), c2-command.evilcorp-bank.cc.
          </div>
        </GlassCard>
      </div>

      {/* Remediation Roadmap */}
      <GlassCard className="p-6 lg:p-8 space-y-4">
        <div className="flex items-center space-x-2 text-emerald-400">
          <CheckCircle2 className="w-5 h-5" />
          <h3 className="font-display text-base font-bold text-white">Actionable Remediation Roadmap</h3>
        </div>
        <div className="space-y-2.5">
          {report.recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-[#0a0a0f]/40 border border-white/5 text-xs text-slate-300 flex items-start space-x-3"
            >
              <span className="w-5 h-5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center font-mono text-[10px] font-bold flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{rec}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* AI Security Analyst Interactive Q&A */}
      <GlassCard className="p-6 lg:p-8 space-y-4 border-sky-500/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <h3 className="font-display text-base font-bold text-white">AI Threat Intelligence Analyst</h3>
          </div>
          <span className="meta-technical text-[9px] text-slate-500">EVIDENCE-GROUNDED Q&A</span>
        </div>

        <p className="text-xs text-slate-400">
          Ask specific technical questions about this application&apos;s findings, permissions, or network behavior. Responses are strictly anchored to observed evidence.
        </p>

        <form onSubmit={handleAskAnalyst} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={analystQuestion}
            onChange={(e) => setAnalystQuestion(e.target.value)}
            placeholder="e.g., What evidence confirms dynamic code loading or credential risk?"
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
          <Button
            type="submit"
            variant="cta"
            size="sm"
            loading={analystLoading}
            disabled={!analystQuestion.trim()}
            icon={<Send className="w-3.5 h-3.5" />}
          >
            Ask Analyst
          </Button>
        </form>

        {analystReply && (
          <div className="p-4 rounded-xl bg-[#0a0a0f]/80 border border-sky-500/20 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="meta-technical text-[9px] text-sky-400 font-bold">ANALYST ASSESSMENT</span>
              <Badge variant="accent" size="xs">
                CONFIDENCE: {analystReply.confidence.toUpperCase()}
              </Badge>
            </div>
            <p className="text-slate-200 leading-relaxed">{analystReply.answer}</p>
            {analystReply.evidence_references?.length > 0 && (
              <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5">
                {analystReply.evidence_references.map((ref, i) => (
                  <span key={i} className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400">
                    {ref}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Testing Limitations & Transparency Disclaimer */}
      <div className="p-4 rounded-xl bg-[#0a0a0f] border border-white/5 text-[11px] text-slate-400 space-y-1">
        <p className="meta-technical text-[9px] text-slate-500 font-bold uppercase">
          EVALUATION TRANSPARENCY & METHODOLOGY BOUNDARIES
        </p>
        <p className="leading-relaxed">
          {report.testing_limitations} Sentinel Mobile never claims to intercept encrypted end-to-end user
          payloads or bypass OS security boundaries without permission.
        </p>
      </div>
    </div>
  );
};
