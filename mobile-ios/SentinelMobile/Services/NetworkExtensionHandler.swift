import Foundation
import NetworkExtension

/// Investigates iOS NetworkExtension capabilities and defines strict boundary contracts.
/// On iOS, inspecting device network traffic requires specialized entitlements:
/// 1. `com.apple.developer.networking.networkextension` (Packet Tunnel Provider or DNS Proxy Provider)
/// 2. Strict Apple App Review approval and MDM/Enterprise distribution approval.
///
/// Boundary Guarantee:
/// Sentinel Mobile never claims unentitled or unrestricted access to other apps' private memory,
/// sandbox containers, or encrypted TLS traffic on iOS.
class NetworkExtensionHandler: ObservableObject {
    @Published var isExtensionInstalled: Bool = false
    @Published var isEntitlementApproved: Bool = false
    @Published var statusDescription: String = "Evaluating iOS NetworkExtension Entitlement"

    init() {
        checkEntitlementStatus()
    }

    func checkEntitlementStatus() {
        // Evaluate entitlement availability
        // If app is not provisioned with packet tunnel entitlement, surface transparent limitation
        #if targetEnvironment(simulator)
        isEntitlementApproved = false
        statusDescription = "iOS Simulator: NetworkExtension hardware tunneling unavailable."
        #else
        NETunnelProviderManager.loadAllFromPreferences { [weak self] managers, error in
            DispatchQueue.main.async {
                if let error = error {
                    self?.isEntitlementApproved = false
                    self?.statusDescription = "NetworkExtension approval pending: \(error.localizedDescription)"
                } else if let managers = managers, !managers.isEmpty {
                    self?.isExtensionInstalled = true
                    self?.isEntitlementApproved = true
                    self?.statusDescription = "Packet Tunnel Provider configured and ready."
                } else {
                    self?.isEntitlementApproved = false
                    self?.statusDescription = "Entitlement required. Static IPA analysis is fully supported."
                }
            }
        }
        #endif
    }
}
