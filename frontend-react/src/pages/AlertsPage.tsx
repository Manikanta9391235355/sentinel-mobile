import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  ShieldX,
  Filter,
  Search,
  Check,
  Download,
  Terminal,
  Shield,
  Layers,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { Alert } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    async function loadAlerts() {
      const data = await SentinelApiService.listAlerts();
      setAlerts(data);
      if (data.length > 0) {
        setSelectedAlert(data[0]);
      }
    }
    loadAlerts();
  }, []);

  const handleAcknowledge = async (id: string) => {
    await SentinelApiService.acknowledgeAlert(id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, is_read: true, status: 'acknowledged' } : a))
    );
    if (selectedAlert?.id === id) {
      setSelectedAlert((prev) => (prev ? { ...prev, is_read: true, status: 'acknowledged' } : null));
    }
    showNotice('Alert acknowledged and logged to compliance audit.');
  };

  const handleQuarantine = async (id: string) => {
    const res = await SentinelApiService.quarantineAlert(id);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'quarantined' } : a))
    );
    if (selectedAlert?.id === id) {
      setSelectedAlert((prev) => (prev ? { ...prev, status: 'quarantined' } : null));
    }
    showNotice(res.message);
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const filteredAlerts = alerts.filter((a) => {
    if (severityFilter === 'all') return true;
    return a.severity === severityFilter;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Toast Notice */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#14141d]/90 border border-sky-500/40 text-sky-200 text-xs shadow-2xl backdrop-blur-md flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-rose-400 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4" />
            <span className="meta-technical">INCIDENT TRIAGE</span>
          </div>
          <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Threat & Vulnerability Alerts
          </h1>
          <p className="text-xs lg:text-sm text-slate-400 mt-1">
            Prioritize, quarantine, and remediate high-severity malicious indicators across monitored endpoints.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Badge variant="high" size="md">
            {alerts.filter((a) => a.severity === 'critical' || a.severity === 'high').length} Elevated Alerts
          </Badge>
        </div>
      </div>

      {/* Severity Filter Bar */}
      <div className="flex rounded-xl bg-[#14141d] p-1 border border-white/5 w-fit text-xs">
        {['all', 'critical', 'high', 'medium', 'info'].map((s) => (
          <button
            key={s}
            onClick={() => setSeverityFilter(s)}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition uppercase text-[10px] ${
              severityFilter === s
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Two Column Layout: Alert Feed + Detailed Inspector Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Feed */}
        <div className="lg:col-span-2 space-y-3">
          {filteredAlerts.map((alt) => {
            const isSelected = selectedAlert?.id === alt.id;
            return (
              <GlassCard
                key={alt.id}
                onClick={() => setSelectedAlert(alt)}
                className={`p-5 cursor-pointer transition ${
                  isSelected
                    ? 'border-sky-500/60 bg-sky-500/10 shadow-sm'
                    : 'hover:border-white/15'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        alt.severity === 'critical'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : alt.severity === 'high'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                      }`}
                    >
                      <AlertTriangle className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            alt.severity === 'critical'
                              ? 'critical'
                              : alt.severity === 'high'
                              ? 'high'
                              : alt.severity === 'medium'
                              ? 'moderate'
                              : 'neutral'
                          }
                          size="xs"
                        >
                          {alt.severity.toUpperCase()}
                        </Badge>
                        <h3 className="font-display text-sm font-bold text-white">{alt.title}</h3>
                      </div>
                      <p className="font-mono text-xs text-sky-300">
                        Target: {alt.affected_application}
                      </p>
                      <p className="text-xs text-slate-300 line-clamp-1">
                        <span className="text-slate-400 font-semibold">Action: </span>
                        {alt.recommended_action}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end space-y-2 flex-shrink-0">
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(alt.created_at).toLocaleTimeString()}
                    </span>
                    {alt.status === 'quarantined' ? (
                      <span className="meta-technical text-[9px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        QUARANTINED
                      </span>
                    ) : alt.status === 'acknowledged' ? (
                      <span className="meta-technical text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        ACKNOWLEDGED
                      </span>
                    ) : (
                      <span className="meta-technical text-[9px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        ACTIVE
                      </span>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>

        {/* Selected Alert Detailed Forensic Panel */}
        {selectedAlert && (
          <GlassCard className="p-6 space-y-5 h-fit lg:sticky lg:top-8">
            <div className="pb-4 border-b border-white/5 space-y-1">
              <span className="meta-technical text-[9px] text-slate-500">INCIDENT DETAILS</span>
              <h3 className="font-display text-base font-bold text-white">{selectedAlert.title}</h3>
              <p className="font-mono text-xs text-sky-400">{selectedAlert.affected_application}</p>
            </div>

            {/* Evidence Block */}
            <div className="space-y-2">
              <span className="meta-technical text-[10px] text-slate-400">VERIFIABLE TECHNICAL EVIDENCE</span>
              <div className="p-3.5 rounded-xl bg-[#0a0a0f] border border-white/5 font-mono text-[11px] text-sky-300 overflow-x-auto">
                <pre>{JSON.stringify(selectedAlert.evidence_details, null, 2)}</pre>
              </div>
            </div>

            {/* Recommended Remediation */}
            <div className="space-y-2">
              <span className="meta-technical text-[10px] text-slate-400">RECOMMENDED REMEDIATION</span>
              <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs text-slate-200 flex items-start space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">{selectedAlert.recommended_action}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-white/5 space-y-2">
              <Button
                variant="danger"
                size="md"
                className="w-full"
                disabled={selectedAlert.status === 'quarantined'}
                onClick={() => handleQuarantine(selectedAlert.id)}
                icon={<ShieldX className="w-4 h-4" />}
              >
                {selectedAlert.status === 'quarantined' ? 'Quarantined' : 'Quarantine Target Application'}
              </Button>

              <button
                onClick={() => handleAcknowledge(selectedAlert.id)}
                disabled={selectedAlert.status === 'acknowledged'}
                className="w-full py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-semibold text-slate-300 disabled:opacity-40 transition"
              >
                {selectedAlert.status === 'acknowledged' ? 'Acknowledged' : 'Acknowledge Incident'}
              </button>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
};
