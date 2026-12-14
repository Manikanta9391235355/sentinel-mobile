package com.sentinelmobile.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavHostController
import androidx.navigation.compose.*
import com.sentinelmobile.ui.screens.*

sealed class Screen(val route: String, val title: String, val icon: ImageVector? = null) {
    object Onboarding : Screen("onboarding", "Welcome")
    object Home : Screen("home", "Dashboard", Icons.Default.Shield)
    object Scanner : Screen("scanner", "Scanner", Icons.Default.Search)
    object Progress : Screen("progress/{scanId}", "Analysis") {
        fun createRoute(scanId: String) = "progress/$scanId"
    }
    object AppDetails : Screen("app_details/{assetId}", "Details") {
        fun createRoute(assetId: String) = "app_details/$assetId"
    }
    object Monitoring : Screen("monitoring", "Monitor", Icons.Default.Visibility)
    object Report : Screen("report/{reportId}", "Report") {
        fun createRoute(reportId: String) = "report/$reportId"
    }
    object Alerts : Screen("alerts", "Alerts", Icons.Default.Notifications)
    object History : Screen("history", "History", Icons.Default.History)
    object Settings : Screen("settings", "Settings", Icons.Default.Settings)
}

val BottomNavItems = listOf(
    Screen.Home,
    Screen.Scanner,
    Screen.Monitoring,
    Screen.Alerts,
    Screen.Settings
)

@Composable
fun SentinelNavHost(navController: NavHostController = rememberNavController()) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    Scaffold(
        bottomBar = {
            if (currentRoute in BottomNavItems.map { it.route }) {
                NavigationBar {
                    BottomNavItems.forEach { screen ->
                        NavigationBarItem(
                            icon = { Icon(screen.icon!!, contentDescription = screen.title) },
                            label = { Text(screen.title) },
                            selected = currentRoute == screen.route,
                            onClick = {
                                if (currentRoute != screen.route) {
                                    navController.navigate(screen.route) {
                                        popUpTo(Screen.Home.route) { saveState = true }
                                        launchSingleTop = true
                                        restoreState = true
                                    }
                                }
                            }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = Screen.Home.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(Screen.Onboarding.route) {
                OnboardingScreen(onFinish = { navController.navigate(Screen.Home.route) })
            }
            composable(Screen.Home.route) {
                HomeScreen(
                    onNavigateToScanner = { navController.navigate(Screen.Scanner.route) },
                    onNavigateToReport = { reportId -> navController.navigate(Screen.Report.createRoute(reportId)) },
                    onNavigateToAlerts = { navController.navigate(Screen.Alerts.route) }
                )
            }
            composable(Screen.Scanner.route) {
                ScannerScreen(
                    onScanStarted = { scanId -> navController.navigate(Screen.Progress.createRoute(scanId)) }
                )
            }
            composable(Screen.Progress.route) { backStackEntry ->
                val scanId = backStackEntry.arguments?.getString("scanId") ?: ""
                AnalysisProgressScreen(
                    scanId = scanId,
                    onReportReady = { reportId -> navController.navigate(Screen.Report.createRoute(reportId)) }
                )
            }
            composable(Screen.Monitoring.route) {
                MonitoringScreen()
            }
            composable(Screen.Report.route) { backStackEntry ->
                val reportId = backStackEntry.arguments?.getString("reportId") ?: ""
                ReportScreen(
                    reportId = reportId,
                    onBack = { navController.popBackStack() },
                    onViewDetails = { assetId -> navController.navigate(Screen.AppDetails.createRoute(assetId)) }
                )
            }
            composable(Screen.AppDetails.route) { backStackEntry ->
                val assetId = backStackEntry.arguments?.getString("assetId") ?: ""
                AppDetailsScreen(assetId = assetId)
            }
            composable(Screen.Alerts.route) {
                AlertsScreen()
            }
            composable(Screen.History.route) {
                HistoryScreen(
                    onOpenReport = { reportId -> navController.navigate(Screen.Report.createRoute(reportId)) }
                )
            }
            composable(Screen.Settings.route) {
                SettingsScreen(
                    onNavigateToHistory = { navController.navigate(Screen.History.route) },
                    onLogout = { navController.navigate(Screen.Onboarding.route) }
                )
            }
        }
    }
}
