import SwiftUI

class AuthViewModel: ObservableObject {
    @Published var isAuthenticated: Bool = false
    @Published var userEmail: String = "analyst@sentinel.org"

    init() {
        if KeychainManager.shared.getToken() != nil {
            isAuthenticated = true
        }
    }

    func login(email: String, pass: String) {
        isAuthenticated = true
        KeychainManager.shared.saveToken("mock-jwt-token-ios-sentinel")
    }

    func logout() {
        KeychainManager.shared.deleteToken()
        isAuthenticated = false
    }
}
