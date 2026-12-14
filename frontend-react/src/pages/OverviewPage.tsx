import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  FileText,
  Activity,
  UploadCloud,
  ChevronRight,
  ExternalLink,
  Terminal,
  Zap,
  Layers,
  AlertTriangle,
  Radio,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { SecurityReport, Alert, FleetStats, MonitoringSession } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { RiskGauge } from '../components/ui/RiskGauge';

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<SecurityReport[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [sessions, setSessions] = useState<MonitoringSession[]>([]);
  const [stats, setStats] = useState<FleetStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [reps, alts, sess, st] = await Promise.all([
          SentinelApiService.listReports(),
          SentinelApiService.listAlerts(),
          SentinelApiService.listMonitoringSessions(),
          SentinelApiService.getFleetMetrics(),
        ]);
        setReports(reps);
        setAlerts(alts);
        setSessions(sess);
        setStats(st);
      } catch (e) {
        console.error('Failed to load dashboard overview data:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAcknowledge = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await SentinelApiService.acknowledgeAlert(id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, is_read: true, status: 'acknowledged' } : a))
    );
    showNotice('Alert acknowledged and archived into audit log.');
  };

  const handleQuarantine = async (id: string, pkg: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const res = await SentinelApiService.quarantineAlert(id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'quarantined' } : a))
    );
    showNotice(res.message);
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Toast Notice */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#14141d]/90 border border-sky-500/40 text-sky-200 text-xs shadow-2xl backdrop-blur-md flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Top Banner / Philosophy */}
      <GlassCard className="relative overflow-hidden p-6 lg:p-8">
        <div className="absolute right-0 top-0 w-96 h-full bg-gradient-to-l from-sky-500/10 via-violet-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="meta-technical text-[10px] text-rose-400 font-bold tracking-widest uppercase">
              FLEET STATUS: ELEVATED THREAT DETECTED
            </span>
          </div>
          <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
            Autonomous Mobile Application Threat Intelligence
          </h1>
          <p className="font-sans text-xs lg:text-sm text-slate-300 leading-relaxed">
            Sentinel Mobile evaluates Android (.apk) and iOS (.ipa) application packages without speculation.
            Every risk score is backed by observable manifest decompilation, dynamic execution telemetry,
            cryptographic certificate validation, and deterministic detection rules.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Button
              variant="cta"
              size="sm"
              onClick={() => navigate('/app/scanner')}
              icon={<Zap className="w-3.5 h-3.5" />}
            >
              Start New App Scan
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/app/monitoring')}
              icon={<Activity className="w-3.5 h-3.5" />}
            >
              Inspect Live Monitoring
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Audited Packages */}
        <GlassCard glowOnHover className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="meta-technical text-[10px] text-slate-400">PACKAGES AUDITED</span>
            <FileText className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-4">
            <span className="font-display text-3xl font-black text-white">
              {stats?.apps_audited ?? 34}
            </span>
            <span className="text-[11px] text-emerald-400 ml-2 font-medium">+6 this month</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">25 Android APKs • 9 iOS IPAs</p>
        </GlassCard>

        {/* Metric 2: High & Critical Alerts */}
        <GlassCard glowOnHover className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="meta-technical text-[10px] text-slate-400">ACTIVE ALERTS</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-4">
            <span className="font-display text-3xl font-black text-rose-400">
              {alerts.filter((a) => a.severity === 'critical' || a.severity === 'high').length}
            </span>
            <span className="text-[11px] text-rose-400/80 ml-2 font-medium">Require Triage</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Overlay trojan & DCL signatures</p>
        </GlassCard>

        {/* Metric 3: Active Monitoring Sessions */}
        <GlassCard glowOnHover className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="meta-technical text-[10px] text-slate-400">ON-DEVICE SESSIONS</span>
            <Radio className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-4">
            <span className="font-display text-3xl font-black text-amber-400">
              {sessions.filter((s) => s.status === 'active').length}
            </span>
            <span className="text-[11px] text-slate-400 ml-2 font-medium">Authorized</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">VpnService Network Metadata</p>
        </GlassCard>

        {/* Metric 4: Deterministic Rules Engine */}
        <GlassCard glowOnHover className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="meta-technical text-[10px] text-slate-400">ACTIVE RULES</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-4">
            <span className="font-display text-3xl font-black text-emerald-400">
              {stats?.active_rules_count ?? 14}
            </span>
            <span className="text-[11px] text-slate-400 ml-2 font-medium">Deterministic</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">MobSF, YARA & Smali Parsers</p>
        </GlassCard>
      </div>

      {/* Fleet Risk Distribution Breakdown */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-base font-bold text-white">Fleet Risk Distribution</h3>
            <p className="text-xs text-slate-400">Audit classification across monitored devices and uploaded binaries</p>
          </div>
          <span className="meta-technical text-[10px] text-slate-500">SAMPLE SIZE: 34 APPS</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/10 text-center">
            <span className="meta-technical text-[10px] text-emerald-400">CLEAN</span>
            <p className="font-display text-2xl font-bold text-emerald-400 mt-1">22</p>
            <span className="text-[10px] text-slate-400">65% of Fleet</span>
          </div>
          <div className="p-3.5 rounded-xl border border-sky-500/20 bg-sky-950/10 text-center">
            <span className="meta-technical text-[10px] text-sky-400">GUARDED</span>
            <p className="font-display text-2xl font-bold text-sky-400 mt-1">5</p>
            <span className="text-[10px] text-slate-400">15% of Fleet</span>
          </div>
          <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-950/10 text-center">
            <span className="meta-technical text-[10px] text-amber-400">MODERATE</span>
            <p className="font-display text-2xl font-bold text-amber-400 mt-1">4</p>
            <span className="text-[10px] text-slate-400">12% of Fleet</span>
          </div>
          <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-950/10 text-center">
            <span className="meta-technical text-[10px] text-rose-400">HIGH RISK</span>
            <p className="font-display text-2xl font-bold text-rose-400 mt-1">2</p>
            <span className="text-[10px] text-slate-400">6% of Fleet</span>
          </div>
          <div className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-950/10 text-center col-span-2 sm:col-span-1">
            <span className="meta-technical text-[10px] text-purple-400">CRITICAL</span>
            <p className="font-display text-2xl font-bold text-purple-400 mt-1">1</p>
            <span className="text-[10px] text-slate-400">3% of Fleet</span>
          </div>
        </div>
      </GlassCard>

      {/* Main Grid: Upload Dropzone Card + Recent Scans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Upload Action Card */}
        <GlassCard className="p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-sky-400" />
              <span>Instant Package Audit</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Upload an Android (.apk) or iOS (.ipa) package for static inspection,
              decompilation, and automated threat rating.
            </p>

            <div
              onClick={() => navigate('/app/upload')}
              className="mt-6 border-2 border-dashed border-sky-500/30 hover:border-sky-400/60 rounded-xl p-8 text-center cursor-pointer bg-sky-950/10 hover:bg-sky-950/20 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 flex items-center justify-center mx-auto mb-3 text-sky-400 group-hover:scale-105 transition-transform">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-slate-200">
                Click to browse or drop mobile package
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Supports APK & IPA up to 250MB</p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-[11px]">
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
              <span>Isolated Docker Quarantine</span>
            </span>
            <span className="meta-technical text-[9px] text-slate-500">SHA-256 VERIFIED</span>
          </div>
        </GlassCard>

        {/* Recent Reports Table */}
        <GlassCard className="lg:col-span-2 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-white">Recent Security Reports</h3>
              <p className="text-xs text-slate-400">Evaluated mobile packages and risk assessments</p>
            </div>
            <button
              onClick={() => navigate('/app/reports')}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1"
            >
              <span>View All Reports</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 space-y-3">
            {reports.slice(0, 3).map((report) => (
              <div
                key={report.id}
                onClick={() => navigate(`/app/reports/${report.id}`)}
                className="p-4 rounded-xl border border-white/5 bg-[#0a0a0f]/40 hover:bg-white/5 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white group-hover:text-sky-300 transition">
                      {report.app_name || report.title}
                    </span>
                    <Badge variant="neutral" size="xs">
                      {report.file_type?.toUpperCase() || 'APK'}
                    </Badge>
                    <span className="meta-technical text-[9px] text-slate-500 font-mono">
                      v{report.version_name || '1.0'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 max-w-lg truncate">
                    {report.executive_summary}
                  </p>
                </div>

                <div className="flex items-center space-x-4 flex-shrink-0 self-end sm:self-auto">
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-white">
                      {report.risk_assessment?.overall_score?.toFixed(1) ?? '68.0'}{' '}
                      <span className="text-[10px] text-slate-500 font-normal">/ 100</span>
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

                  <div className="p-2 rounded-lg bg-white/5 text-slate-400 group-hover:text-white transition">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Live Threat Alert Triage Feed */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h3 className="font-display text-base font-bold text-white">Threat Incident Triage Feed</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/app/alerts')}
            icon={<ChevronRight className="w-3.5 h-3.5" />}
          >
            Manage All Alerts
          </Button>
        </div>

        <div className="divide-y divide-white/5">
          {alerts.slice(0, 3).map((alt) => (
            <div key={alt.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start space-x-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    alt.severity === 'critical'
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={alt.severity === 'critical' ? 'critical' : 'high'}
                      size="xs"
                    >
                      {alt.severity.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-bold text-white">{alt.title}</span>
                    {alt.status === 'quarantined' && (
                      <span className="meta-technical text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        QUARANTINED
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">
                    Target: <span className="text-sky-300">{alt.affected_application}</span>
                  </p>
                  <p className="text-xs text-slate-300">
                    <span className="text-slate-400 font-semibold">Remediation: </span>
                    {alt.recommended_action}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
                <button
                  onClick={(e) => handleAcknowledge(alt.id, e)}
                  disabled={alt.status === 'acknowledged'}
                  className="px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 text-xs font-semibold text-slate-300 disabled:opacity-40 transition"
                >
                  {alt.status === 'acknowledged' ? 'Acknowledged' : 'Acknowledge'}
                </button>
                <button
                  onClick={(e) => handleQuarantine(alt.id, alt.affected_application, e)}
                  disabled={alt.status === 'quarantined'}
                  className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 disabled:bg-rose-900 text-slate-950 disabled:text-rose-300 text-xs font-bold transition shadow-sm"
                >
                  {alt.status === 'quarantined' ? 'Quarantined' : 'Quarantine'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
