# Sentinel Mobile — Project Architecture & ML Design Rationale

> **Audience**: Engineering Reviewers, Stakeholders, and Technical Evaluators  
> **Version**: 1.0.0 MVP  
> **Core Principle**: *"Do not simply tell users whether an application is safe. Explain what it does, what was observed, what information may be exposed, and what evidence supports the conclusion. Never claim that an application is malicious without sufficient evidence."*

---

## 1. End-to-End System Architecture

Sentinel Mobile is a **multi-tier, cross-platform cybersecurity platform** designed to inspect Android (`.apk`) and iOS (`.ipa`) binaries, observe device network metadata with explicit owner consent, correlate threat intelligence, and synthesize verifiable evidence reports.

```
+-----------------------------------------------------------------------------+
|                               CLIENT LAYER                                  |
|  1. Android Mobile App (Kotlin, Jetpack Compose, Room, Keystore, VpnService)|
|  2. iOS Mobile App     (SwiftUI, URLSession, Keychain, NetworkExtension)    |
|  3. Web Console        (React 18, TypeScript, Vite, Tailwind CSS)           |
+-------------------------------------+---------------------------------------+
                                      | HTTPS / REST / JWT Bearer Auth
                                      v
+-------------------------------------+---------------------------------------+
|                         API GATEWAY (FastAPI /api/v1)                       |
|  33 Versioned REST Endpoints: Auth, Uploads, Scans, Reports, Monitoring,    |
|  Alerts, Threat Intel, Devices, Consent/GDPR Export, AI Threat Analyst      |
+-------------------------------------+---------------------------------------+
                                      |
                                      v
+-------------------------------------+---------------------------------------+
|                        9-STAGE ANALYSIS & ML PIPELINE                       |
|                                                                             |
|  [1] File Validation        --> Magic bytes, extension & 250MB quota        |
|  [2] Cryptographic Hashing  --> SHA-256, SHA-1, MD5 + deduplication         |
|  [3] Static Decompilation   --> BinaryInspector (DEX, Manifest, Plist, Cert)|
|  [4] Permission Auditing    --> Protection tiers & dangerous combinations   |
|  [5] Network Intelligence   --> Hardcoded IPv4, cleartext HTTP & domains    |
|  [6] Dynamic Sandbox        --> DynamicSandboxWorker (CPU/RAM/Time isolated)|
|  [7] Rules & YARA Engine    --> 11 Deterministic Rules + 4 Malware Families |
|  [8] ML & Risk Engine       --> RandomForest (20 Trees) + 5-Dim Risk Score  |
|  [9] Report & PDF Synthesis --> OpenRouter AI Analyst + ReportLab PDF       |
+-------------------------------------+---------------------------------------+
                                      |
                                      v
+-------------------------------------+---------------------------------------+
|                       PERSISTENCE & QUARANTINE STORAGE                      |
|  - Relational DB: PostgreSQL 16 (prod) / SQLite async (local) — 16 Tables   |
|  - Binary Pool:   Isolated quarantine disk storage (data_storage/)          |
|  - Signed Access: HMAC-SHA256 time-limited tokens for downloads/PDFs        |
+-----------------------------------------------------------------------------+
```

### Component Responsibilities

1. **Mobile Clients (`mobile-android/` & `mobile-ios/`)**:
   - **Android (`SentinelMobile-v1.0.0.apk`)**: Runs both standalone on any Android 8.0–14 phone and connected to the backend. Queries launcher-installed apps via `PackageManager`, computes real APK `SHA-256` hashes, inspects X.509 signing certificates, runs local deterministic rules (`LocalPackageScanner.kt`), stores secrets in Android Keystore (`EncryptedSharedPreferences`), and operates a consent-approved loopback `SentinelVpnService` (logging IP/port/protocol metadata only—**zero** TLS/HTTPS decryption).
   - **iOS (`SentinelMobile`)**: SwiftUI client built against the same `/api/v1` API contracts, Keychain token storage, IPA upload support, and transparent `NetworkExtension` entitlement boundaries.
