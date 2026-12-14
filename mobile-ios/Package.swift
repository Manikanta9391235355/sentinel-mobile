// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "SentinelMobile",
    platforms: [
        .iOS(.v16)
    ],
    products: [
        .library(
            name: "SentinelMobile",
            targets: ["SentinelMobile"]
        )
    ],
    targets: [
        .target(
            name: "SentinelMobile",
            dependencies: [],
            path: "SentinelMobile"
        )
    ]
)
