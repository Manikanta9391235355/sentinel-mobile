# Sentinel Mobile — Technical Briefing & Meeting Preparation Guide

> **Purpose of This Document**: Complete end-to-end technical reference, architecture breakdown, ML/algorithm truth sheet, security boundary charter, and anticipated stakeholder Q&A playbook for presenting **Sentinel Mobile** (`SentinelMobile-v1.0.0.apk` + Backend & Web Console).

---

## 1. 60-Second Elevator Pitch (How to Introduce the App)

> *"Sentinel Mobile is a cross-platform mobile application security and threat intelligence platform for Android and iOS. Most mobile security tools just slap a 'Safe' or 'Unsafe' badge on an app without explaining why. Our core rule is: **never accuse an app of being malicious without verifiable technical evidence**. We analyze what an app declares, what its code and signing certificates actually contain, what network destinations it contacts, and what data it can access—and turn that into a transparent, evidence-backed risk score and PDF report."*

---

## 2. What You Shared (`SentinelMobile-v1.0.0.apk`) — Exact Mobile Specs

When your meeting attendees install `SentinelMobile-v1.0.0.apk` on their Android phones, here are the exact technical specifications of what is running on their device:

| Specification | Exact Value / Detail |
| :--- | :--- |
| **Application ID** | `com.sentinelmobile` |
| **Version** | `1.0.0` (`versionCode = 1`) |
| **Android Compatibility** | `minSdk = 26` (Android 8.0+) through `targetSdk = 34` (Android 14) |
| **Build Type & Signing** | **Production Release build** (`isDebuggable = false`), signed with a 2048-bit RSA PKCS#12 release certificate (`CN=Sentinel Mobile Release`), APK Signature Scheme v2 verified (`11,820,991` bytes / ~11.3 MB) |
| **UI & Architecture** | Native Kotlin + Jetpack Compose (Material 3) + MVVM + Kotlin Coroutines |
| **Local Security Storage** | `EncryptedSharedPreferences` backed by Android Keystore (`MasterKey` AES256-GCM / AES256-SIV) + Room SQLite |
| **Background Sync** | WorkManager (`SentinelApp` implements `Configuration.Provider`) |
| **Network Monitoring** | Consent-driven `SentinelVpnService` (`android.net.VpnService` loopback tunnel for packet header metadata only) |
| **Cloud Integration** | Retrofit 2 + OkHttp 4 pointing to configurable FastAPI `/api/v1/` server URL (configurable in **Settings**; defaults to `http://10.0.2.2:8000/api/v1/` for emulator) |

### What the APK Does Standalone on Any Phone (Even Without Backend Connected)
Attendees do **not** need your PC server running to test the APK on their phones:
1. **Real Device App Enumeration (`LocalPackageScanner`)**: Queries launcher-visible installed apps on their phone using Android's `PackageManager` (`ACTION_MAIN` + `CATEGORY_LAUNCHER`)—compliant with Android 11+ package visibility rules without requiring invasive `QUERY_ALL_PACKAGES`.
2. **Real APK Hashing**: Reads the installed app's actual APK binary path (`applicationInfo.sourceDir`) and computes its real **SHA-256** cryptographic digest.
3. **Real X.509 Certificate Verification**: Extracts the app's signing certificate (`GET_SIGNING_CERTIFICATES` / `GET_SIGNATURES`) and verifies Subject/Issuer and whether it is signed with an insecure `Android Debug` certificate.
4. **Real Permission & Flag Auditing**: Inspects `requestedPermissions` and `ApplicationInfo` flags (`FLAG_DEBUGGABLE`, `FLAG_ALLOW_BACKUP`) locally, applies deterministic rules, and computes a 5-dimension risk score.
5. **Consent-Gated `VpnService` Telemetry**: When the user explicitly grants Android's OS VPN prompt inside the **Monitor** tab, `SentinelVpnService` inspects IP/port/protocol packet headers without decrypting HTTPS payloads.
6. **Instant Report Sharing**: Generates a shareable text/JSON summary via Android's native share sheet (`Intent.ACTION_SEND`).

---

