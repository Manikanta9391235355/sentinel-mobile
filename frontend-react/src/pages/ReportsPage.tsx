import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Download,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Search,
  Filter,
  ChevronRight,
  ExternalLink,
  Smartphone,
  Shield,
  Layers,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { SecurityReport } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<SecurityReport[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [verdictFilter, setVerdictFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');

  useEffect(() => {
    async function loadReports() {
      const data = await SentinelApiService.listReports();
      setReports(data);
    }
    loadReports();
  }, []);

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      (r.title && r.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (r.package_name && r.package_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (r.app_name && r.app_name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesVerdict =
      verdictFilter === 'all' ||
      (verdictFilter === 'clean' && r.risk_assessment?.verdict === 'CLEAN') ||
      (verdictFilter === 'suspicious' && r.risk_assessment?.verdict === 'SUSPICIOUS') ||
      (verdictFilter === 'inconclusive' && r.risk_assessment?.verdict === 'INCONCLUSIVE');

    const matchesPlatform =
      platformFilter === 'all' ||
      (platformFilter === 'apk' && r.file_type === 'apk') ||
      (platformFilter === 'ipa' && r.file_type === 'ipa');

    return matchesSearch && matchesVerdict && matchesPlatform;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-sky-400 text-xs font-semibold">
            <FileText className="w-4 h-4" />
            <span className="meta-technical">AUDIT REPOSITORY</span>
          </div>
          <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Security Assessment Reports
          </h1>
          <p className="text-xs lg:text-sm text-slate-400 mt-1">
            Evidence-based security evaluations, multi-dimensional risk scores, and remediation roadmaps.
          </p>
        </div>

        <Button
          variant="cta"
          size="sm"
          onClick={() => navigate('/app/upload')}
          icon={<Shield className="w-4 h-4" />}
        >
          Analyze New Application
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <GlassCard className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by package name or app title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0a0a0f] border border-white/5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Verdict Filter */}
          <div className="flex rounded-xl bg-[#0a0a0f] p-1 border border-white/5 text-xs">
            {['all', 'clean', 'suspicious', 'inconclusive'].map((v) => (
              <button
                key={v}
                onClick={() => setVerdictFilter(v)}
                className={`px-3 py-1 rounded-lg font-bold transition uppercase text-[10px] ${
                  verdictFilter === v
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          {/* Platform Filter */}
          <div className="flex rounded-xl bg-[#0a0a0f] p-1 border border-white/5 text-xs">
            {['all', 'apk', 'ipa'].map((p) => (
              <button
                key={p}
                onClick={() => setPlatformFilter(p)}
                className={`px-3 py-1 rounded-lg font-bold transition uppercase text-[10px] ${
                  platformFilter === p
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.length === 0 ? (
          <GlassCard className="p-12 text-center space-y-2">
            <p className="font-semibold text-slate-300 text-sm">No reports match your filters.</p>
            <p className="text-xs text-slate-500">Try adjusting your search terms or filter selection.</p>
          </GlassCard>
        ) : (
          filteredReports.map((report) => (
            <GlassCard
              key={report.id}
              onClick={() => navigate(`/app/reports/${report.id}`)}
              className="p-6 cursor-pointer hover:border-sky-500/40 hover:bg-white/5 transition flex flex-col md:flex-row md:items-center justify-between gap-6 group"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral" size="xs">
                    {report.file_type?.toUpperCase() || 'APK'}
                  </Badge>
                  <h3 className="font-display text-base font-bold text-white group-hover:text-sky-300 transition">
                    {report.app_name || report.title}
                  </h3>
                  <span className="meta-technical text-[9px] text-slate-500">
                    v{report.version_name || '1.0'}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {report.package_name}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 max-w-3xl">
                  {report.executive_summary}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                  <span>
                    Findings:{' '}
                    <strong className="text-white">{report.confirmed_findings_count} confirmed</strong>
                  </span>
                  <span>•</span>
                  <span>Confidence: <strong className="text-slate-300">{report.evidence_confidence || 'High'}</strong></span>
                  <span>•</span>
                  <span className="font-mono text-slate-500">
                    SHA-256: {report.sha256?.slice(0, 16) || 'e9946f40cc2cc47e'}...
                  </span>
                </div>
              </div>

              {/* Right Score + Action */}
              <div className="flex items-center space-x-6 flex-shrink-0 self-end md:self-auto">
                <div className="text-right">
                  <div className="font-display text-xl font-black text-white">
                    {report.risk_assessment?.overall_score?.toFixed(1) ?? '68.0'}
                    <span className="text-[10px] text-slate-500 font-normal"> / 100</span>
                  </div>
                  <Badge
                    variant={
                      report.risk_assessment?.verdict === 'CLEAN'
                        ? 'clean'
                        : report.risk_assessment?.verdict === 'INCONCLUSIVE'
                        ? 'inconclusive'
                        : 'high'
                    }
                    size="xs"
                  >
                    {report.risk_assessment?.risk_level ?? 'High'} Risk
                  </Badge>
                </div>

                <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 group-hover:text-white group-hover:border-sky-500/30 transition">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};
