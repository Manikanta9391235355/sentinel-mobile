package com.sentinelmobile.data.db

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "cached_reports")
data class CachedReportEntity(
    @PrimaryKey val id: String,
    val scanJobId: String,
    val title: String,
    val executiveSummary: String,
    val overallScore: Float,
    val riskLevel: String,
    val verdict: String,
    val confirmedFindingsCount: Int,
    val suspiciousFindingsCount: Int,
    val createdAt: Long
)

@Entity(tableName = "cached_alerts")
data class CachedAlertEntity(
    @PrimaryKey val id: String,
    val title: String,
    val severity: String,
    val affectedApp: String,
    val recommendedAction: String,
    val isRead: Boolean,
    val createdAt: String
)