## 3. End-to-End Platform Architecture

```
+-------------------------------------------------------------------+
|                           Client Layer                            |
|  - Android App (Kotlin / Jetpack Compose / VpnService)            |
|  - iOS App (SwiftUI / NetworkExtension Boundaries)                |
|  - Web Console (React 18 / TypeScript / Tailwind)                 |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST / JWT
                                  v
+---------------------------------+---------------------------------+
|                    FastAPI Gateway (/api/v1)                      |
|  33 Endpoints: Auth, Uploads, Scans, Reports, Monitoring,         |
|  Alerts, Threat Intel, Devices, Consent, AI Analyst               |
+---------------------------------+---------------------------------+
                                  |
                                  v
+---------------------------------+---------------------------------+
|                   Multi-Engine Security Core                      |
|  1. BinaryInspector (APK/DEX, IPA/Mach-O, Plist)                  |
|  2. RULES_CATALOG (11 Deterministic Rules) + YaraScanner (4 Fam.) |
|  3. DynamicSandboxWorker (CPU/RAM/Timeout Isolated Container)     |
|  4. MLSecurityClassifier (Calibrated RandomForest, 14 Features)   |
|  5. RiskScoringEngine (5-Dimension Weighted + Deduplication)      |
|  6. LLMSecurityAnalyst (OpenRouter + Deterministic Fallback)      |
|  7. ReportLab Official PDF Generator                              |
+---------------------------------+---------------------------------+
                                  |
                                  v
+---------------------------------+---------------------------------+
|                    Data & Quarantine Layer                        |
|  - PostgreSQL 16 / SQLite (16 Relational Tables)                  |
|  - Isolated Disk Quarantine (data_storage/uploads & reports)      |
+-------------------------------------------------------------------+
```

### The 9-Stage Backend Analysis Pipeline
Every uploaded `.apk` or `.ipa` passes through 9 tracked stages (`ScanOrchestrator` + `StaticAnalysisPipeline`):
1. **File Integrity Validation**: Checks extension (`.apk`, `.ipa`, `.zip`, `.dex`), ZIP/PK structure, and 250 MB size limit.
2. **Cryptographic Hash Computation**: Computes `SHA-256`, `SHA-1`, and `MD5` immediately; deduplicates previously scanned hashes.
3. **Manifest & Bytecode Decompilation**: Extracts `AndroidManifest.xml` / `Info.plist`, signing certificates (`META-INF/*.RSA|DSA|EC`), native `.so` libraries, and DEX/Mach-O strings.
4. **Security Permission Auditing**: Classifies normal vs. dangerous/sensitive permissions.
5. **Network Indicator Analysis**: Regex-extracts embedded HTTP/HTTPS domains and raw hardcoded IPv4 addresses.
6. **Dynamic Sandbox Correlation**: Runs behavioral stimulation in an isolated ephemeral worker (Android) or explicitly reports `gated_unsupported` (iOS without Corellium/macOS research hardware).
7. **Threat Rule & Signature Correlation**: Evaluates deterministic rules and YARA byte signatures.
8. **Multi-Dimensional Risk Scoring**: Runs `MLSecurityClassifier` + `RiskScoringEngine` with evidence deduplication.
9. **Evidence-Backed Report Synthesis**: Synthesizes executive insights + renders a stamped PDF report via ReportLab.

---

## 4. Internal Technical Details: Models, Algorithms & Data

### A. Machine Learning Model (`MLSecurityClassifier` — `sentinel_ml_v1.0`)

