export interface AppAsset {
  id: string;
  sha256: string;
  sha1: string;
  md5: string;
  file_name: string;
  file_size_bytes: number;
  file_type: 'apk' | 'ipa';
  package_name: string;
  app_name: string;
  version_name: string;
  version_code: string;
  min_sdk?: string;
  target_sdk?: string;
  certificate_info?: Record<string, any>;
  static_metadata?: Record<string, any>;
  created_at: string;
}

export interface TimelineEvent {
  stage: string;
  step_number: number;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  details?: string;
  timestamp: string;
}

export interface ScanJob {
  id: string;
  app_asset_id: string;
  user_id: string;
  device_id?: string;
  scan_type: 'instant' | 'deep_static' | 'dynamic_sandbox';
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress_pct: number;
  current_stage: string;
  timeline_events: TimelineEvent[];
  error_message?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface Finding {
  id: string;
  rule_id: string;
  title: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  confidence: 'confirmed' | 'high' | 'medium' | 'low';
  description: string;
  evidence: Record<string, any>;
  remediation?: string;
  created_at: string;
}

export interface DimensionScore {
  raw_score?: number;
  score?: number;
  weight: number;
  weighted_score?: number;
  weighted?: number;
  rationale?: string;
}

export interface AuthSessionUser {
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  organization_id?: string | null;
}

export interface AnalystQueryResponse {
  report_id: string;
  question: string;
  answer: string;
  confidence: string;
  evidence_references: string[];
  disclaimer?: string;
}

export interface RiskAssessment {
  id: string;
  app_asset_id: string;
  scan_job_id?: string;
  overall_score: number;
  risk_level: 'Low' | 'Guarded' | 'Moderate' | 'High' | 'Critical';
  verdict: 'CLEAN' | 'SUSPICIOUS' | 'MALICIOUS' | 'INCONCLUSIVE';
  confidence: number;
  dimension_scores: Record<string, DimensionScore>;
  ml_prediction: {
    clean_prob: number;
    suspicious_prob: number;
    malicious_prob: number;
    anomaly_score: number;
    predicted_class: string;
  };
  created_at: string;
}

export interface SecurityReport {
  id: string;
  scan_job_id: string;
  app_asset_id: string;
  user_id: string;
  title: string;
  package_name?: string;
  app_name?: string;
  version_name?: string;
  file_type?: 'apk' | 'ipa';
  sha256?: string;
  executive_summary: string;
  risk_assessment?: RiskAssessment;
  confirmed_findings_count: number;
  suspicious_findings_count: number;
  data_exposure_assessment: string;
  network_analysis_summary: string;
  recommendations: string[];
  testing_limitations: string;
  evidence_confidence: string;
  pdf_download_url?: string;
  findings: Finding[];
  created_at: string;
}

export interface MonitoringSession {
  id: string;
  device_id: string;
  user_id: string;
  target_package_name: string;
  app_name?: string;
  session_duration_hours: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  started_at: string;
  expires_at: string;
  last_event_observed_at?: string;
  total_events_captured: number;
  early_threat_detected: boolean;
  created_at: string;
}

export interface BehaviorEvent {
  id: string;
  package_name: string;
  event_type: 'dns_query' | 'socket_connect' | 'crypto_init' | 'permission_check' | 'dcl_load';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  protocol: 'TCP' | 'UDP' | 'TLS' | 'DNS' | 'IPC';
  destination?: string;
  port?: number;
  byte_count?: number;
  details: Record<string, any>;
  timestamp: string;
}

export interface Alert {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  affected_application: string;
  evidence_details: Record<string, any>;
  recommended_action: string;
  is_read: boolean;
  status?: 'unread' | 'acknowledged' | 'quarantined';
  created_at: string;
}

export interface ScanHistoryItem {
  id: string;
  app_name: string;
  package_name: string;
  file_type: 'apk' | 'ipa';
  scan_type: 'instant' | 'deep_static' | 'dynamic_sandbox';
  risk_score: number;
  risk_level: 'Low' | 'Guarded' | 'Moderate' | 'High' | 'Critical';
  verdict: 'CLEAN' | 'SUSPICIOUS' | 'MALICIOUS' | 'INCONCLUSIVE';
  findings_count: number;
  scanned_at: string;
  duration_seconds: number;
  report_id: string;
}

export interface ConsentRecord {
  id: string;
  consent_type: 'vpn_service' | 'ai_telemetry' | 'dynamic_sandbox' | 'crash_telemetry';
  title: string;
  description: string;
  scope_limitation: string;
  granted: boolean;
  updated_at: string;
}

export interface FleetStats {
  apps_audited: number;
  clean_count: number;
  guarded_count: number;
  moderate_count: number;
  high_count: number;
  critical_count: number;
  active_monitoring_sessions: number;
  total_threat_alerts: number;
  active_rules_count: number;
}
