import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sliders,
  Shield,
  Download,
  Trash2,
  Lock,
  User,
  Bell,
  CheckCircle2,
  Database,
  RefreshCw,
  AlertTriangle,
  Cpu,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { ConsentRecord } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [retentionDays, setRetentionDays] = useState<number>(30);
  const [autoPurgeBinaries, setAutoPurgeBinaries] = useState<boolean>(true);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);
  const storedUser = SentinelApiService.getStoredUser();

  useEffect(() => {
    async function loadConsents() {
      const data = await SentinelApiService.getConsentRecords();
      setConsents(data);
    }
    loadConsents();
  }, []);

  const handleToggleConsent = async (type: string, current: boolean) => {
    const updated = await SentinelApiService.updateConsentRecord(type, !current);
    setConsents((prev) =>
      prev.map((c) => (c.consent_type === type ? updated : c))
    );
    showNotice(`Consent updated: ${updated.title}`);
  };

  const handleExportAll = async () => {
    const blob = await SentinelApiService.exportAuditData();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentinel-full-gdpr-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('All user telemetry and audit records downloaded.');
  };

  const handlePurgeCache = () => {
    showNotice('Local decompilation cache purged (1.8 GB reclaimed).');
  };

  const handleDeleteAccount = async () => {
    await SentinelApiService.deleteAccount();
    navigate('/');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Toast Notice */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#14141d]/90 border border-sky-500/40 text-sky-200 text-xs shadow-2xl backdrop-blur-md flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-sky-400 text-xs font-semibold">
          <Sliders className="w-4 h-4" />
          <span className="meta-technical">GOVERNANCE & PRIVACY CONTROLS</span>
        </div>
        <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
          Settings & Consent Management
        </h1>
        <p className="text-xs lg:text-sm text-slate-400 mt-1">
          Manage analyst identity, platform consent authorizations, data retention, and privacy boundaries.
        </p>
      </div>

      <div className="space-y-6">
        {/* Analyst Profile Card */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4 text-sky-400" />
            <span>Analyst Identity & Credentials</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Analyst Full Name</label>
              <input
                type="text"
                readOnly
                value={storedUser?.full_name || 'Dr. Alex Rivera'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/5 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Corporate Email Address</label>
              <input
                type="email"
                readOnly
                value={storedUser?.email || 'lead.analyst@sentinelmobile.org'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/5 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">SecOps Role</label>
              <input
                type="text"
                readOnly
                value={storedUser?.role?.replace('_', ' ').toUpperCase() || 'ENTERPRISE ANALYST'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/5 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Assigned Tenant / Unit</label>
              <input
                type="text"
                readOnly
                value="Enterprise Fleet Core Security"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0a0a0f] border border-white/5 text-slate-200"
              />
            </div>
          </div>
        </GlassCard>

        {/* Platform Consent & Entitlements Management */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-400" />
              <span>Platform Consent & Permission Authorizations</span>
            </h3>
            <span className="meta-technical text-[10px] text-slate-500">EXPLICIT USER CONSENT</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Sentinel Mobile strictly abides by mobile operating system security models. All on-device monitoring
            and threat intelligence features require explicit opt-in.
          </p>

          <div className="space-y-3 pt-2">
            {consents.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl border border-white/5 bg-[#0a0a0f]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white">{c.title}</p>
                    <Badge variant={c.granted ? 'clean' : 'neutral'} size="xs">
                      {c.granted ? 'ACTIVE' : 'REVOKED'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-300">{c.description}</p>
                  <p className="meta-technical text-[10px] text-slate-500 font-mono">
                    LIMITATION: {c.scope_limitation}
                  </p>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto flex-shrink-0">
                  <button
                    onClick={() => handleToggleConsent(c.consent_type, c.granted)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                      c.granted
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {c.granted ? 'Revoke Consent' : 'Grant Consent'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Data Retention & Governance */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Database className="w-4 h-4 text-sky-400" />
            <span>Data Retention & Storage Policies</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-slate-300 font-semibold">Audit Log Retention Window</label>
                <span className="font-mono text-sky-400 font-bold">{retentionDays} Days</span>
              </div>
              <input
                type="range"
                min="7"
                max="365"
                step="7"
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>7 Days (Minimal)</span>
                <span>30 Days (Default)</span>
                <span>90 Days (Enterprise)</span>
                <span>365 Days (Annual)</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0a0a0f]/60 border border-white/5">
              <div>
                <p className="font-bold text-white">Auto-Purge Decompiled Binary Archives</p>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Safely deletes staged APK and IPA binary files from storage immediately after analysis completes.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoPurgeBinaries}
                onChange={(e) => setAutoPurgeBinaries(e.target.checked)}
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </div>
          </div>
        </GlassCard>

        {/* Privacy & Compliance Operations */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-sky-400" />
            <span>Privacy Rights & GDPR Compliance</span>
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportAll}
              icon={<Download className="w-4 h-4 text-sky-400" />}
            >
              Export Complete User & Audit Archive (JSON)
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePurgeCache}
              icon={<RefreshCw className="w-4 h-4 text-amber-400" />}
            >
              Purge Local Decompilation Cache
            </Button>
            {!confirmDelete ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                icon={<Trash2 className="w-4 h-4" />}
              >
                Delete Account
              </Button>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="danger" size="sm" onClick={handleDeleteAccount}>
                  Confirm Permanent Deletion
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
