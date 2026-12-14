import React, { useEffect, useState } from 'react';
import {
  Activity,
  Play,
  Square,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Radio,
  Wifi,
  Lock,
  Pause,
  Terminal,
  ArrowRight,
  CheckCircle2,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { MonitoringSession, BehaviorEvent } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const MonitoringPage: React.FC = () => {
  const [sessions, setSessions] = useState<MonitoringSession[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<number>(48);
  const [targetPackage, setTargetPackage] = useState<string>('com.evilcorp.trojan.bankbot');
  const [platform, setPlatform] = useState<'android' | 'ios'>('android');
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [telemetryEvents, setTelemetryEvents] = useState<BehaviorEvent[]>([]);
  const [activeTab, setActiveTab] = useState<'live_stream' | 'sessions'>('live_stream');

  useEffect(() => {
    async function loadData() {
      const [sess, events] = await Promise.all([
        SentinelApiService.listMonitoringSessions(),
        SentinelApiService.getLiveTelemetryStream(),
      ]);
      setSessions(sess);
      setTelemetryEvents(events);
    }
    loadData();
  }, []);

  const handleStartSession = async () => {
    if (!targetPackage) return;
    setIsStarting(true);
    try {
      const newSess = await SentinelApiService.startMonitoringSession({
        package_name: targetPackage,
        duration_hours: selectedDuration,
        platform,
      });
      setSessions((prev) => [newSess, ...prev]);

      // Add a simulated fresh event
      const newEvt: BehaviorEvent = {
        id: 'evt-' + Date.now(),
        package_name: targetPackage,
        event_type: 'socket_connect',
        severity: 'info',
        protocol: 'TCP',
        destination: '10.0.2.2',
        port: 443,
        byte_count: 512,
        details: { status: 'VpnService session initiated by analyst' },
        timestamp: new Date().toISOString(),
      };
      setTelemetryEvents((prev) => [newEvt, ...prev]);
    } finally {
      setIsStarting(false);
    }
  };

  const handleStopSession = async (id: string) => {
    const updated = await SentinelApiService.stopMonitoringSession(id);
    setSessions((prev) => prev.map((s) => (s.id === id ? updated : s)));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-sky-400 text-xs font-semibold">
          <Activity className="w-4 h-4" />
          <span className="meta-technical">ON-DEVICE TELEMETRY DAEMON</span>
        </div>
        <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
          Consent-Based Device Monitoring
        </h1>
        <p className="text-xs lg:text-sm text-slate-400 mt-1">
          Continuous 24h, 48h, and 72h behavioral telemetry via native Android VpnService and iOS NetworkExtension.
        </p>
      </div>

      {/* Privacy & Entitlement Boundary Guarantee */}
      <GlassCard className="p-4 lg:p-5 border-sky-500/20 bg-sky-950/10 flex items-start space-x-3.5 text-xs">
        <Lock className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-sky-300">Privacy & Entitlement Boundary Guarantee</p>
          <p className="text-slate-300 leading-relaxed text-[11px] lg:text-xs">
            Sentinel Mobile strictly respects OS sandboxes. On-device monitoring inspects connection metadata
            (destination IP, port, DNS queries, egress volume) exclusively with explicit device owner consent.
            We NEVER silently intercept, inspect other apps' private files, or perform transparent HTTPS MITM decryption.
          </p>
        </div>
      </GlassCard>

      {/* Two Column Workspace: Control Panel & Live Telemetry Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Session Control Panel */}
        <GlassCard className="p-6 space-y-5">
          <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-sky-400" />
            <span>Launch Monitoring Session</span>
          </h3>

          {/* Platform Switcher */}
          <div className="space-y-2">
            <label className="meta-technical text-[10px] text-slate-400">TARGET PLATFORM</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setPlatform('android')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                  platform === 'android'
                    ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                    : 'border-white/5 bg-[#0a0a0f] text-slate-400 hover:text-white'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Android VpnService</span>
              </button>
              <button
                onClick={() => setPlatform('ios')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                  platform === 'ios'
                    ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                    : 'border-white/5 bg-[#0a0a0f] text-slate-400 hover:text-white'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>iOS NetExtension</span>
              </button>
            </div>
          </div>

          {/* Duration Selector */}
          <div className="space-y-2">
            <label className="meta-technical text-[10px] text-slate-400">SESSION DURATION</label>
            <div className="grid grid-cols-3 gap-2">
              {[24, 48, 72].map((hrs) => (
                <button
                  key={hrs}
                  onClick={() => setSelectedDuration(hrs)}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    selectedDuration === hrs
                      ? 'border-sky-500 bg-sky-500/15 text-sky-300 font-bold'
                      : 'border-white/5 bg-[#0a0a0f] text-slate-400 hover:border-white/10'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 mx-auto mb-1 text-sky-400" />
                  <span className="text-xs">{hrs} Hours</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Package Input */}
          <div className="space-y-2">
            <label className="meta-technical text-[10px] text-slate-400">TARGET PACKAGE IDENTIFIER</label>
            <input
              type="text"
              value={targetPackage}
              onChange={(e) => setTargetPackage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/5 text-xs font-mono text-sky-300 focus:outline-none focus:border-sky-500"
            />
            {/* Quick Suggestions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['com.evilcorp.trojan.bankbot', 'org.finsecure.app', 'com.mystery.obfuscated'].map((pkg) => (
                <button
                  key={pkg}
                  onClick={() => setTargetPackage(pkg)}
                  className="meta-technical text-[9px] px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-sky-300 font-mono transition"
                >
                  {pkg.split('.').pop()}
                </button>
              ))}
            </div>
          </div>

          {/* Consent Status Badge */}
          <div className="p-3 rounded-xl bg-[#0a0a0f] border border-white/5 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Consent Verified: Token #CNST-8812</span>
            </div>
            <p className="text-[10px] text-slate-500">Authorized by Device Admin: Dr. Alex Rivera.</p>
          </div>

          <Button
            variant="cta"
            size="md"
            className="w-full"
            loading={isStarting}
            onClick={handleStartSession}
            icon={<Play className="w-4 h-4" />}
          >
            Start Monitoring Session
          </Button>
        </GlassCard>

        {/* Live Telemetry Stream Console */}
        <GlassCard className="lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="font-display text-base font-bold text-white">
                  Live Network Telemetry Stream
                </h3>
              </div>
              <span className="meta-technical text-[10px] text-slate-500">PACKET HEADER EGRESS</span>
            </div>

            {/* Stream Event Feed */}
            <div className="mt-4 space-y-2.5 max-h-[380px] overflow-y-auto font-mono text-[11px]">
              {telemetryEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-xl bg-[#0a0a0f]/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          evt.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : evt.severity === 'high'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                        }`}
                      >
                        {evt.protocol} • {evt.event_type.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className="text-slate-300 font-bold">{evt.destination || 'Internal IPC'}</span>
                      {evt.port && <span className="text-slate-500">:{evt.port}</span>}
                    </div>
                    <p className="text-[10px] text-slate-400 font-sans">
                      Target: <span className="text-sky-300">{evt.package_name}</span> •{' '}
                      {JSON.stringify(evt.details)}
                    </p>
                  </div>

                  <div className="text-right text-[10px] text-slate-500 flex-shrink-0">
                    <div>{evt.byte_count ? `${evt.byte_count} B` : ''}</div>
                    <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
            <span>Daemon: VpnService Local Loopback Tun0</span>
            <span className="meta-technical text-[9px] text-emerald-400">ACTIVE INGESTION</span>
          </div>
        </GlassCard>
      </div>

      {/* Active & Past Monitoring Sessions Table */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-white">Monitoring Sessions Repository</h3>
          <span className="meta-technical text-[10px] text-slate-500">FLEET SESSIONS</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/5 text-slate-500 meta-technical text-[9px]">
                <th className="pb-3">APPLICATION</th>
                <th className="pb-3">DURATION</th>
                <th className="pb-3">STATUS</th>
                <th className="pb-3">EVENTS CAPTURED</th>
                <th className="pb-3">EARLY THREAT</th>
                <th className="pb-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sessions.map((sess) => (
                <tr key={sess.id} className="hover:bg-white/5 transition">
                  <td className="py-3.5 pr-4">
                    <p className="font-bold text-white">{sess.app_name || sess.target_package_name}</p>
                    <p className="font-mono text-[11px] text-slate-500">{sess.target_package_name}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-300">
                    {sess.session_duration_hours} Hours
                  </td>
                  <td className="py-3.5 pr-4">
                    <Badge variant={sess.status === 'active' ? 'clean' : 'neutral'} size="xs">
                      {sess.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-slate-300">
                    {sess.total_events_captured} Events
                  </td>
                  <td className="py-3.5 pr-4">
                    {sess.early_threat_detected ? (
                      <span className="meta-technical text-[9px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        THREAT DETECTED
                      </span>
                    ) : (
                      <span className="meta-technical text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        NOMINAL
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    {sess.status === 'active' ? (
                      <button
                        onClick={() => handleStopSession(sess.id)}
                        className="px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition"
                      >
                        Stop Session
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-mono">Archived</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};
