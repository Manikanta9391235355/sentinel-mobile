import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Download,
  Search,
  Filter,
  ExternalLink,
  ChevronRight,
  Shield,
  Clock,
  Layers,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { SentinelApiService } from '../services/sentinelApi';
import { ScanHistoryItem } from '../types/sentinel';
import { GlassCard } from '../components/ui/GlassCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const ScanHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [historyItems, setHistoryItems] = useState<ScanHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    async function loadHistory() {
      const data = await SentinelApiService.listScanHistory();
      setHistoryItems(data);
    }
    loadHistory();
  }, []);

  const handleExportJson = async () => {
    const blob = await SentinelApiService.exportAuditData();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentinel-audit-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Audit log exported successfully.');
  };

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const filtered = historyItems.filter((item) => {
    const matchesSearch =
      item.app_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.package_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform =
      platformFilter === 'all' || item.file_type === platformFilter;
    return matchesSearch && matchesPlatform;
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
          <div className="flex items-center space-x-2 text-sky-400 text-xs font-semibold">
            <History className="w-4 h-4" />
            <span className="meta-technical">VERIFIABLE AUDIT TRAIL</span>
          </div>
          <h1 className="font-display text-2xl lg:text-3xl font-extrabold text-white mt-1">
            Historical Scan Registry
          </h1>
          <p className="text-xs lg:text-sm text-slate-400 mt-1">
            Immutable log of all application decompilations, vulnerability scans, and sandbox executions.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleExportJson}
          icon={<Download className="w-4 h-4 text-sky-400" />}
        >
          Export Audit Trail (JSON)
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <GlassCard className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by package name or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0a0a0f] border border-white/5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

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
      </GlassCard>

      {/* History Registry Table */}
      <GlassCard className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/5 text-slate-500 meta-technical text-[9px]">
                <th className="pb-3">APPLICATION</th>
                <th className="pb-3">PLATFORM</th>
                <th className="pb-3">SCAN TYPE</th>
                <th className="pb-3">AUDIT TIMESTAMP</th>
                <th className="pb-3">DURATION</th>
                <th className="pb-3">RISK SCORE</th>
                <th className="pb-3">VERDICT</th>
                <th className="pb-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-white/5 transition">
                  <td className="py-3.5 pr-4">
                    <p className="font-bold text-white">{item.app_name}</p>
                    <p className="font-mono text-[11px] text-slate-500">{item.package_name}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <Badge variant="neutral" size="xs">
                      {item.file_type.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-300 capitalize">
                    {item.scan_type.replace('_', ' ')}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-400 font-mono text-[11px]">
                    {new Date(item.scanned_at).toLocaleDateString()} {new Date(item.scanned_at).toLocaleTimeString()}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-400 font-mono text-[11px]">
                    {item.duration_seconds}s
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="font-bold text-white">{item.risk_score.toFixed(1)}</span>
                    <span className="text-[10px] text-slate-500"> / 100</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <Badge
                      variant={
                        item.verdict === 'CLEAN'
                          ? 'clean'
                          : item.verdict === 'INCONCLUSIVE'
                          ? 'inconclusive'
                          : 'high'
                      }
                      size="xs"
                    >
                      {item.risk_level}
                    </Badge>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => navigate(`/app/reports/${item.report_id}`)}
                      className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-sky-500/40 text-xs font-semibold text-slate-300 hover:text-white transition inline-flex items-center gap-1"
                    >
                      <span>Report</span>
                      <ChevronRight className="w-3.5 h-3.5 text-sky-400" />
                    </button>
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
