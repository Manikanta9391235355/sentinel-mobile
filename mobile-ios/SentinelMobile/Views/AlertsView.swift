import SwiftUI

struct AlertsView: View {
    var body: some View {
        NavigationView {
            List {
                Section(header: Text("Critical & High Priority")) {
                    AlertListRow(
                        title: "Insecure Cleartext Exception",
                        severity: "HIGH",
                        app: "com.utility.tools",
                        time: "2 hours ago",
                        desc: "Discovered NSAllowsArbitraryLoads=YES in target application Info.plist."
                    )
                }
                Section(header: Text("Informational")) {
                    AlertListRow(
                        title: "Threat Indicator DB Updated",
                        severity: "INFO",
                        app: "Sentinel Mobile",
                        time: "1 day ago",
                        desc: "Synchronized latest YARA and mobile C2 IOC signatures."
                    )
                }
            }
            .navigationTitle("Alerts")
        }
    }
}

struct AlertListRow: View {
    let title: String
    let severity: String
    let app: String
    let time: String
    let desc: String

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(app)
                    .font(.caption2)
                    .fontWeight(.bold)
                    .foregroundColor(Color(red: 13/255, green: 148/255, blue: 136/255))
                Spacer()
                Text(time)
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
            Text(title)
                .font(.footnote)
                .fontWeight(.bold)
            Text(desc)
                .font(.caption2)
                .foregroundColor(.secondary)
        }
        .padding(.vertical, 4)
    }
}
