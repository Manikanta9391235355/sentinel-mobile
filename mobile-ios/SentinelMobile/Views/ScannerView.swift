import SwiftUI

struct ScannerView: View {
    @State private var scanDuration = "Instant Scan"
    @State private var isNavigatingToProgress = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Select iOS Target or Upload IPA")
                    .font(.title2)
                    .fontWeight(.bold)

                Text("Audit iOS binaries. Static decompilation extracts Info.plist privacy descriptions, entitlements, App Transport Security (ATS) exceptions, and embedded Mach-O strings.")
                    .font(.footnote)
                    .foregroundColor(.secondary)

                // Capabilities disclaimer card
                VStack(alignment: .leading, spacing: 6) {
                    Text("iOS Platform Capabilities Notice")
                        .font(.caption)
                        .fontWeight(.bold)
                    Text("• Static IPA decompressor audits CFBundleIdentifier, ATS, and Mach-O strings.")
                    Text("• Live runtime socket telemetry requires Apple-approved NetworkExtension entitlements.")
                }
                .font(.caption2)
                .padding()
                .background(Color(.secondarySystemBackground))
                .cornerRadius(12)

                // Duration Selector
                Picker("Scan Mode", selection: $scanDuration) {
                    Text("Instant Scan").tag("Instant Scan")
                    Text("24h Session").tag("24h Session")
                    Text("72h Session").tag("72h Session")
                }
                .pickerStyle(SegmentedPickerStyle())

                // Sample IPA uploads list
                Text("Available Targets")
                    .font(.subheadline)
                    .fontWeight(.bold)

                TargetIPARow(name: "FinSecure Banking.ipa", bundle: "com.finsecure.ios", size: "28.4 MB")
                TargetIPARow(name: "SignalMessenger.ipa", bundle: "org.thoughtcrime.securesms", size: "44.1 MB")
                TargetIPARow(name: "UtilityFlash.ipa", bundle: "com.utility.tools", size: "12.8 MB")

                NavigationLink(
                    destination: AnalysisProgressView(scanId: "sample-scan-ios"),
                    isActive: $isNavigatingToProgress
                ) {
                    EmptyView()
                }

                Button(action: {
                    isNavigatingToProgress = true
                }) {
                    HStack {
                        Image(systemName: "play.fill")
                        Text("Start Static Security Analysis")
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
        .navigationTitle("Application Scanner")
    }
}

struct TargetIPARow: View {
    let name: String
    let bundle: String
    let size: String

    var body: some View {
        HStack {
            VStack(alignment: .leading, spacing: 3) {
                Text(name)
                    .font(.footnote)
                    .fontWeight(.semibold)
                Text(bundle)
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
            Spacer()
            Text(size)
                .font(.caption2)
                .foregroundColor(.secondary)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(10)
    }
}