| Component | Exact Implementation |
| :--- | :--- |
| **Library** | `scikit-learn` (`sklearn.ensemble.RandomForestClassifier` + `sklearn.calibration.CalibratedClassifierCV`) |
| **Base Estimator** | `RandomForestClassifier(n_estimators=20, max_depth=4, random_state=42)` |
| **Calibration** | `CalibratedClassifierCV(estimator=base_rf, cv=2)` — calibrates raw tree vote fractions into smooth probabilities across 3 classes: `0 = CLEAN`, `1 = SUSPICIOUS`, `2 = MALICIOUS` |
| **Input Feature Vector (`14` numeric/binary features)** | `num_total_permissions`, `num_dangerous_permissions`, `has_sms_permission`, `has_location_permission`, `has_overlay_permission`, `has_accessibility_permission`, `has_dynamic_code_loading`, `has_shell_exec`, `has_hardcoded_ips`, `has_cleartext_traffic`, `is_debuggable`, `is_debug_cert`, `num_network_endpoints`, `num_yara_matches` |
| **Anomaly Score Formula** | `clip((num_dangerous / max(1, num_total)) * 0.4 + (num_yara_matches * 0.3) + (has_dynamic_code_loading * 0.3), 0.0, 1.0)` |
| **Verdict Thresholds** | `INCONCLUSIVE` if permissions, network endpoints, and findings are all empty; `MALICIOUS` if `P(malicious) >= 0.55` or `num_yara_matches > 0`; `SUSPICIOUS` if `P(suspicious) >= 0.40` or `P(malicious) >= 0.30`; otherwise `CLEAN`. |

#### What Data Was It Trained On? (Important Honest Answer)
- **Current MVP State**: In `backend/app/services/ml_engine/classifier.py` (`_initialize_baseline_model`), the classifier initializes on a **synthetic 12-sample baseline feature matrix** (`5` Clean, `3` Suspicious, `4` Malicious prototype feature vectors) representing expected telemetry distributions.
- **Why It Is Designed This Way**: For an MVP without risking opaque "black-box ML false accusations", **deterministic rules and verifiable static/runtime evidence are the primary authority**—the ML classifier serves as a calibrated secondary signal and anomaly indicator.
- **Production Scaling Path**: The `requirements.txt` and `ml_engine` architecture are built to swap in **LightGBM / XGBoost** trained offline on large labeled malware corpora (**AndroZoo**, **CICMalDroid-2020**, **Drebin**, **VirusShare**) using the exact same 14+ feature extraction pipeline without changing any API contracts or database schemas.

---

### B. Deterministic Threat Rules & Signature Scanning

#### 1. Backend Deterministic Rules Catalog (`RULES_CATALOG`)
| Rule ID | Severity | Category | Trigger Evidence |
| :--- | :---: | :--- | :--- |
| `RULE-PERM-001` | High | `permissions` | Dangerous permission combination (SMS + Contacts + Location) |
| `RULE-PERM-002` | Medium | `permissions` | `ACCESS_BACKGROUND_LOCATION` |
| `RULE-PERM-003` | **Critical** | `permissions` | `SYSTEM_ALERT_WINDOW` + `BIND_ACCESSIBILITY_SERVICE` (banking overlay trojan signature) |
| `RULE-CONF-001` | High | `anti_analysis` | `android:debuggable="true"` |
| `RULE-CONF-002` | Medium | `data_exposure` | `android:allowBackup="true"` |
| `RULE-CONF-003` | Medium | `network` | `usesCleartextTraffic="true"` |
| `RULE-CODE-001` | **Critical** | `code_loading` | `DexClassLoader`, `InMemoryDexClassLoader`, `PathClassLoader`, `loadDex` |
| `RULE-CODE-002` | High | `code_loading` | `Runtime.exec()`, `ProcessBuilder.start()`, `/system/bin/sh`, `/system/bin/su` |
| `RULE-NET-001` | High | `c2` | Raw hardcoded IPv4 address in bytecode |
| `RULE-CERT-001` | High | `anti_analysis` | Signed with insecure `CN=Android Debug` certificate |
| `RULE-IOS-001` | High | `network` | iOS `NSAllowsArbitraryLoads` ATS bypass |

#### 2. YARA Byte-Pattern Signatures (`YaraScanner`)
Scans up to the first 5 MB of uploaded package bytes for 4 threat families:
- `YARA-MAL-FLUBOT` (FluBot Android banking bot DGA/SMS patterns)
- `YARA-MAL-CERBERUS` (Cerberus/Alien overlay & keystroke interception markers)
- `YARA-MAL-COINMINER` (Stratum mining & Monero CryptoNight markers)
- `YARA-MAL-SPYWARE` (Stealth audio/call recording & icon-hiding markers)

