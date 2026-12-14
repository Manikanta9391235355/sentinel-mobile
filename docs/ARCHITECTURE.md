# Sentinel Mobile — Architecture & System Specification

## 1. High-Level Architecture Diagram

```
                                +-----------------------------------+
                                |     Client Applications           |
                                |  - Enterprise Web (React 18)     |
                                |  - Android Client (Kotlin Compose)|
                                |  - iOS Client (SwiftUI)          |
                                +-----------------+-----------------+
                                                  |
                                                  | HTTPS / REST / JWT
                                                  v
                                +-----------------+-----------------+
                                |        FastAPI Gateway            |
                                |    - Versioned /api/v1 (33 APIs)  |
                                |    - Rate Limiting & Auth Guard   |
                                |    - OpenTelemetry Instrumentation|
                                +--------+-----------------+--------+
                                         |                 |
                   +---------------------+                 +---------------------+
                   |                                                             |
                   v                                                             v
+------------------+-------------------+                         +---------------+-------------------+
|      Asynchronous Processing         |                         |         Persistent Storage        |
|  - Redis 7 Job Broker                |                         |  - PostgreSQL 16 (16 Tables)      |
|  - Celery Multi-Queue Workers        |                         |  - Isolated Quarantine Storage    |
|  - Dynamic Sandbox Execution Node    |                         |  - ReportLab PDF Storage Pool     |
+------------------+-------------------+                         +-----------------------------------+
                   |
                   v
+------------------+-------------------+
|     Security Analysis Engine         |
|  - Static Inspector (JADX / Smali)   |
|  - iOS Mach-O & Plist Inspector      |
|  - Deterministic Rules Catalog (14)  |
|  - YARA Pattern Scanner              |
|  - 5-Dimension Weighted Risk Engine  |
|  - Scikit-learn/LightGBM Classifier  |
|  - OpenRouter AI Threat Analyst      |
+--------------------------------------+
```

---

## 2. The 9-Stage Analysis Pipeline Specification

Every application package submitted to Sentinel Mobile undergoes a sequential 9-stage analysis pipeline orchestrated by `scan_orchestrator.py`:

| Stage # | Stage Identifier | Core Operations | Primary Artifacts Produced |
| :---: | :--- | :--- | :--- |
| **1** | `file_validation` | Validates archive format, ZIP/PK magic bytes, corrupt header detection, and enforces 250MB size quota. | Validated temporary archive |
| **2** | `hash_calculation` | Computes SHA-256, SHA-1, and MD5 cryptographic hashes; queries threat intelligence cache. | Cryptographic checksums |
| **3** | `manifest_decompilation` | Decompiles `AndroidManifest.xml`, `Info.plist`, DEX classes, Smali bytecode, Mach-O headers, and signing certificates. | AST tree, symbols table, cert metadata |
| **4** | `permission_audit` | Classifies requested permissions against Android/iOS protection levels (Dangerous, Normal, Signature, Apple Entitlements). | Permission audit matrix |
| **5** | `network_intelligence` | Identifies hardcoded IPv4/IPv6 addresses, high-risk ports, non-HTTPS cleartext traffic, and outbound domains. | Network endpoint inventory |
| **6** | `dynamic_sandbox` | Executes target package in disposable emulator environment; logs runtime broadcasts, services, and accessibility hooks. | Runtime execution logcat |
| **7** | `behaviour_correlation` | Matches decompiled artifacts and runtime events against deterministic detection rules and YARA signatures. | List of confirmed findings |
| **8** | `risk_assessment` | Computes weighted 5-dimension risk score (0–100), executes ML anomaly model, assigns deterministic verdict. | `RiskAssessment` record |
| **9** | `report_generation` | Synthesizes executive summary, prioritized remediation roadmap, and renders formal ReportLab PDF. | `SecurityReport` & PDF binary |

---

## 3. Complete REST API Specification (`/api/v1`)

### Authentication & Identity (`/api/v1/auth`)
- `POST /api/v1/auth/register`: Register new security analyst or fleet administrator.
- `POST /api/v1/auth/login`: Authenticate and receive signed JWT Bearer token.
- `GET /api/v1/auth/me`: Fetch current analyst profile and active role permissions.

### Binary Upload & Quarantine (`/api/v1/uploads`)
- `POST /api/v1/uploads/binary`: Upload APK or IPA archive to isolated quarantine directory.
- `GET /api/v1/uploads/{asset_id}/token`: Generate time-limited signed download token.
- `GET /api/v1/uploads/download/{token}`: Download quarantined binary with HMAC signature validation.

### Security Scans & Pipeline (`/api/v1/scans`)
- `POST /api/v1/scans`: Launch new scan job (`instant`, `deep_static`, or `dynamic_sandbox`).
- `GET /api/v1/scans`: List scan jobs for current organization.
- `GET /api/v1/scans/{id}`: Poll live status and 9-stage progression timeline.
- `GET /api/v1/scans/history`: Retrieve full audit trail with execution duration and verdicts.

### Security Reports (`/api/v1/reports`)
- `GET /api/v1/reports`: List all generated security reports with filter options.
- `GET /api/v1/reports/{id}`: Fetch complete report details, 5-dimension scores, and findings.
- `GET /api/v1/reports/{id}/pdf`: Download officially stamped ReportLab PDF report.

