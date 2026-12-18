import SwiftUI

@main
struct BaymaxApp: App {
    init() {
        let defaults = UserDefaults.standard
        if defaults.string(forKey: "lastDefaultServerURL") != defaultServerURL {
            defaults.set(defaultServerURL, forKey: "serverURL")
            defaults.set(defaultServerURL, forKey: "lastDefaultServerURL")
        }
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
