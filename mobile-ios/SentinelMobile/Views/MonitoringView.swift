import SwiftUI

struct MonitoringView: View {
    @StateObject private var netExtension = NetworkExtensionHandler()
    @State private var isMonitoringActive = false

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Text("Continuous Telemetry Session")
                        .font(.title2)
                        .fontWeight(.bold)

                    Text("Consent-based background telemetry monitoring. Evaluates socket connections and known malicious host matches.")
                        .font(.footnote)
                        .foregroundColor(.secondary)

                    // Entitlement Boundary Card
                    VStack(alignment: .leading, spacing: 8) {
                        Text("iOS NetworkExtension Status")
                            .font(.caption)
                            .fontWeight(.bold)
                        Text(netExtension.statusDescription)
                            .font(.caption2)
                            .foregroundColor(.secondary)
                        HStack {
                            Image(systemName: netExtension.isEntitlementApproved ? "checkmark.shield.fill" : "exclamationmark.shield")
                                .foregroundColor(netExtension.isEntitlementApproved ? .green : .orange)
                            Text(netExtension.isEntitlementApproved ? "Packet Tunnel Provider Approved" : "MDM / Entitlement Provisioning Required")
                                .font(.caption2)
                                .fontWeight(.semibold)
                        }
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .cornerRadius(12)

                    // Live Sessions Card
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Active Monitoring Session")
                            .font(.subheadline)
                            .fontWeight(.bold)

                        HStack {
                            Text("Target: com.finsecure.ios")
                                .font(.footnote)
                            Spacer()
                            Text("24h Session")
                                .font(.caption2)
                                .fontWeight(.bold)
                                .foregroundColor(Color(red: 13/255, green: 148/255, blue: 136/255))
                        }

                        Button(action: {
                            isMonitoringActive.toggle()
                        }) {
                            Text(isMonitoringActive ? "Pause Monitoring" : "Start 24-Hour Session")
                                .fontWeight(.semibold)
                                .frame(maxWidth: .infinity)
                                .padding()
                                .background(isMonitoringActive ? Color.red : Color(red: 13/255, green: 148/255, blue: 136/255))
                                .foregroundColor(.white)
                                .cornerRadius(12)
                        }
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .cornerRadius(14)
                }
                .padding()
            }
            .navigationTitle("Behaviour Monitor")
        }
    }
}
