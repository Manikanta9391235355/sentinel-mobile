import Foundation

struct AuthResponse: Codable {
    let access_token: String
    let token_type: String
    let role: String
    let user_id: String
    let email: String
    let full_name: String
}

struct AppAssetItem: Codable, Identifiable {
    let id: String
    let sha256: String
    let file_name: String
    let package_name: String
    let app_name: String
    let version_name: String
}

struct ScanJobItem: Codable, Identifiable {
    let id: String
    let app_asset_id: String
    let scan_type: String
    let status: String
    let progress_pct: Int
    let current_stage: String
}

struct FindingItem: Codable, Identifiable {
    let id: String
    let rule_id: String
    let title: String
    let category: String
    let severity: String
    let confidence: String
    let description: String
    let remediation: String?
}

struct SecurityReportItem: Codable, Identifiable {
    let id: String
    let scan_job_id: String
    let title: String
    let executive_summary: String
    let confirmed_findings_count: Int
    let suspicious_findings_count: Int
    let recommendations: [String]
    let risk_assessment: RiskAssessmentItem?
}

struct RiskAssessmentItem: Codable {
    let overall_score: Double
    let risk_level: String
    let verdict: String
    let confidence: Double
}

struct AlertItem: Codable, Identifiable {
    let id: String
    let title: String
    let severity: String
    let affected_application: String
    let recommended_action: String
    let is_read: Bool
    let created_at: String
}
