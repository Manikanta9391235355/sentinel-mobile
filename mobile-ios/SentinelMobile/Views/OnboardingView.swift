import SwiftUI

struct OnboardingView: View {
    @EnvironmentObject var auth: AuthViewModel
    @State private var email = "analyst@sentinel.org"
    @State private var password = "SentinelSecure2026!"
    @State private var consentGranted = false

    var body: some View {
        VStack(spacing: 20) {
            Spacer()
            
            Text("SENTINEL MOBILE")
                .font(.caption)
                .fontWeight(.bold)
                .foregroundColor(Color(red: 13/255, green: 148/255, blue: 136/255))
                .tracking(2)

            Text("AI Security Console")
                .font(.largeTitle)
                .fontWeight(.bold)

            Text("Evidence-backed mobile security auditing. Do not simply trust safety badges; review verifiable static decompilation and network observations.")
                .font(.subheadline)
                .multilineTextAlignment(.center)
                .foregroundColor(.secondary)
                .padding(.horizontal)

            VStack(alignment: .leading, spacing: 8) {
                Text("Transparency & Platform Boundaries")
                    .font(.footnote)
                    .fontWeight(.semibold)
                Text("• Support for iOS IPA static decompilation")
                Text("• Strict ATS and entitlement analysis")
                Text("• Zero unmonitored interception of encrypted HTTPS")
            }
            .font(.caption)
            .padding()
            .background(Color(.secondarySystemBackground))
            .cornerRadius(12)
            .padding(.horizontal)

            VStack(spacing: 12) {
                TextField("Email", text: $email)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
                    .autocapitalization(.none)

                SecureField("Password", text: $password)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
            }
            .padding(.horizontal)

            Toggle(isOn: $consentGranted) {
                Text("I consent to security audits and telemetry verification.")
                    .font(.caption2)
            }
            .padding(.horizontal)

            Button(action: {
                auth.login(email: email, pass: password)
            }) {
                Text("Enter Security Console")
                    .fontWeight(.bold)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(consentGranted ? Color(red: 13/255, green: 148/255, blue: 136/255) : Color.gray)
                    .foregroundColor(.white)
                    .cornerRadius(12)
            }
            .disabled(!consentGranted)
            .padding(.horizontal)

            Spacer()
        }
        .padding()
    }
}
