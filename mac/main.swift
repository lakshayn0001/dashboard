import Cocoa
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate {
    private let preferredPort = 8765
    private var window: NSWindow?
    private var webView: WKWebView?
    private var server: Process?
    private var serverLog: FileHandle?
    private var ownsServer = false
    private var port = 8765
    private var statusItem: NSStatusItem?

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        installMainMenu()
        installStatusItem()
        let root = dashboardRoot()
        guard FileManager.default.fileExists(atPath: root + "/index.html") else {
            fail("The dashboard folder is missing.", detail: root)
            return
        }
        do {
            port = try startServer(root: root)
        } catch {
            fail("The local page did not start.", detail: error.localizedDescription)
            return
        }
        writePortFile()
        makeWindow()
        loadDashboard()
        showWindow()
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        showWindow()
        return true
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        false
    }

    func applicationWillTerminate(_ notification: Notification) {
        guard ownsServer, let server else { return }
        if server.isRunning { server.terminate() }
    }

    private func dashboardRoot() -> String {
        if let url = Bundle.main.url(forResource: "dashboard", withExtension: "path"),
           let text = try? String(contentsOf: url, encoding: .utf8) {
            let path = text.trimmingCharacters(in: .whitespacesAndNewlines)
            if FileManager.default.fileExists(atPath: path + "/index.html") { return path }
        }
        return "/Users/lakshay/Developer/Projects/dashboard"
    }

    private func installMainMenu() {
        let main = NSMenu()
        let appItem = NSMenuItem()
        main.addItem(appItem)
        let appMenu = NSMenu()
        appMenu.addItem(NSMenuItem(title: "Quit Daily Cockpit", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        appItem.submenu = appMenu
        NSApp.mainMenu = main
    }

    private func installStatusItem() {
        let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let image = NSImage(systemSymbolName: "calendar", accessibilityDescription: "Daily Cockpit") {
            image.isTemplate = true
            item.button?.image = image
        }
        item.button?.toolTip = "Daily Cockpit"
        let menu = NSMenu()
        let open = NSMenuItem(title: "Open Daily Cockpit", action: #selector(showWindow), keyEquivalent: "")
        open.target = self
        menu.addItem(open)
        let chrome = NSMenuItem(title: "Open in Chrome", action: #selector(openInChrome), keyEquivalent: "")
        chrome.target = self
        menu.addItem(chrome)
        menu.addItem(.separator())
        let quit = NSMenuItem(title: "Quit Daily Cockpit", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "")
        quit.target = NSApp
        menu.addItem(quit)
        item.menu = menu
        statusItem = item
    }

    private func startServer(root: String) throws -> Int {
        for candidate in preferredPort..<(preferredPort + 11) {
            if probe(candidate) {
                ownsServer = false
                return candidate
            }
            let process = try launchServer(port: candidate, root: root)
            server = process
            if waitReady(candidate, process: process) {
                ownsServer = true
                return candidate
            }
            if process.isRunning { process.terminate() }
            server = nil
        }
        throw CocoaError(.coderReadCorrupt)
    }

    private func launchServer(port: Int, root: String) throws -> Process {
        let logURL = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Logs/DailyCockpit-server.log")
        let directory = logURL.deletingLastPathComponent()
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        if !FileManager.default.fileExists(atPath: logURL.path) {
            FileManager.default.createFile(atPath: logURL.path, contents: nil)
        }
        let handle = try FileHandle(forWritingTo: logURL)
        try handle.seekToEnd()
        serverLog = handle
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
        process.arguments = ["-m", "http.server", String(port), "--bind", "127.0.0.1"]
        process.currentDirectoryURL = URL(fileURLWithPath: root, isDirectory: true)
        process.standardOutput = handle
        process.standardError = handle
        try process.run()
        return process
    }

    private func probe(_ port: Int) -> Bool {
        guard let url = URL(string: "http://127.0.0.1:\(port)/assets/js/day-calendar.js") else { return false }
        guard let data = try? Data(contentsOf: url),
              let text = String(data: data, encoding: .utf8) else { return false }
        return text.contains("function paintTimers")
    }

    private func waitReady(_ port: Int, process: Process) -> Bool {
        let deadline = Date().addingTimeInterval(5)
        while Date() < deadline {
            if probe(port) { return true }
            if !process.isRunning { return false }
            RunLoop.current.run(until: Date().addingTimeInterval(0.1))
        }
        return false
    }

    private func writePortFile() {
        let folder = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Application Support/Daily Cockpit")
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try? String(port).write(to: folder.appendingPathComponent("port"), atomically: true, encoding: .utf8)
    }

    private func makeWindow() {
        let web = WKWebView(frame: .zero)
        web.navigationDelegate = self
        web.allowsBackForwardNavigationGestures = true
        let win = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1280, height: 840),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        win.title = "Daily Cockpit"
        win.minSize = NSSize(width: 960, height: 640)
        win.isReleasedWhenClosed = false
        win.delegate = self
        win.contentView = web
        win.center()
        window = win
        webView = web
    }

    private func loadDashboard() {
        guard let url = URL(string: "http://127.0.0.1:\(port)/index.html#section-calendar") else { return }
        webView?.load(URLRequest(url: url))
    }

    @objc private func showWindow() {
        window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    @objc private func openInChrome() {
        guard let url = URL(string: "http://127.0.0.1:\(port)/index.html#section-calendar") else { return }
        NSWorkspace.shared.open(url)
    }

    private func staysInside(_ url: URL) -> Bool {
        if url.scheme == "about" { return true }
        let host = url.host ?? ""
        return host == "127.0.0.1" || host == "localhost"
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if navigationAction.navigationType == .linkActivated,
           let url = navigationAction.request.url,
           !staysInside(url) {
            NSWorkspace.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        guard let url = navigationAction.request.url else { return nil }
        if staysInside(url) {
            webView.load(URLRequest(url: url))
        } else {
            NSWorkspace.shared.open(url)
        }
        return nil
    }

    private func fail(_ message: String, detail: String) {
        let alert = NSAlert()
        alert.messageText = message
        alert.informativeText = detail
        alert.runModal()
        NSApp.terminate(nil)
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
