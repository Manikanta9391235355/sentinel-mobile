package com.sentinelmobile.data.api

import android.content.Context
import com.sentinelmobile.data.security.KeystoreManager
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object ApiClient {

    fun create(context: Context): SentinelApiService {
        val keystoreManager = KeystoreManager(context)
        val rawUrl = keystoreManager.getServerUrl()
        val baseUrl = if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
            if (rawUrl.endsWith("/")) rawUrl else "$rawUrl/"
        } else {
            KeystoreManager.DEFAULT_SERVER_URL
        }

        val authInterceptor = Interceptor { chain ->
            val original = chain.request()
            val token = keystoreManager.getAuthToken()
            val requestBuilder = original.newBuilder()
            if (!token.isNullOrEmpty()) {
                requestBuilder.header("Authorization", "Bearer $token")
            }
            requestBuilder.header("User-Agent", "SentinelMobile-Android/1.0")
            chain.proceed(requestBuilder.build())
        }

        val loggingInterceptor = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BASIC
        }

        val okHttpClient = OkHttpClient.Builder()
            .addInterceptor(authInterceptor)
            .addInterceptor(loggingInterceptor)
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(45, TimeUnit.SECONDS)
            .writeTimeout(45, TimeUnit.SECONDS)
            .build()

        val retrofit = Retrofit.Builder()
            .baseUrl(baseUrl)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()

        return retrofit.create(SentinelApiService::class.java)
    }
}
