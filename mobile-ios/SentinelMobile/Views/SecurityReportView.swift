import SwiftUI

struct SecurityReportView: View {
    let reportId: String

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                // Risk Score Gauge
                VStack(spacing: 8) {
                    HStack {
                        VStack(alignment: .leading) {
                            Text("Overall Risk Score")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            Text("14.5")
                                .font(.system(size: 40, weight: .bold))
                                .foregroundColor(.green)
                            Text("Low Risk • Clean Verdict")
                                .font(.caption2)
                                .foregroundColor(.green)
                        }
                        Spacer()
                        Text("VERDICT: CLEAN")
                            .font(.caption)
                            .fontWeight(.bold)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 6)
                            .background(Color.green.opacity(0.15))
                            .foregroundColor(.green)
                            .cornerRadius(8)
                    }

                    Divider()

                    HStack {
                        DimensionPill(name: "Static", score: "10")
                        Spacer()
                        DimensionPill(name: "Runtime", score: "15")
                        Spacer()
                        DimensionPill(name: "Network", score: "10")
                        Spacer()
                        DimensionPill(name: "Data", score: "20")
                        Spacer()
                        DimensionPill(name: "Reputation", score: "5")
                    }
                }
                .padding()
                .background(Color(.secondarySystemBackground))
                .cornerRadius(16)

                // Executive Summary
                VStack(alignment: .leading, spacing: 6) {
                    Text("Executive Summary")
                        .font(.headline)
                        .fontWeight(.bold)
                    Text("Sentinel Mobile conducted a deep static decompilation of the iOS application package. Analysis confirmed strict adherence to Apple App Transport Security (ATS) with no NSAllowsArbitraryLoads overrides. Cryptographic code signing entitlements are properly aligned to production distribution.")
                        .font(.footnote)
                        .foregroundColor(.secondary)
                }
                .padding()
                .background(Color(.secondarySystemBackground))
                .cornerRadius(12)

                // Findings
                VStack(alignment: .leading, spacing: 8) {
                    Text("Confirmed Observations")
                        .font(.headline)
                        .fontWeight(.bold)

                    FindingCardView(
                        title: "App Transport Security Enforced",
                        severity: "INFO",
                        description: "Info.plist enforces HTTPS with forward secrecy (no insecure HTTP exemptions)."
                    )
                    FindingCardView(
                        title: "Valid Distribution Provisioning",
                        severity: "INFO",
                        description: "Embedded mobileprovision matches registered App ID and Team ID."
                    )
                }

                // PDF Export
                Button(action: {
                    // Export PDF
                }) {
                    HStack {
                        Image(systemName: "doc.richtext")
                        Text("Export Official PDF Report")
                    }
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color(red: 13/255, green: 148/255, blue: 136/255))
                    .foregroundColor(.white)
                    .cornerRadius(12)
                }
            }
            .padding()
        }
        .navigationTitle("Security Report")
    }
}

struct DimensionPill: View {
    let name: String
    let score: String

    var body: some View {
        VStack {
            Text(score)
                .font(.footnote)
                .fontWeight(.bold)
            Text(name)
                .font(.caption2)
                .foregroundColor(.secondary)
        }
    }
}

struct FindingCardView: View {
    let title: String
    let severity: String
    let description: String

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(title)
                    .font(.footnote)
                    .fontWeight(.semibold)
                Spacer()
                Text(severity)
                    .font(.caption2)
                    .fontWeight(.bold)
                    .foregroundColor(.green)
            }
            Text(description)
                .font(.caption2)
                .foregroundColor(.secondary)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(10)
    }
}