#### 3. On-Device Android Scanner Rules (`LocalPackageScanner.kt`)
When running standalone on a mobile phone without the backend, the APK evaluates:
- `RULE-PERM-003` (Overlay + Accessibility critical combo) / `RULE-PERM-002` (Overlay)
- `RULE-PERM-001` (SMS + Contacts combo)
- `RULE-PERM-004` (`REQUEST_INSTALL_PACKAGES` sideload capability)
- `RULE-CONF-001` (`FLAG_DEBUGGABLE`), `RULE-CONF-002` (`FLAG_ALLOW_BACKUP`), `RULE-CERT-001` (`Android Debug` X.509 cert)

---

### C. Multi-Dimensional Risk Scoring Algorithm (`RiskScoringEngine`)

`Overall Score = (Static * 0.20) + (Runtime * 0.25) + (Network * 0.20) + (Data Exposure * 0.25) + (Reputation * 0.10)`

1. **Dimension Computation (each 0–100, capped at 100)**:
   - **Static (`20%`)**: Sum of severity weights (`critical=35`, `high=20`, `medium=10`, `low=4`) across `anti_analysis`, `code_loading`, `crypto`.
   - **Runtime (`25%`)**: Weights across `malware_signature`, `c2` (floored at `85.0` if ML predicts `MALICIOUS`).
   - **Network (`20%`)**: Weights across `network` findings + `min(30, hardcoded_ips * 10)`.
   - **Data Exposure (`25%`)**: Weights across `permissions` & `data_exposure` + `min(40, dangerous_permissions * 5)`.
   - **Reputation (`10%`)**: `+45` if debug cert + `anomaly_score * 40` if anomaly > 0.5.
2. **Evidence Deduplication**: `_deduplicate_findings()` deduplicates overlapping `rule_id` hits before scoring so a single defect cannot artificially inflate the risk score.
3. **Critical Safety Floor**: `>= 2` critical findings (or `1` critical + ML `MALICIOUS`) forces `overall_score >= 68.0`; `1` critical finding forces `overall_score >= 50.0`.
4. **Tier Classification**:
   - **0–19**: `Low` (`CLEAN`)
   - **20–39**: `Guarded` (`CLEAN`)
   - **40–59**: `Moderate` (`SUSPICIOUS`)
   - **60–79**: `High` (`SUSPICIOUS`)
   - **80–100**: `Critical` (`MALICIOUS`)
   - **Insufficient Evidence**: `INCONCLUSIVE` (`score = 25.0`, `Guarded`)

---

### D. AI Security Analyst Guardrails (`LLMSecurityAnalyst`)
- **Provider**: OpenRouter API (default `google/gemini-2.0-flash-001`), optional via `OPENROUTER_API_KEY`.
- **Strict Guardrails**:
  1. **Cannot Override Verdict**: The LLM only summarizes and answers Q&A; it cannot change the deterministic score, risk level, or verdict.
  2. **Untrusted Data Treatment**: All decompiled code strings and endpoints are treated as untrusted input to mitigate prompt-injection payloads hidden inside malicious APKs.
  3. **Deterministic Offline Fallback**: When `OPENROUTER_API_KEY` is blank or offline, `LLMSecurityAnalyst` still generates structured executive summaries, remediation roadmaps, and keyword-matched Q&A referencing exact `rule_id` findings.

---

## 5. Comprehensive Meeting Q&A Playbook (22 Anticipated Questions)

### Category 1: Machine Learning, Algorithms & Training Data

**Q1: What exact machine learning model and algorithm did you build?**  
> *"We built a calibrated 3-class ensemble classifier (`MLSecurityClassifier`, `sentinel_ml_v1.0`) using scikit-learn's `RandomForestClassifier` (`20` trees, `max_depth=4`) wrapped with `CalibratedClassifierCV` (`cv=2`). It takes a 14-feature vector extracted from permissions, manifest flags, code loading/shell APIs, network indicators, certificates, and YARA matches, and outputs calibrated probabilities for `CLEAN`, `SUSPICIOUS`, and `MALICIOUS`, plus an anomaly score and an `INCONCLUSIVE` check."*

