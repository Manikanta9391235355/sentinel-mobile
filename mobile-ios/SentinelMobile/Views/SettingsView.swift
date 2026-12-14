import SwiftUI

struct HistoryView: View {
    var body: some View {
        List {
            ReportRow(title: "FinSecure Mobile Banking", packageId: "com.finsecure.ios", score: "14.5", verdict: "CLEAN", isClean: true)
            ReportRow(title: "SmartUtility AdTools", packageId: "com.utility.tools", score: "68.0", verdict: "SUSPICIOUS", isClean: false)
            ReportRow(title: "Signal Messenger", packageId: "org.thoughtcrime.securesms", score: "8.0", verdict: "CLEAN", isClean: true)
        }
        .navigationTitle("Audit History")
    }
}

struct SettingsView: View {
    @EnvironmentObject var auth: AuthViewModel
    @State private var vpnMonitoringConsent = true
    @State private var autoTelemetryUpload = true

    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Account & Role")) {
                    Text("User: analyst@sentinel.org")
                    Text("Role: Security Analyst")
                    Text("Tenant: Sentinel Enterprise Defense")
                }

                Section(header: Text("Consent Management")) {
                    Toggle("Network Telemetry Monitoring", isOn: $vpnMonitoringConsent)
                    Toggle("Automated IOC Sync", isOn: $autoTelemetryUpload)
                }

                Section(header: Text("Data Governance")) {
                    Button("Export Telemetry Data (JSON)") { }
                    NavigationLink("Scan History", destination: HistoryView())
                }

                Section {
                    Button("Sign Out", role: .destructive) {
                        auth.logout()
                    }
                }
            }
            .navigationTitle("Settings")
        }
    }
}