2. **FastAPI Security Backend (`backend/`)**:
   - Enforces JWT authentication + RBAC (`consumer`, `enterprise_analyst`, `admin`), isolates uploaded binaries outside the web root, orchestrates the 9-stage pipeline, scores risk across 5 weighted dimensions, and generates ReportLab PDFs.
3. **Enterprise Web Console (`frontend-react/`)**:
   - Provides the public landing page, JWT onboarding (`/auth`), fleet overview, drag-and-drop scanner, 9-stage live timeline, report forensic inspector (with AST evidence & AI Analyst Q&A), consent-based monitoring stream, alert triage, history, and GDPR controls.

---

## 2. Why Machine Learning Is Used (And Why Decision-Tree Ensembles Are Key)

A common architectural question is: **"If we already have deterministic rules, why use Machine Learning—and specifically, why a Decision Tree / Random Forest architecture?"**

### Question A: Did We Use a Decision Tree?
Yes—specifically, we built **`MLSecurityClassifier` (`sentinel_ml_v1.0`)** in `backend/app/services/ml_engine/classifier.py` using **`scikit-learn`'s `RandomForestClassifier` (an ensemble of `20` Decision Trees, `max_depth=4`) wrapped in `CalibratedClassifierCV` (`cv=2`)**.

We deliberately chose an **ensemble of shallow decision trees + probability calibration** rather than a single standalone decision tree or a black-box deep neural network:

| Choice | Why It Matters for Mobile Security |
| :--- | :--- |
| **Tree-Based Model (`RandomForest` / Future `LightGBM` & `XGBoost`)** | Mobile security telemetry is **mixed tabular data**—combining binary flags (`has_sms_permission`, `has_overlay_permission`, `is_debuggable`) with integer counts (`num_total_permissions`, `num_dangerous_permissions`, `num_network_endpoints`). Decision trees handle mixed discrete/numeric scales natively without linear assumptions and naturally learn **non-linear feature interactions** (e.g., *Overlay + Accessibility + Dynamic Code Loading*). |
| **Why `20` Shallow Trees (`RandomForest`) > `1` Single Decision Tree** | A single deep decision tree is brittle and overfits sharp threshold splits. A Random Forest aggregates 20 randomized shallow trees (`max_depth=4`), dramatically reducing variance while preserving feature interpretability. |
| **Why `CalibratedClassifierCV` Matters** | Raw decision tree vote counts are poorly calibrated probabilities. Wrapping with `CalibratedClassifierCV` produces reliable 3-class probabilities (`P(CLEAN)`, `P(SUSPICIOUS)`, `P(MALICIOUS)`) alongside an explicit anomaly ratio score. |
| **Why Tree Models > Black-Box Deep Learning Here** | Security analysts and auditors must be able to inspect *which* observable signals drove a score. Tree features map 1-to-1 to concrete manifest/bytecode attributes. |

---

### Question B: Why Is ML Important Alongside Deterministic Rules?

Neither pure rules nor pure ML alone is sufficient for trustworthy cybersecurity:

1. **What Deterministic Rules Do Best (Precision & Legal/Audit Proof)**:
   - Rules (`RULE-PERM-003`, `RULE-CODE-001`, `YARA-MAL-FLUBOT`) catch **known, explicit violations** with 100% deterministic reproducibility and attach exact technical evidence (e.g., `DexClassLoader` bytecode signature or `SYSTEM_ALERT_WINDOW + BIND_ACCESSIBILITY_SERVICE`).
   - **Limitation of Rules Alone**: Rules are binary and rigid. To catch subtle "gray-zone" apps (aggressive adware, leaky SDKs, stalkerware variants that swap individual permissions to evade rigid `if/else` thresholds), maintaining thousands of manual N-way rule combinations becomes unmaintainable.
