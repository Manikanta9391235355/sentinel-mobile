# Sentinel Mobile — Security & Threat Modeling Architecture

## 1. Core Security Philosophy

> **"Do not simply tell users whether an application is safe. Explain what it does, what was observed, what information may be exposed, and what evidence supports the conclusion. Never claim that an application is malicious without sufficient evidence."**

Sentinel Mobile is an evidence-first cybersecurity platform designed for mobile applications. It replaces opaque "safety badges" and arbitrary antivirus scorecards with transparent, verifiable telemetry.

---

## 2. Platform Boundaries & Ethical Design

### 2.1 Android Monitoring Boundaries
- **Consent-First Architecture**: Android network monitoring is strictly driven by an explicitly authorized `VpnService` interface. Users must initiate and approve monitoring sessions.
- **Payload Privacy Guarantee**: Sentinel Mobile **never** decrypts or intercepts TLS/HTTPS application payloads. Network observation is restricted strictly to transport metadata:
  - Destination IP addresses
  - Destination port numbers
  - Transport protocols (TCP, UDP, DNS)
  - Connection frequency and socket byte volumes
  - Correlation against known command-and-control (C2) threat indicators
- **Process Memory & Sandbox Boundaries**: In accordance with the Android security sandbox model, Sentinel Mobile does not claim access to other applications' private internal storage (`/data/data/<pkg>`) or memory space.
- **Package Visibility**: Targeted `<queries>` declarations are enforced in accordance with Google Play distribution guidelines.

### 2.2 iOS Platform Boundaries
- **Entitlement Isolation**: Apple iOS enforces rigid sandboxing. Sentinel Mobile transparently surfaces entitlement boundaries:
  - Static IPA analysis audits `Info.plist`, `embedded.mobileprovision`, App Transport Security (ATS) exceptions, and embedded Mach-O strings.
  - Runtime socket telemetry is gated behind Apple's `NEPacketTunnelProvider` / `NEDNSProxyProvider` entitlements and MDM configuration profiles.
- **Zero Hallucination Policy**: If an entitlement or capability is absent on an iOS device, Sentinel Mobile reports `INCONCLUSIVE` or surfaces static results rather than fabricating runtime telemetry.

---

## 3. Malware Quarantine & Sandbox Safety

1. **Upload Quarantine**:
   - Uploaded binaries are hashed immediately (SHA-256, SHA-1, MD5).
   - Binaries are stored in isolated disk storage outside the web root (`data_storage/uploads/`).
   - Binaries are never stored as raw BLOBs inside PostgreSQL.
2. **Execution Safeguard**:
   - **Never execute untrusted APK/IPA binaries inside the main FastAPI application server.**
   - Dynamic sandbox execution is delegated to isolated emulator worker nodes with CPU, memory, network routing, and execution timeouts.
3. **Signed Download Tokens**:
   - Access to generated PDF reports and binaries is protected by HMAC-SHA256 signed tokens with short expiration lifetimes.

---

## 4. Multi-Dimensional Risk Scoring Model

The risk engine computes an objective 0–100 score across 5 weighted dimensions:

| Dimension | Weight | Telemetry Inputs |
|---|---|---|
| **Static Analysis** | 20% | Decompiled bytecodes, dynamic code loading (DCL), reflection, shell exec |
| **Runtime Behaviour** | 25% | Sandbox execution, YARA signature matches, malware family heuristics |
| **Network Intelligence**| 20% | Hardcoded direct IPs, non-standard ports (4444, 8888, 1337), cleartext traffic |
| **Data Exposure** | 25% | Dangerous permission combinations (SMS, Contacts, Overlay, Accessibility) |
| **Reputation** | 10% | Signing certificate authenticity, debug keystore detection, threat feeds |

### Deduplication Guarantee
Correlated evidence is deduplicated to prevent score inflation (e.g., declaring `READ_SMS` and invoking SMS query APIs are consolidated into a single penalty).

---

## 5. AI Security Analyst Guardrails

Sentinel Mobile integrates OpenRouter to assist security analysts, but enforces strict guardrails:
1. **Deterministic Override**: The LLM cannot alter the risk score, risk level, or verdict determined by the deterministic rules engine.
2. **Untrusted Input Sanitation**: All decompiled code, string tables, and network replies are treated as untrusted data.
3. **Strict Structured JSON**: Responses are strictly validated against Pydantic v2 schemas.
4. **Deterministic Fallback**: In offline, air-gapped, or keyless deployments, rule-based synthesis produces identical high-confidence reports.
