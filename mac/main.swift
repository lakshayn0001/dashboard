import Cocoa
import UserNotifications
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKScriptMessageHandler {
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
        refreshAlerts(promptIfNeeded: true)
    }

    func applicationDidBecomeActive(_ notification: Notification) {
        refreshAlerts(promptIfNeeded: false)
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
        let alerts = NSMenuItem(title: "Turn on alerts", action: #selector(enableAlerts), keyEquivalent: "")
        alerts.target = self
        menu.addItem(alerts)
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
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "cockpit")
        let web = WKWebView(frame: .zero, configuration: config)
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

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        refreshAlerts(promptIfNeeded: true)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "cockpit" else { return }
        let body = message.body as? [String: Any]
        let type = body?["type"] as? String ?? ""
        if type == "enable-notifications" || type == "unblock-notifications" {
            refreshAlerts(promptIfNeeded: true, openSettingsIfBlocked: true)
            return
        }
        if type == "schedule-pending" {
            let rows = body?["pending"] as? [[String: Any]] ?? []
            postedPending = rows.compactMap { item in
                guard let id = item["id"] as? String,
                      let title = item["title"] as? String,
                      let date = item["date"] as? String else { return nil }
                return PendingApply(id: id, title: title, date: date)
            }
            postedDone = Set(body?["done"] as? [String] ?? [])
            pendingFromPage = true
            rebuildAlerts()
            return
        }
        if type == "schedule-ielts" {
            let rows = body?["sessions"] as? [[String: Any]] ?? []
            postedIelts = rows.compactMap { item in
                guard let id = item["id"] as? String,
                      let title = item["title"] as? String,
                      let date = item["date"] as? String else { return nil }
                return IeltsSession(id: id, title: title, date: date)
            }
            ieltsDone = Set(body?["done"] as? [String] ?? [])
            ieltsFromPage = true
            rebuildAlerts()
        }
    }

    private struct IeltsSession {
        let id: String
        let title: String
        let date: String
    }

    private var postedIelts: [IeltsSession] = []
    private var ieltsDone = Set<String>()
    private var ieltsFromPage = false

    private struct PendingApply {
        let id: String
        let title: String
        let date: String
    }

    private var postedPending: [PendingApply] = []
    private var postedDone = Set<String>()
    private var pendingFromPage = false
    private var rebuildGeneration = 0

    @objc private func enableAlerts() {
        refreshAlerts(promptIfNeeded: true, openSettingsIfBlocked: true)
    }

    private func refreshAlerts(promptIfNeeded: Bool, openSettingsIfBlocked: Bool = false) {
        let center = UNUserNotificationCenter.current()
        center.getNotificationSettings { settings in
            DispatchQueue.main.async {
                switch settings.authorizationStatus {
                case .authorized, .provisional:
                    self.pushAlertStatus("granted")
                    self.rebuildAlerts()
                case .denied:
                    self.pushAlertStatus("denied")
                    if openSettingsIfBlocked { self.openNotificationSettings() }
                case .notDetermined:
                    self.pushAlertStatus("default")
                    if promptIfNeeded {
                        center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
                            DispatchQueue.main.async {
                                self.pushAlertStatus(granted ? "granted" : "denied")
                                if granted {
                                    self.rebuildAlerts()
                                } else if openSettingsIfBlocked {
                                    self.openNotificationSettings()
                                }
                            }
                        }
                    }
                @unknown default:
                    self.pushAlertStatus("default")
                }
            }
        }
    }

    private func pushAlertStatus(_ status: String) {
        let js = "window.__cockpitNotificationResult && window.__cockpitNotificationResult('\(status)')"
        webView?.evaluateJavaScript(js, completionHandler: nil)
        let folder = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Application Support/Daily Cockpit")
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        try? status.write(to: folder.appendingPathComponent("alert-status.txt"), atomically: true, encoding: .utf8)
    }

    private func openNotificationSettings() {
        let urls = [
            "x-apple.systempreferences:com.apple.Notifications-Settings.extension?id=com.lakshaynagpal.dailycockpit",
            "x-apple.systempreferences:com.apple.Notifications-Settings.extension"
        ]
        for raw in urls {
            if let url = URL(string: raw), NSWorkspace.shared.open(url) { return }
        }
    }

    private func rebuildAlerts() {
        rebuildGeneration += 1
        let generation = rebuildGeneration
        let root = dashboardRoot()
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { pending in
            if generation != self.rebuildGeneration { return }
            let old = pending.map(\.identifier).filter { $0.hasPrefix("cockpit-") }
            center.removePendingNotificationRequests(withIdentifiers: old)
            var requests: [UNNotificationRequest] = []
            requests.append(contentsOf: self.monthBeforeReminders(root: root))
            requests.append(contentsOf: self.focusReminders(root: root))
            if self.pendingFromPage {
                requests.append(contentsOf: self.pendingDigests())
            }
            requests.append(contentsOf: self.blockReminders(root: root))
            requests.append(contentsOf: self.ieltsReminders(root: root))
            let kept = Array(requests.prefix(64))
            for request in kept {
                center.add(request, withCompletionHandler: nil)
            }
            self.logLine("scheduled \(kept.count) alerts")
        }
    }

    private func monthBeforeReminders(root: String) -> [UNNotificationRequest] {
        let url = URL(fileURLWithPath: root).appendingPathComponent("data/my_tasks.json")
        guard let data = try? Data(contentsOf: url),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return [] }
        var rows: [(date: String, id: String, title: String)] = []
        for (key, value) in obj {
            if key.hasPrefix("_") { continue }
            guard let items = value as? [[String: Any]] else { continue }
            for item in items {
                let title = item["title"] as? String ?? ""
                let kind = item["kind"] as? String ?? ""
                guard self.isApply(title: title, kind: kind) else { continue }
                let id = (item["id"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? title
                rows.append((key, id, title))
            }
        }
        rows.sort { $0.date == $1.date ? $0.title < $1.title : $0.date < $1.date }
        let now = Date()
        var requests: [UNNotificationRequest] = []
        for row in rows {
            if self.postedDone.contains("\(row.date)|\(row.id)") { continue }
            guard let notice = self.monthBefore(row.date),
                  let at = self.istDate(notice, hour: 9, minute: 0),
                  at > now else { continue }
            requests.append(self.makeRequest(
                id: "cockpit-month-\(row.date)-\(self.slug(row.id))",
                title: "One month left to apply",
                body: row.title,
                at: at
            ))
        }
        return requests
    }

    private func pendingDigests() -> [UNNotificationRequest] {
        let rows = postedPending.filter { !postedDone.contains("\($0.date)|\($0.id)") }
        if rows.isEmpty { return [] }
        let names = rows.map(\.title)
        let shown = names.prefix(4).joined(separator: "; ")
        let extra = names.count > 4 ? " +\(names.count - 4) more" : ""
        let body = String((shown + extra).prefix(180))
        let now = Date()
        var requests: [UNNotificationRequest] = []
        for day in self.upcomingMornings(count: 7) {
            guard let at = self.istDate(day, hour: 9, minute: 0), at > now else { continue }
            requests.append(self.makeRequest(
                id: "cockpit-pending-\(day)",
                title: "Pending applications",
                body: body,
                at: at
            ))
        }
        return requests
    }

    private func focusReminders(root: String) -> [UNNotificationRequest] {
        let sessions = self.ieltsSessions(root: root)
        let now = Date()
        var requests: [UNNotificationRequest] = []
        for day in self.upcomingSlots(hour: 7, minute: 30, count: 7) {
            if day < "2026-12-17" || day > "2027-01-31" { continue }
            let paper = sessions.first { $0.date == day }
            let body: String
            if let paper {
                body = "dMAT booklet, \(paper.title), then one AI-103 module."
            } else if day < "2026-12-18" {
                body = "dMAT booklet, IELTS studio, then one AI-103 module."
            } else {
                body = "dMAT booklet, IELTS review, then one AI-103 module."
            }
            guard let at = self.istDate(day, hour: 7, minute: 30), at > now else { continue }
            requests.append(self.makeRequest(
                id: "cockpit-focus-\(day)",
                title: "Prep today: dMAT, IELTS, AI-103",
                body: String(body.prefix(180)),
                at: at
            ))
        }
        return requests
    }

    private func upcomingSlots(hour: Int, minute: Int, count: Int) -> [String] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Asia/Kolkata") ?? TimeZone(secondsFromGMT: 19800) ?? .current
        let now = Date()
        var days: [String] = []
        for offset in 0..<14 {
            guard let day = calendar.date(byAdding: .day, value: offset, to: now) else { continue }
            let text = self.istDay(day)
            guard let at = self.istDate(text, hour: hour, minute: minute), at > now else { continue }
            days.append(text)
            if days.count == count { break }
        }
        return days
    }

    private func upcomingMornings(count: Int) -> [String] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Asia/Kolkata") ?? TimeZone(secondsFromGMT: 19800) ?? .current
        let now = Date()
        var days: [String] = []
        for offset in 0..<14 {
            guard let day = calendar.date(byAdding: .day, value: offset, to: now) else { continue }
            let text = self.istDay(day)
            guard let at = self.istDate(text, hour: 9, minute: 0), at > now else { continue }
            days.append(text)
            if days.count == count { break }
        }
        return days
    }

    private func monthBefore(_ day: String) -> String? {
        let bits = day.split(separator: "-")
        guard bits.count == 3, let year = Int(bits[0]), let month = Int(bits[1]), let date = Int(bits[2]) else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Asia/Kolkata") ?? TimeZone(secondsFromGMT: 19800) ?? .current
        var shifted = DateComponents()
        shifted.year = month == 1 ? year - 1 : year
        shifted.month = month == 1 ? 12 : month - 1
        shifted.day = 1
        guard let first = calendar.date(from: shifted),
              let length = calendar.range(of: .day, in: .month, for: first)?.count else { return nil }
        return String(format: "%04d-%02d-%02d", shifted.year ?? year, shifted.month ?? month, min(date, length))
    }

    private func ieltsReminders(root: String) -> [UNNotificationRequest] {
        let sessions = self.ieltsSessions(root: root).filter { !self.ieltsDone.contains($0.id) }.sorted { $0.date < $1.date }
        if sessions.isEmpty { return [] }
        let now = Date()
        var requests: [UNNotificationRequest] = []
        var counted = 0
        for session in sessions {
            var kept = false
            if let eve = self.istDate(session.date, hour: 18, minute: 0, dayOffset: -1), eve > now {
                requests.append(self.makeRequest(
                    id: "cockpit-ielts-eve-\(session.id)",
                    title: "IELTS practice tomorrow",
                    body: session.title,
                    at: eve
                ))
                kept = true
            }
            if let morning = self.istDate(session.date, hour: 7, minute: 0), morning > now {
                requests.append(self.makeRequest(
                    id: "cockpit-ielts-day-\(session.id)",
                    title: "IELTS practice today",
                    body: session.title,
                    at: morning
                ))
                kept = true
            }
            if kept { counted += 1 }
            if counted >= 7 { break }
        }
        for day in self.upcomingEvenings(count: 7) {
            let due = sessions.filter { $0.date <= day }
            if due.isEmpty { continue }
            guard let at = self.istDate(day, hour: 19, minute: 0), at > now else { continue }
            let names = due.map(\.title)
            let shown = names.prefix(4).joined(separator: "; ")
            let extra = names.count > 4 ? " +\(names.count - 4) more" : ""
            requests.append(self.makeRequest(
                id: "cockpit-ielts-open-\(day)",
                title: "IELTS practice still open",
                body: String((shown + extra).prefix(180)),
                at: at
            ))
        }
        return requests
    }

    private func ieltsSessions(root: String) -> [IeltsSession] {
        if ieltsFromPage { return postedIelts }
        let url = URL(fileURLWithPath: root).appendingPathComponent("data/ielts/plan.json")
        guard let data = try? Data(contentsOf: url),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let rows = obj["sessions"] as? [[String: Any]] else { return [] }
        return rows.compactMap { item in
            guard let id = item["id"] as? String,
                  let title = item["title"] as? String,
                  let date = item["date"] as? String else { return nil }
            return IeltsSession(id: id, title: title, date: date)
        }
    }

    private func upcomingEvenings(count: Int) -> [String] {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Asia/Kolkata") ?? TimeZone(secondsFromGMT: 19800) ?? .current
        let now = Date()
        var days: [String] = []
        for offset in 0..<14 {
            guard let day = calendar.date(byAdding: .day, value: offset, to: now) else { continue }
            let text = self.istDay(day)
            guard let at = self.istDate(text, hour: 19, minute: 0), at > now else { continue }
            days.append(text)
            if days.count == count { break }
        }
        return days
    }

    private func blockReminders(root: String) -> [UNNotificationRequest] {
        let url = URL(fileURLWithPath: root).appendingPathComponent("data/daily_plan.json")
        guard let data = try? Data(contentsOf: url),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let date = obj["date"] as? String,
              let blocks = obj["blocks"] as? [[String: Any]] else { return [] }
        let today = self.istToday()
        if date != today { return [] }
        var requests: [UNNotificationRequest] = []
        let now = Date()
        for block in blocks {
            guard let id = block["id"] as? String,
                  let title = block["title"] as? String,
                  let start = block["start"] as? String else { continue }
            let parts = start.split(separator: ":")
            guard parts.count >= 2, let hour = Int(parts[0]), let minute = Int(parts[1]) else { continue }
            let lead = block["notify_before_min"] as? Int ?? 10
            if let leadAt = self.istDate(date, hour: hour, minute: minute, minuteOffset: -lead), leadAt > now {
                requests.append(self.makeRequest(id: "cockpit-block-lead-\(date)-\(id)", title: "Starting soon", body: title, at: leadAt))
            }
            if let startAt = self.istDate(date, hour: hour, minute: minute), startAt > now {
                requests.append(self.makeRequest(id: "cockpit-block-start-\(date)-\(id)", title: "Start now", body: title, at: startAt))
            }
        }
        return requests
    }

    private func isApply(title: String, kind: String) -> Bool {
        if title.range(of: "checkpoint|milestone|prelims|mains begins|notification|scores due|recommended file|book the gre", options: [.regularExpression, .caseInsensitive]) != nil {
            return false
        }
        if kind == "Application" { return true }
        return title.range(of: "apply|application|registration closes|last date", options: [.regularExpression, .caseInsensitive]) != nil
    }

    private func istToday() -> String {
        istDay(Date())
    }

    private func istDay(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = TimeZone(identifier: "Asia/Kolkata")
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: date)
    }

    private func istDate(_ day: String, hour: Int, minute: Int, dayOffset: Int = 0, minuteOffset: Int = 0) -> Date? {
        let bits = day.split(separator: "-")
        guard bits.count == 3, let year = Int(bits[0]), let month = Int(bits[1]), let date = Int(bits[2]) else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Asia/Kolkata") ?? TimeZone(secondsFromGMT: 19800) ?? .current
        var parts = DateComponents()
        parts.calendar = calendar
        parts.timeZone = calendar.timeZone
        parts.year = year
        parts.month = month
        parts.day = date
        parts.hour = hour
        parts.minute = minute
        guard let base = calendar.date(from: parts) else { return nil }
        return calendar.date(byAdding: DateComponents(day: dayOffset, minute: minuteOffset), to: base)
    }

    private func makeRequest(id: String, title: String, body: String, at date: Date) -> UNNotificationRequest {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(date.timeIntervalSinceNow, 1), repeats: false)
        return UNNotificationRequest(identifier: String(id.prefix(120)), content: content, trigger: trigger)
    }

    private func slug(_ title: String) -> String {
        let cleaned = title.lowercased().unicodeScalars.filter { CharacterSet.alphanumerics.contains($0) }
        let text = String(String.UnicodeScalarView(cleaned))
        return String(text.prefix(24))
    }

    private func logLine(_ text: String) {
        let url = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Logs/DailyCockpit-server.log")
        guard let data = (text + "\n").data(using: .utf8) else { return }
        if FileManager.default.fileExists(atPath: url.path), let handle = try? FileHandle(forWritingTo: url) {
            try? handle.seekToEnd()
            try? handle.write(contentsOf: data)
            try? handle.close()
        }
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