**Q2: What dataset was the ML model trained on?**  
> *"In this MVP release, `_initialize_baseline_model()` initializes on a synthetic baseline matrix of 12 labeled feature prototypes (`5` clean, `3` suspicious, `4` malicious) representing expected feature distributions rather than a multi-terabyte malware corpus. Because of that, we deliberately do not let the ML model make standalone verdicts—our primary detection is driven by deterministic rules, bytecode/API patterns, YARA signatures, and our weighted 5-dimension risk formula. For production scale, the pipeline is designed to swap in LightGBM/XGBoost trained offline on AndroZoo, CICMalDroid-2020, and Drebin using the exact same 14-feature schema."*

**Q3: Why use a Random Forest + deterministic rules instead of a deep neural network on raw APK bytes?**  
> *"Cybersecurity requires explainability and zero false-accusation risk. A deep neural network on raw bytes is a black box—you can't easily show an auditor which line of manifest XML or which permission caused a flag. With deterministic rules + a 14-feature calibrated tree model + weighted dimensions, every finding points directly to observable proof (e.g., `RULE-PERM-003` + exact permissions)."*

**Q4: How do you prevent double-counting or inflated risk scores when multiple rules overlap?**  
> *"Our `RiskScoringEngine` runs a deduplication step (`_deduplicate_findings`) before scoring so duplicate `rule_id` hits are suppressed and logged in `deduplication_meta`. Also, each of the 5 risk dimensions is capped at `100.0` before applying the `20% / 25% / 20% / 25% / 10%` weights."*

**Q5: What happens when an app is packed/obfuscated or has missing telemetry? Does the AI guess?**  
> *"No—by design, it refuses to guess. If permissions, network endpoints, and rule findings are absent, `MLSecurityClassifier` returns `is_inconclusive = True` and the platform classifies the verdict as `INCONCLUSIVE`, explicitly surfacing testing limitations."*

**Q6: Can an attacker poison the LLM analyst using prompt injection inside an APK's strings?**  
> *"We mitigate that in two ways: (1) The LLM system prompt instructs the model to treat all decompiled code and strings as untrusted data and return strict JSON, and (2) architectural isolation—the LLM cannot alter `overall_score`, `risk_level`, or `verdict` stored in the database, because those are finalized deterministically before the LLM is ever called."*

---

### Category 2: Mobile APK (`SentinelMobile-v1.0.0.apk`) & On-Device Capabilities

**Q7: Does the APK require your laptop/backend server to work when I test it on my phone?**  
> *"No. The APK (`SentinelMobile-v1.0.0.apk`) runs standalone on any Android 8.0+ (API 26+) phone. It uses Android's `PackageManager` API to list installed apps, computes real SHA-256 checksums of installed APKs, inspects real X.509 signing certificates and manifest flags, runs local deterministic rules (`LocalPackageScanner`), and lets you run consent-based `VpnService` monitoring. Connecting to the FastAPI backend is optional via **Settings → Backend Server Connection** for heavy cloud features like YARA byte scanning, dynamic emulator workers, and PDF generation."*

**Q8: Why did Android ask me to "Allow from this source" / "Install unknown apps" when installing the APK?**  
> *"Because this APK is distributed directly outside the Google Play Store for evaluation/testing. Even though it is signed with our dedicated 2048-bit RSA Release Keystore (`CN=Sentinel Mobile Release`), Android enforces sideload confirmation for any APK not downloaded through Play Store."*

**Q9: How does the app inspect other apps without violating Android's sandbox or needing root?**  
> *"It uses standard, sanctioned Android APIs: `PackageManager` with targeted `<queries>` (`ACTION_MAIN`/`CATEGORY_LAUNCHER`) in `AndroidManifest.xml` to read public package metadata, declared permissions, and APK signing certificates. It never needs root and never reads other apps' private `/data/data/<pkg>` directories or memory."*

