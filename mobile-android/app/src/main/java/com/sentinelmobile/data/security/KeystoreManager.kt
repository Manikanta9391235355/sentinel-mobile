package com.sentinelmobile.data.security

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

class KeystoreManager(context: Context) {

    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val sharedPreferences: SharedPreferences = EncryptedSharedPreferences.create(
        context,
        "sentinel_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun saveAuthToken(token: String) {
        sharedPreferences.edit().putString(KEY_AUTH_TOKEN, token).apply()
    }

    fun getAuthToken(): String? {
        return sharedPreferences.getString(KEY_AUTH_TOKEN, null)
    }

    fun clearAuthToken() {
        sharedPreferences.edit().remove(KEY_AUTH_TOKEN).apply()
    }

    fun saveUserEmail(email: String) {
        sharedPreferences.edit().putString(KEY_USER_EMAIL, email).apply()
    }

    fun getUserEmail(): String? {
        return sharedPreferences.getString(KEY_USER_EMAIL, null)
    }

    fun saveServerUrl(url: String) {
        val trimmed = url.trim().let { if (it.endsWith("/")) it else "$it/" }
        sharedPreferences.edit().putString(KEY_SERVER_URL, trimmed).apply()
    }

    fun getServerUrl(): String {
        return sharedPreferences.getString(KEY_SERVER_URL, DEFAULT_SERVER_URL) ?: DEFAULT_SERVER_URL
    }

    fun setConsentGranted(granted: Boolean) {
        sharedPreferences.edit().putBoolean(KEY_CONSENT_GRANTED, granted).apply()
    }

    fun isConsentGranted(): Boolean {
        return sharedPreferences.getBoolean(KEY_CONSENT_GRANTED, false)
    }

    companion object {
        private const val KEY_AUTH_TOKEN = "jwt_access_token"
        private const val KEY_USER_EMAIL = "user_email"
        private const val KEY_SERVER_URL = "server_base_url"
        private const val KEY_CONSENT_GRANTED = "consent_granted"
        const val DEFAULT_SERVER_URL = "http://10.0.2.2:8000/api/v1/"
    }
}
