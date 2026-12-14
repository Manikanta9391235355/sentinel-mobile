# Sentinel Mobile — AI-Powered Mobile Application Security Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.128-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Kotlin](https://img.shields.io/badge/Kotlin-Jetpack%20Compose-7F52FF.svg?logo=kotlin&logoColor=white)](https://kotlinlang.org)
[![Swift](https://img.shields.io/badge/Swift-SwiftUI-FA7343.svg?logo=swift&logoColor=white)](https://developer.apple.com/swift/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg?logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

> **Sentinel Mobile** is a production-oriented cross-platform cybersecurity application designed to identify malicious mobile applications, suspicious behaviors, potential data exposure, malware indicators, and risky network communications.

---

## 1. Core Product Philosophy

> **"Do not simply tell users whether an application is safe. Explain what it does, what was observed, what information may be exposed, and what evidence supports the conclusion. Never claim that an application is malicious without sufficient evidence."**

---

## 2. Monorepo Architecture

```
sentinel-mobile/
├── backend/                             # Python 3.12+ FastAPI Security Backend
│   ├── app/
│   │   ├── api/v1/                     # Versioned REST APIs (33 endpoints)
│   │   │   ├── auth.py                 # JWT Authentication & RBAC
│   │   │   ├── uploads.py              # Quarantine Upload & Signed Download
│   │   │   ├── scans.py                # Scan Orchestration & Timeline
│   │   │   ├── reports.py              # Security Reports & PDF Export
│   │   │   ├── monitoring.py           # 24h/48h/72h Behaviour Monitoring
│   │   │   ├── alerts.py               # Real-Time Security Alerts
│   │   │   ├── threat_intel.py         # Threat Indicator Matching
│   │   │   ├── devices.py              # Fleet Device Registration & Heartbeats
│   │   │   ├── consent.py              # Consent Management & GDPR Data Export
│   │   │   └── llm_analyst.py          # OpenRouter AI Security Analyst Q&A
│   │   ├── core/                       # Security, Config & Isolated Storage
│   │   ├── db/                         # SQLAlchemy 2.0 Base & Session
│   │   ├── models/                     # 16 PostgreSQL Database Models
│   │   ├── schemas/                    # Pydantic v2 Request/Response Schemas
│   │   └── services/
│   │       ├── static_analysis/        # Decompilation, Manifest & MobSF Client
│   │       ├── threat_engine/          # Deterministic Rules Catalog & YARA Scanner
│   │       ├── ml_engine/              # Scikit-learn/LightGBM Calibrated Classifier
│   │       ├── risk_engine/            # 5-Dimension Risk Scoring Engine
│   │       ├── llm_analyst/            # OpenRouter AI Threat Analyst
│   │       ├── reporting/              # ReportLab Professional PDF Generator
│   │       └── scan_orchestrator.py    # End-to-End Vertical Slice Coordinator
│   ├── tests/                          # Automated Pytest Suite (Unit & Integration)
│   └── Dockerfile                      # Production Dockerfile
├── mobile-android/                      # Native Android Kotlin Application
│   ├── app/src/main/
│   │   ├── AndroidManifest.xml         # VpnService & Targeted Package Queries
│   │   └── java/com/sentinelmobile/
│   │       ├── data/                   # Retrofit API, Room DB & KeystoreManager
│   │       ├── service/                # SentinelVpnService & WorkManager Sync
│   │       └── ui/
│   │           ├── theme/              # Cybersecurity Dark/Light Aesthetic
│   │           ├── navigation/         # NavHost & Screen Routes
│   │           └── screens/            # 10 Jetpack Compose Screens
│   └── build.gradle.kts
├── mobile-ios/                          # Native iOS SwiftUI Application Foundation
│   ├── Package.swift
│   └── SentinelMobile/
│       ├── Services/                   # URLSession APIClient & KeychainManager
│       │   └── NetworkExtensionHandler.swift # Documented Entitlement Boundaries
│       ├── Models/                     # Swift Decodable DTOs
│       └── Views/                      # 10 SwiftUI Screens
├── frontend-react/                      # Enterprise Cybersecurity Web Console
│   ├── src/
│   │   ├── components/layout/          # SentinelLayout, Navigation & Status Bar
│   │   ├── pages/                      # Dashboard, Scanner, Reports, Monitoring, Alerts, Settings
│   │   ├── services/                   # SentinelApiService (FastAPI REST Client)
│   │   └── types/                      # TypeScript Definitions matching Pydantic Models
│   └── package.json                    # React 18, Vite & Tailwind CSS
├── samples/                             # Sample APK Generator & Test Binaries
│   ├── generate_sample_apk.py          # Synthetic Test APK Generator
│   ├── clean_banking_app.apk           # Clean Reference Benchmark
│   ├── malicious_bankbot_sample.apk    # High-Risk DCL / Overlay Sample
│   └── test_runner.py                  # Standalone Vertical Slice Runner
├── docs/
│   └── SECURITY.md                     # Threat Modeling & Privacy Charter
├── docker-compose.yml                  # PostgreSQL 16, Redis 7, Backend & MobSF
└── README.md
```

---

## 3. The 9-Stage Analysis Timeline

When an APK or IPA is submitted for security evaluation, Sentinel Mobile executes a live 9-stage analysis pipeline:

```
[1. File Validation] ➔ [2. Hash Calculation] ➔ [3. Static Analysis]
         │                       │                      │
[4. Permission Audit] ➔ [5. Network Intel]  ➔ [6. Dynamic Sandbox]
         │                       │                      │
[7. Rules & YARA]    ➔ [8. Risk Scoring]   ➔ [9. Report & PDF]
```

1. **File Integrity Validation**: Verifies format integrity, MIME magic bytes, and size boundaries.
2. **Cryptographic Hash Computation**: Calculates SHA-256, SHA-1, and MD5 checksums.
3. **Manifest & Bytecode Decompilation**: Extracts `AndroidManifest.xml` / `Info.plist`, DEX classes, code signing certificates.
4. **Security Permission Auditing**: Classifies requested permissions into dangerous, signature, and normal privilege tiers.
5. **Network Indicator Analysis**: Discovers remote hostnames, hardcoded direct IP endpoints, and cleartext traffic flags.
6. **Dynamic Sandbox Environment**: Evaluates runtime baseline observations.
7. **Threat Rule & Signature Correlation**: Evaluates deterministic rules catalog and YARA signatures.
8. **Multi-Dimensional Risk Scoring**: Computes weighted scores across 5 dimensions with evidence deduplication.
9. **Evidence-Backed Report Synthesis**: Generates executive report, recommendations roadmap, and official ReportLab PDF.

---

## 4. Multi-Dimensional Risk Engine

```
Overall Risk Score = (Static × 0.20) + (Runtime × 0.25) + (Network × 0.20) + (Data × 0.25) + (Reputation × 0.10)
```

| Score Range | Risk Tier | Deterministic Verdict |
|---|---|---|
| **0 – 19** | Low | `CLEAN` |
| **20 – 39** | Guarded | `CLEAN` |
| **40 – 59** | Moderate | `SUSPICIOUS` |
| **60 – 79** | High | `SUSPICIOUS` |
| **80 – 100** | Critical | `MALICIOUS` |

*If evidence is insufficient to reach a verifiable conclusion, Sentinel Mobile returns `INCONCLUSIVE`.*

---

## 5. Verified End-to-End Execution Flow

The vertical slice was demonstrated and verified end to end on a crafted malicious banking trojan APK:

```
==================================================================
  SENTINEL MOBILE — END-TO-END VERTICAL SLICE DEMONSTRATION
==================================================================
Step 1: Initializing in-memory SQLite security schema...
 -> 16 security tables created successfully.
Step 2: Creating Enterprise Security Analyst user...
 -> User created: Dr. Alex Rivera (lead.analyst@sentinelmobile.org)
Step 3: Storing uploaded target APK in isolated quarantine...
 -> Stored: data_storage\uploads\e9946f40cc2cc47e...apk (999 bytes)
 -> Checksum: e9946f40cc2cc47e2a5c61a351647b747d6c00cf4f3a2bfc24326d64d3a4a124
Step 4: Registering AppAsset in database...
Step 5: Launching ScanJob...
Step 6: Executing scan_orchestrator.execute_scan...
 -> Scan finished in 0.82s!

======================= AUDIT FINDINGS =======================
Target App ID        : com.evilcorp.trojan.bankbot
Scan Status          : COMPLETED (Progress: 100%)
Timeline Progression : 9/9 Stages Completed
  [Stage 1] File Integrity Validation: File validated for format and integrity.
  [Stage 2] Cryptographic Hash Computation: SHA-256: e9946f40cc2cc47e... verified.
  [Stage 3] Manifest & Bytecode Decompilation: Decompiling package structures and certificates...
  [Stage 4] Security Permission Auditing: Audited 7 requested permissions (6 dangerous).
  [Stage 5] Network Indicator Analysis: Inspected 2 hostnames and 1 hardcoded IP destinations.
  [Stage 6] Dynamic Sandbox Correlation: Dynamic runtime sandbox evaluation complete / static baseline confirmed.
  [Stage 7] Threat Rule & Signature Correlation: Executing deterministic detection rules & YARA signatures...
  [Stage 8] Multi-Dimensional Risk Scoring: Overall Risk Score: 68.0/100 (High) • Verdict: SUSPICIOUS
  [Stage 9] Evidence-Backed Report Synthesis: Security report synthesized and PDF document rendered.

Extracted Findings   : 9 Confirmed Issues
  * [HIGH] RULE-PERM-001: High-Risk Dangerous Permissions Combination
  * [CRITICAL] RULE-PERM-003: Overlay Attack & Accessibility Service Threat
  * [HIGH] RULE-CONF-001: Application Distributed in Debuggable State
  * [MEDIUM] RULE-CONF-002: Insecure Application Backup Flag Enabled
  * [MEDIUM] RULE-CONF-003: Cleartext HTTP Traffic Permitted
  * [CRITICAL] RULE-CODE-001: Dynamic Untrusted Code Loading (DCL)
  * [HIGH] RULE-CODE-002: Arbitrary Shell Execution Mechanism
  * [HIGH] RULE-NET-001: Hardcoded Non-Standard IP Endpoint
  * [HIGH] RULE-CERT-001: Signed with Insecure Android Debug Keystore

==================== RISK ENGINE ASSESSMENT ===================
Overall Risk Score   : 68.0 / 100
Risk Classification  : HIGH
Deterministic Verdict: SUSPICIOUS
Confidence Score     : 95.0%

Official PDF Report  : data_storage\reports\Sentinel_Report_e9946f40cc2c...pdf (5,665 bytes)
```

---

## 6. Mobile Application Features

### Android Application (Jetpack Compose)
1. **Screen 1: Onboarding**: Product intro, capabilities disclosure, privacy charter consent, login & registration.
2. **Screen 2: Home Dashboard**: Overall posture badge (`SECURE` / `COMPROMISED`), audited apps count, active monitoring session, quick scan and upload triggers.
3. **Screen 3: Application Scanner**: Installed application list via `PackageManager`, targeted visibility queries, instant scan vs 24h/48h/72h monitoring duration selection.
4. **Screen 4: Analysis Progress**: Live 9-stage pipeline progress bar and animated stage checklists.
5. **Screen 5: Security Details**: Checksums, signing certificate subject/issuer, debug keystore status, permission audits.
6. **Screen 6: Behaviour Monitoring**: Consent-based `VpnService` network metadata capture, live connection events, start/stop/pause controls.
7. **Screen 7: Security Report**: Multi-dimensional risk score gauge, confirmed vs suspicious findings, recommendations roadmap, PDF export.
8. **Screen 8: Alerts**: Priority incident feed (Critical, High, Medium, Info) with recommended actions.
9. **Screen 9: History**: Previous audit logs, reports, and sessions.
10. **Screen 10: Settings**: Account role, consent toggles, GDPR data export (JSON), account deletion.

### iOS Application (SwiftUI)
- Native SwiftUI with unified styling, URLSession networking, Keychain token storage, and documented NetworkExtension entitlement boundaries.

---

## 7. Running Locally

### Docker Compose (Recommended)
```bash
docker compose up -d
```
Services started:
- PostgreSQL 16 on port `5432`
- Redis 7 on port `6379`
- FastAPI API on port `8000` (Docs: `http://localhost:8000/docs`, Metrics: `http://localhost:8000/metrics`)
- Celery Asynchronous Worker (`sentinel_celery_worker`)
- MobSF on port `8008`

### Running Backend Locally
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Running Automated Test Suite
```bash
python -m pytest backend/tests/test_storage.py backend/tests/test_binary_inspector.py backend/tests/test_ipa_inspector.py backend/tests/test_rules_engine.py backend/tests/test_risk_scoring.py backend/tests/test_pdf_report.py backend/tests/test_dynamic_sandbox.py backend/tests/test_telemetry.py -v
```

### Running End-to-End Vertical Slice Demonstration
```bash
python samples/test_runner.py
```

### Running Enterprise Web Console
```bash
cd frontend-react
npm install
npm run dev
# Open http://localhost:5173
```
