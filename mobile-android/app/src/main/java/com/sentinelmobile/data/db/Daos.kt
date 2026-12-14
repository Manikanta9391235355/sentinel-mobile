package com.sentinelmobile.data.db

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface CachedReportDao {
    @Query("SELECT * FROM cached_reports ORDER BY createdAt DESC")
    fun getAllReports(): Flow<List<CachedReportEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertReports(reports: List<CachedReportEntity>)

    @Query("DELETE FROM cached_reports")
    suspend fun clearAll()
}

@Dao
interface CachedAlertDao {
    @Query("SELECT * FROM cached_alerts ORDER BY createdAt DESC")
    fun getAllAlerts(): Flow<List<CachedAlertEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAlerts(alerts: List<CachedAlertEntity>)

    @Update
    suspend fun updateAlert(alert: CachedAlertEntity)
}
