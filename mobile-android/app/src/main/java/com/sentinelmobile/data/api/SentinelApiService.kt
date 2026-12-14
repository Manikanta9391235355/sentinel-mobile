package com.sentinelmobile.data.api

import okhttp3.MultipartBody
import okhttp3.ResponseBody
import retrofit2.Response
import retrofit2.http.*

interface SentinelApiService {

    @POST("auth/register")
    suspend fun register(@Body body: Map<String, String>): Response<AuthResponseDto>

    @POST("auth/login")
    suspend fun login(@Body body: Map<String, String>): Response<AuthResponseDto>

    @GET("auth/me")
    suspend fun getProfile(): Response<UserProfileDto>

    @Multipart
    @POST("uploads/app")
    suspend fun uploadApp(@Part file: MultipartBody.Part): Response<AppAssetDto>

    @POST("scans")
    suspend fun createScan(@Body body: Map<String, String>): Response<ScanJobDto>

    @GET("scans/{id}")
    suspend fun getScanDetails(@Path("id") scanId: String): Response<ScanJobDto>

    @GET("scans/{id}/findings")
    suspend fun getScanFindings(@Path("id") scanId: String): Response<List<FindingDto>>

    @GET("reports")
    suspend fun getReports(): Response<List<SecurityReportDto>>

    @GET("reports/{id}")
    suspend fun getReportById(@Path("id") reportId: String): Response<SecurityReportDto>

    @Streaming
    @GET("reports/{id}/pdf")
    suspend fun downloadReportPdf(@Path("id") reportId: String): Response<ResponseBody>

    @POST("monitoring/sessions")
    suspend fun createMonitoringSession(@Body body: Map<String, Any>): Response<MonitoringSessionDto>

    @GET("monitoring/sessions")
    suspend fun listMonitoringSessions(): Response<List<MonitoringSessionDto>>

    @GET("monitoring/sessions/{id}")
    suspend fun getMonitoringSession(@Path("id") sessionId: String): Response<MonitoringSessionDto>

    @POST("monitoring/sessions/{id}/stop")
    suspend fun stopMonitoringSession(@Path("id") sessionId: String): Response<MonitoringSessionDto>

    @POST("monitoring/sessions/{id}/events")
    suspend fun sendTelemetryEvents(
        @Path("id") sessionId: String,
        @Body events: List<Map<String, Any>>
    ): Response<Map<String, Any>>

    @GET("alerts")
    suspend fun getAlerts(): Response<List<AlertDto>>

    @PATCH("alerts/{id}")
    suspend fun markAlertRead(
        @Path("id") alertId: String,
        @Body body: Map<String, Boolean>
    ): Response<AlertDto>

    @POST("devices/register")
    suspend fun registerDevice(@Body body: Map<String, Any>): Response<DeviceDto>

    @POST("analyst/query")
    suspend fun queryAnalyst(@Body body: Map<String, String>): Response<AnalystReplyDto>
}

// Data Transfer Objects
data class AuthResponseDto(
    val access_token: String,
    val token_type: String,
    val role: String,
    val user_id: String,
    val email: String,
    val full_name: String
)

data class UserProfileDto(
    val id: String,
    val email: String,
    val full_name: String,
    val role: String
)

data class AppAssetDto(
    val id: String,
    val sha256: String,
    val file_name: String,
    val package_name: String,
    val app_name: String,
    val version_name: String
)

data class ScanJobDto(
    val id: String,
    val app_asset_id: String,
    val scan_type: String,
    val status: String,
    val progress_pct: Int,
    val current_stage: String,
    val timeline_events: List<Map<String, Any>>?
)

data class FindingDto(
    val id: String,
    val rule_id: String,
    val title: String,
    val category: String,
    val severity: String,
    val confidence: String,
    val description: String,
    val remediation: String?
)

data class SecurityReportDto(
    val id: String,
    val scan_job_id: String,
    val app_asset_id: String,
    val title: String,
    val executive_summary: String,
    val confirmed_findings_count: Int,
    val suspicious_findings_count: Int,
    val data_exposure_assessment: String,
    val network_analysis_summary: String,
    val recommendations: List<String>,
    val testing_limitations: String,
    val evidence_confidence: String,
    val pdf_download_url: String?,
    val findings: List<FindingDto>,
    val risk_assessment: RiskAssessmentDto?
)

data class RiskAssessmentDto(
    val overall_score: Float,
    val risk_level: String,
    val verdict: String,
    val confidence: Float,
    val dimension_scores: Map<String, Any>?
)

data class MonitoringSessionDto(
    val id: String,
    val device_id: String,
    val target_package_name: String,
    val session_duration_hours: Int,
    val status: String,
    val total_events_captured: Int,
    val early_threat_detected: Boolean,
    val last_event_observed_at: String?
)

data class AlertDto(
    val id: String,
    val title: String,
    val severity: String,
    val affected_application: String,
    val recommended_action: String,
    val is_read: Boolean,
    val created_at: String
)

data class DeviceDto(
    val id: String,
    val device_identifier: String,
    val platform: String,
    val overall_security_status: String
)

data class AnalystReplyDto(
    val report_id: String,
    val question: String,
    val answer: String,
    val confidence: String,
    val evidence_references: List<String>
)