2. **What ML Adds (Multi-Factor Correlation & Gray-Zone Detection)**:
   - `MLSecurityClassifier` evaluates **14 telemetry features simultaneously**:
     `num_total_permissions`, `num_dangerous_permissions`, `has_sms_permission`, `has_location_permission`, `has_overlay_permission`, `has_accessibility_permission`, `has_dynamic_code_loading`, `has_shell_exec`, `has_hardcoded_ips`, `has_cleartext_traffic`, `is_debuggable`, `is_debug_cert`, `num_network_endpoints`, `num_yara_matches`.
   - It computes a **calibrated probability distribution** across `CLEAN` / `SUSPICIOUS` / `MALICIOUS` and an **anomaly ratio** (`danger_ratio = num_dangerous / max(1, num_total)` weighted with YARA and DCL indicators) to detect risky behavioral patterns even when no single critical malware signature fired.
3. **Safety Guardrail Against ML Hallucinations (`INCONCLUSIVE` + Rules Authority)**:
   - In this MVP, `MLSecurityClassifier` initializes on a **12-sample baseline feature matrix** (`5` Clean, `3` Suspicious, `4` Malicious prototype vectors) and acts strictly as a **secondary calibrated risk signal** (feeding into the Runtime/Reputation dimensions of the 5-dimension risk formula).
   - If telemetry is empty or obstructed (e.g., packed binaries returning zero permissions, endpoints, and findings), ML explicitly returns **`INCONCLUSIVE`** instead of guessing.
   - For production scaling beyond MVP, the same 14-feature pipeline directly supports offline training of **LightGBM / XGBoost** on labeled corpora such as **AndroZoo**, **CICMalDroid-2020**, and **Drebin**.

---

## 3. Multi-Dimensional Risk Scoring Formula

To avoid single-signal bias or double-counting, `RiskScoringEngine` first **deduplicates overlapping `rule_id` findings**, caps each dimension at `100`, and computes:

$$\text{Overall Score} = (\text{Static} \times 0.20) + (\text{Runtime} \times 0.25) + (\text{Network} \times 0.20) + (\text{Data Exposure} \times 0.25) + (\text{Reputation} \times 0.10)$$

| Score Range | Risk Tier | Verdict | Interpretation |
| :---: | :---: | :---: | :--- |
| **0 – 19** | `Low` | `CLEAN` | Minimal privilege footprint; production signing; no dangerous patterns. |
| **20 – 39** | `Guarded` | `CLEAN` | Minor configuration warnings; no malicious behavioral evidence. |
| **40 – 59** | `Moderate` | `SUSPICIOUS` | Elevated dangerous permissions, cleartext/debug flags, or ML suspicion. |
| **60 – 79** | `High` | `SUSPICIOUS` | Strong trojan/exploitation indicators (e.g. DCL + Overlay + Debug cert). |
| **80 – 100** | `Critical` | `MALICIOUS` | Confirmed malware family signatures + critical dynamic/static abuse. |
| **Sparse Telemetry** | `Guarded` | `INCONCLUSIVE` | Insufficient evidence (e.g., encrypted packer obstructed inspection). |

---

## 4. Security, Sandbox Isolation & Privacy Boundaries

- **Malware Upload Isolation**: Untrusted `.apk`/`.ipa` files are never executed inside the FastAPI web process. Binaries are SHA-256 hashed and stored outside the web root (`data_storage/uploads/`), with dynamic analysis isolated inside `DynamicSandboxWorker` (CPU/RAM/timeout bounds + mandatory storage teardown).
- **Zero HTTPS/TLS Decryption**: On-device monitoring (`SentinelVpnService`) captures destination IP, port, protocol, and packet frequencies only with explicit OS user consent—never intercepting or decrypting HTTPS application payloads.
- **LLM Guardrails**: OpenRouter LLM summaries/Q&A (`google/gemini-2.0-flash-001` or offline deterministic fallback) treat decompiled strings as untrusted input and **cannot override** the deterministic score or verdict.
- **GDPR & Governance**: Full consent logging (`ConsentRecord`, `AuditLog`), time-boxed `24h / 48h / 72h` monitoring sessions, JSON data export (`POST /api/v1/consent/export`), and permanent account deletion (`DELETE /api/v1/consent/account`).