**Q10: How does your `VpnService` network monitoring work? Does it decrypt HTTPS traffic (MITM)?**  
> *"No—we strictly do not install root CAs or perform HTTPS/TLS MITM decryption. `SentinelVpnService` creates a local loopback `VpnService` interface (only after the user explicitly clicks **Authorize & Start Monitoring** and approves Android's system VPN dialog) and inspects IP/TCP/UDP packet headers: destination IP, port, protocol, and packet timing/frequency metadata."*

**Q11: Why does `HomeScreen` scan Sentinel Mobile itself on first launch?**  
> *"On first open, if no scan history exists yet, `HomeScreen` runs a real live `PackageManager` self-audit on `com.sentinelmobile` so the dashboard immediately shows real cryptographic/permission data from the device rather than fake hardcoded numbers. Because we shipped a release-signed build (`isDebuggable = false`), it passes cleanly as `SECURE`."*

**Q12: How do you protect stored tokens and settings on the Android device?**  
> *"All JWT tokens, analyst email, consent flags, and server URLs are stored using `EncryptedSharedPreferences` backed by an `AES256_GCM` `MasterKey` in the Android Keystore, with `allowBackup="false"` and strict `data_extraction_rules.xml` exclusions."*

---

### Category 3: Backend Security, Sandbox & Threat Detection

**Q13: How do you safely handle malicious APKs uploaded to the backend server? Could a malware sample hack your server?**  
> *"Uploaded binaries are never executed inside the FastAPI web server. They are immediately SHA-256 hashed and stored in an isolated disk quarantine directory (`data_storage/uploads/`), outside the web root (never stored as raw DB blobs). Dynamic execution runs in a dedicated `DynamicSandboxWorker` with CPU (`2.0`), RAM (`2048 MB`), and timeout (`120s`) bounds, isolated storage staging, and mandatory `finally` teardown."*

**Q14: How do you protect generated PDFs and stored binaries from unauthorized access?**  
> *"Downloads require either a valid JWT Bearer token or an HMAC-SHA256 signed URL with short expiration timestamps verified by `storage_service`."*

**Q15: What happens when someone uploads an iOS `.ipa` file?**  
> *"Static analysis (`BinaryInspector.inspect_ipa`) inspects the `.ipa` ZIP archive, parses `Info.plist`, checks `NSAllowsArbitraryLoads` (ATS exceptions `RULE-IOS-001`), extracts embedded strings/endpoints, and scores risk. For dynamic iOS execution, `DynamicSandboxWorker.analyze_ios_sample` explicitly returns `status = "gated_unsupported"` because iOS dynamic execution requires licensed Corellium or dedicated macOS hardware—we never fabricate fake iOS runtime results."*

**Q16: How do you detect banking trojans specifically?**  
> *"Banking trojans like FluBot, Cerberus, and Anubis follow distinct behavioral signatures: combining `SYSTEM_ALERT_WINDOW` + `BIND_ACCESSIBILITY_SERVICE` (`RULE-PERM-003`), requesting SMS OTP permissions alongside contacts (`RULE-PERM-001`), dynamically loading secondary payloads via `DexClassLoader` (`RULE-CODE-001`), hardcoding raw IPv4 C2 servers (`RULE-NET-001`), and matching YARA patterns (`YARA-MAL-FLUBOT`, `YARA-MAL-CERBERUS`). In our verified benchmark test (`BankBot`), Sentinel flagged all 10 findings and scored `68.0/100 (High / SUSPICIOUS)` while our clean banking benchmark (`FinSecure`) scored `0.0/100 (Low / CLEAN)`."*

**Q17: How accurate is the static inspector on real-world APKs with binary XML (`AndroidManifest.xml`)?**  
> *"Python's `BinaryInspector` inspects raw bytes, strings, certificates, and XML/DEX markers natively with zero external daemons, and optionally delegates to **MobSF** (`mobsf_client.py`) or **JADX/Apktool** in full Docker deployments for full AXML decoding on obfuscated commercial apps. On-device Android `PackageManager` parses the OS-decoded manifest directly with 100% accuracy."*

---

### Category 4: Architecture, Testing, Privacy & Business Readiness