### On-Device Monitoring (`/api/v1/monitoring`)
- `POST /api/v1/monitoring/sessions`: Authorize and start 24h, 48h, or 72h telemetry session.
- `GET /api/v1/monitoring/sessions`: List active and historical monitoring sessions.
- `POST /api/v1/monitoring/sessions/{id}/stop`: Terminate active monitoring session.
- `POST /api/v1/monitoring/sessions/{id}/events`: Ingest batched packet header events from device daemon.
- `GET /api/v1/monitoring/sessions/{id}/events`: Stream real-time network egress events.

### Threat Alerts & Quarantine (`/api/v1/alerts`)
- `GET /api/v1/alerts`: List active threat alerts by severity tier.
- `POST /api/v1/alerts/{id}/ack`: Acknowledge security incident and log analyst ID.
- `POST /api/v1/alerts/{id}/quarantine`: Dispatch immediate quarantine signal to target fleet device.

### Threat Intelligence & Indicators (`/api/v1/threat-intel`)
- `GET /api/v1/threat-intel/indicators`: Query known C2 IP addresses and trojan domain signatures.
- `POST /api/v1/threat-intel/lookup`: Verify specific hash or domain against threat database.

### Device Fleet Management (`/api/v1/devices`)
- `POST /api/v1/devices/register`: Register mobile endpoint (Android / iOS) with hardware Keystore token.
- `GET /api/v1/devices`: List enrolled devices and compliance posture.
- `POST /api/v1/devices/{id}/heartbeat`: Device heartbeat with active network interface status.

### Consent Management & GDPR (`/api/v1/consent`)
- `GET /api/v1/consent/records`: List active platform consent authorizations.
- `POST /api/v1/consent/{consent_type}`: Grant or revoke specific telemetry scope.
- `GET /api/v1/consent/gdpr-export`: Export complete user audit archive in structured JSON format.

### AI Threat Analyst (`/api/v1/llm-analyst`)
- `POST /api/v1/llm-analyst/explain-finding`: Request natural-language technical explanation of a specific rule finding.
- `POST /api/v1/llm-analyst/query`: Interactive threat intelligence Q&A grounded in verified decompilation evidence.

### Operations & Telemetry
- `GET /health`: Healthcheck endpoint verifying PostgreSQL, Redis, and storage pools.
- `GET /metrics`: Prometheus-compatible OpenTelemetry performance metrics.

---

## 4. Deterministic Detection Rules Catalog

| Rule ID | Severity | Category | Trigger Condition & Description |
| :--- | :---: | :--- | :--- |
| **`RULE-PERM-001`** | **HIGH** | Permissions | Declares high-risk dangerous permission combination: `RECEIVE_SMS` + `READ_CONTACTS`. Indicative of 2FA harvesting trojans. |
| **`RULE-PERM-002`** | **CRITICAL**| Permissions | Declares `SYSTEM_ALERT_WINDOW` without certified assistive launcher categorization. Indicative of banking overlay trojans. |
| **`RULE-PERM-003`** | **CRITICAL**| Permissions | Binds an active `AccessibilityService` and requests window overlays, allowing keystroke logging and screen scraping. |
| **`RULE-CONF-001`** | **HIGH** | Configuration | Binary has `android:debuggable="true"`, allowing unauthorized runtime process attachment via ADB/JDWP. |
| **`RULE-CONF-002`** | **MEDIUM** | Configuration | Binary has `android:allowBackup="true"` without a secure `BackupAgent`, exposing private app storage to ADB backups. |
| **`RULE-CONF-003`** | **MEDIUM** | Configuration | `android:usesCleartextTraffic="true"` or network security config permits unencrypted HTTP traffic. |
| **`RULE-CODE-001`** | **CRITICAL**| Code Loading | Dynamic Untrusted Code Loading (DCL): Invokes `dalvik.system.DexClassLoader` or `PathClassLoader` to execute external bytecode. |
| **`RULE-CODE-002`** | **HIGH** | Code Loading | Arbitrary Shell Execution: Bytecode invokes `Runtime.getRuntime().exec()` or `ProcessBuilder` with `/system/bin/sh`. |
| **`RULE-NET-001`** | **HIGH** | Network C2 | Hardcoded direct IPv4/IPv6 destination address detected in bytecode strings or manifest attributes. |
| **`RULE-NET-002`** | **MEDIUM** | Network | Non-standard high port communication (ports 4444, 8888, 1337) detected in connection tables. |
| **`RULE-CERT-001`** | **HIGH** | Reputation | Application is signed with the default insecure Android debug certificate (`CN=Android Debug`). |
| **`RULE-PACK-001`** | **MEDIUM** | Obfuscation | Commercial binary packer signature detected (SecShell, Bangcle, DexGuard) that encrypts underlying sections. |
| **`RULE-IOS-ATS-001`**| **INFO** | iOS Network | Info.plist declares an App Transport Security (ATS) domain exception (`NSExceptionDomains`). |
| **`DYN-ACC-001`** | **HIGH** | Dynamic | Dynamic sandbox detected active runtime accessibility event interception. |

---

## 5. Security & Verification Summary

Sentinel Mobile guarantees **100% verifiable conclusions**:
1. Every reported finding includes exact line numbers, AST method references, or network destination IPs.
2. Incomplete or obstructed analyses (e.g. packed binaries) return `INCONCLUSIVE` rather than speculative scores.
3. Automated test suites (`pytest backend/tests`) and production builds (`npm run build`) pass cleanly with zero warnings or errors.
