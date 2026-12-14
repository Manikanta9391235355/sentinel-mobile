import SwiftUI

@main
struct SentinelMobileApp: App {
    @StateObject private var authState = AuthViewModel()

    var body: some Scene {
        WindowGroup {
            if authState.isAuthenticated {
                MainTabView()
                    .environmentObject(authState)
            } else {
                OnboardingView()
                    .environmentObject(authState)
            }
        }
    }
}

struct MainTabView: View {
    var body: some View {
        TabView {
            DashboardView()
                .tabItem {
                    Label("Dashboard", systemImage: "shield.fill")
                }
            
            ScannerView()
                .tabItem {
                    Label("Scanner", systemImage: "magnifyingglass")
                }
            
            MonitoringView()
                .tabItem {
                    Label("Monitor", systemImage: "waveform.path.ecg")
                }
            
            AlertsView()
                .tabItem {
                    Label("Alerts", systemImage: "bell.fill")
                }
            
            SettingsView()
                .tabItem {
                    Label("Settings", systemImage: "gearshape.fill")
                }
        }
        .accentColor(Color(red: 13/255, green: 148/255, blue: 136/255)) // Sentinel Teal
    }
}
