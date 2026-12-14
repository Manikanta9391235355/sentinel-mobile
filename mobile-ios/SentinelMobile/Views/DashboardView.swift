import SwiftUI

struct DashboardView: View {
    @State private var showScanner = false

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(spacing: 16) {
                    // Header Status Card
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("DEVICE POSTURE")
                                .font(.caption2)
                                .fontWeight(.bold)
                                .foregroundColor(Color(red: 13/255, green: 148/255, blue: 136/255))
                            Spacer()
                            Text("SECURE")
                                .font(.caption)
                                .fontWeight(.bold)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(Color.green.opacity(0.15))
                                .foregroundColor(.green)
                                .cornerRadius(8)
                        }

                        Text("iPhone 15 Pro • iOS 17.4")
                            .font(.headline)
                            .fontWeight(.bold)

                        HStack {
                            MetricBlock(label: "Audited Apps", value: "18")
                            Spacer()
                            MetricBlock(label: "Active Monitoring", value: "Active")
                            Spacer()
                            MetricBlock(label: "High Threats", value: "0")
                        }
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .cornerRadius(16)

                    // Quick Actions
                    HStack(spacing: 12) {
                        NavigationLink(destination: ScannerView()) {
                            HStack {
                                Image(systemName: "magnifyingglass")
                                Text("New Scan")
                                    .fontWeight(.semibold)
                            }
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(Color(red: 13/255, green: 148/255, blue: 136/255))
                            .foregroundColor(.white)
                            .cornerRadius(12)
                        }

                        NavigationLink(destination: ScannerView()) {
                            HStack {
                                Image(systemName: "arrow.up.doc")
                                Text("Upload IPA")
                                    .fontWeight(.semibold)
                            }
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(Color(.tertiarySystemBackground))
                            .cornerRadius(12)
                        }
                    }

                    // Recent Reports
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Recent Security Audits")
                            .font(.subheadline)
                            .fontWeight(.bold)

                        ReportRow(title: "FinSecure Mobile Banking", packageId: "com.finsecure.ios", score: "14.5", verdict: "CLEAN", isClean: true)
                        ReportRow(title: "SmartUtility AdTools", packageId: "com.utility.tools", score: "68.0", verdict: "SUSPICIOUS", isClean: false)
                    }
                }
                .padding()
            }
            .navigationTitle("Sentinel Mobile")
        }
    }
}

struct MetricBlock: View {
    let label: String
    let value: String

    var body: some View {
        VStack(alignment: .leading) {
            Text(value)
                .font(.title3)
                .fontWeight(.bold)
            Text(label)
                .font(.caption2)
                .foregroundColor(.secondary)
        }
    }
}

struct ReportRow: View {
    let title: String
    let packageId: String
    let score: String
    let verdict: String
    let isClean: Bool

    var body: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(title)
                    .font(.footnote)
                    .fontWeight(.semibold)
                Text(packageId)
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 4) {
                Text(verdict)
                    .font(.caption2)
                    .fontWeight(.bold)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(isClean ? Color.green.opacity(0.15) : Color.orange.opacity(0.15))
                    .foregroundColor(isClean ? .green : .orange)
                    .cornerRadius(6)
                Text("Score: \(score)")
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(12)
    }
}