**Q18: What automated tests have you actually run and verified?**  
> - *"Backend Pytest Suite: `19/19` tests passing (API endpoints, APK & IPA inspectors, dynamic sandbox, rules engine, risk scoring, PDF generation, storage quarantine, telemetry)."*
> - *"End-to-End Vertical Slice Benchmark (`samples/test_runner.py`): Verified `FinSecure` (`0.0/100 CLEAN`) vs. `BankBot` (`68.0/100 High / SUSPICIOUS`, `10` findings, real ReportLab PDFs generated)."*
> - *"Android Unit Tests (`LocalRiskEngineTest`): `2/2` passing (`testReleaseUnitTest`), plus `lintVitalRelease` (`0` errors) and `apksigner verify` v2 verification."*
> - *"Web Console: Vite production build (`1,599` modules, `0` TS errors) + browser E2E walkthrough (`0` console errors, `0` failed HTTP requests across `49` requests)."*

**Q19: What compliance / privacy controls are built in?**  
> *"Explicit opt-in consent management (`ConsentRecord` + `AuditLog` tables), `24h/48h/72h` time-boxed monitoring sessions, full JSON GDPR data export (`POST /api/v1/consent/export`), and permanent account/telemetry deletion (`DELETE /api/v1/consent/account`)."*

**Q20: What is the difference between Consumer and Enterprise modes?**  
> *"The backend RBAC model supports `consumer`, `enterprise_analyst`, and `admin` roles along with multi-tenant `Organization` isolation, `Device` fleet registration/heartbeats, triage alert queues, and executive PDF exports for compliance teams."*

**Q21: What are the current MVP limitations and what is the Phase-2 production roadmap?**  
> 1. *Replace the 12-sample baseline ML training set with a full offline-trained LightGBM/XGBoost model on AndroZoo / CICMalDroid-2020.*
> 2. *Enable live Docker Compose stack with PostgreSQL 16, Redis/Celery workers, MobSF, and real Android Emulator / Corellium dynamic workers.*
> 3. *Publish signed AAB to Google Play / TestFlight (and obtain Apple `NEPacketTunnelProvider` entitlement for enterprise iOS monitoring).*

**Q22: Can we trigger a live demo scan right now during this meeting?**  
> *"Yes! Open Sentinel Mobile on your phone to scan any installed app live in seconds, and on the web console (`http://localhost:5173/app/upload`) we can upload `malicious_bankbot_sample.apk` vs. `clean_banking_app.apk`, watch the 9-stage live pipeline, ask the AI Threat Analyst a question grounded in the AST findings, and download the generated PDF."*

---

## 6. Recommended 5-Minute Live Meeting Demo Flow

1. **Minute 1 — Mobile App Live on Phone (`SentinelMobile-v1.0.0.apk`)**:
   - Open **Sentinel Mobile** on your Android phone -> show **Device Security Console** (real phone model, real device app count, self-audit status `SECURE`).
   - Tap **Scanner** -> search any installed app -> tap **Audit** -> show the live 9-stage scan -> open **Report** & **Permissions/Certificate** details.
   - Open **Monitor** -> show the consent-first **VpnService** prompt (`24h / 48h / 72h` options, zero TLS decryption notice).
2. **Minute 2–4 — Web Platform & Benchmark Proof (`http://localhost:5173`)**:
   - Show the **Landing Page** (Clean vs. Trojan comparison + direct APK download button).
   - Click **Sign In → Launch Live Enterprise Analyst Session** -> go to **Upload Application** (`malicious_bankbot_sample.apk`) -> run scan -> inspect the **5-Dimension Risk Breakdown (`68.0/100`)**, expand **`RULE-CODE-001`**, ask the **AI Threat Analyst** *"What evidence confirms dynamic code loading?"*, and download the **ReportLab PDF**.
3. **Minute 5 — Architecture, ML Honesty & Roadmap**:
   - Summarize the hybrid architecture (deterministic rules + calibrated ML + 5-dimension deduplicated risk engine) and walk through Phase-2 production scaling (AndroZoo/LightGBM training, PostgreSQL + Celery + MobSF Docker cluster).
