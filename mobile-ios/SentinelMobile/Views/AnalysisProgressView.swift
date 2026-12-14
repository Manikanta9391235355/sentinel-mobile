import SwiftUI

struct AnalysisProgressView: View {
    let scanId: String
    @State private var currentStep = 1
    @State private var navigateToReport = false

    let stages = [
        "File validation & IPA integrity",
        "SHA-256 calculation & checksum index",
        "Info.plist & Mach-O decompilation",
        "Privacy descriptors & ATS exception audit",
        "Network hostname extraction",
        "Dynamic sandbox correlation baseline",
        "Deterministic threat rules & YARA",
        "5-Dimension risk calculation",
        "Evidence-backed report synthesis"
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("ANALYSIS PIPELINE")
                .font(.caption2)
                .fontWeight(.bold)
                .foregroundColor(Color(red: 13/255, green: 148/255, blue: 136/255))

            Text("Multi-Stage Security Audit")
                .font(.title2)
                .fontWeight(.bold)

            ProgressView(value: Double(currentStep), total: 9.0)
                .accentColor(Color(red: 13/255, green: 148/255, blue: 136/255))

            ScrollView {
                VStack(spacing: 10) {
                    ForEach(0..<stages.count, id: \.self) { idx in
                        let stepNum = idx + 1
                        HStack {
                            if stepNum < currentStep {
                                Image(systemName: "checkmark.circle.fill")
                                    .foregroundColor(.green)
                            } else if stepNum == currentStep {
                                ProgressView()
                                    .scaleEffect(0.8)
                            } else {
                                Image(systemName: "circle")
                                    .foregroundColor(.secondary)
                            }
                            Text("Stage \(stepNum): \(stages[idx])")
                                .font(.footnote)
                                .fontWeight(stepNum == currentStep ? .bold : .regular)
                            Spacer()
                        }
                        .padding(10)
                        .background(Color(.secondarySystemBackground))
                        .cornerRadius(8)
                    }
                }
            }

            NavigationLink(
                destination: SecurityReportView(reportId: "ios-report-1"),
                isActive: $navigateToReport
            ) {
                EmptyView()
            }

            Button(action: {
                navigateToReport = true
            }) {
                Text("View Final Assessment")
                    .fontWeight(.bold)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color(red: 13/255, green: 148/255, blue: 136/255))
                    .foregroundColor(.white)
                    .cornerRadius(12)
            }
        }
        .padding()
        .onAppear {
            simulatePipeline()
        }
        .navigationBarBackButtonHidden(true)
    }

    func simulatePipeline() {
        for i in 1...9 {
            DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * 0.3) {
                currentStep = i
            }
        }
    }
}
