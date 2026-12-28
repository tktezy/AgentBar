import Cocoa

// Exercise actual menu items and the on-disk polling path with isolated session files.
func runStatusBarTests() {
    NSApplication.shared.setActivationPolicy(.accessory)
    let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    defer { try? FileManager.default.removeItem(at: root) }
    let a = root.appendingPathComponent("state.d")
    let b = root.appendingPathComponent("codex.d")
    let claude = StatusController(provider: .claude, stateDir: a.path)
    let codex = StatusController(provider: .codex, stateDir: b.path)
    var revision = 0
    func write(_ dir: URL, _ id: String, _ state: String, age: Double = 0) {
        try! FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let url = dir.appendingPathComponent(id + ".json")
        let data: [String: Any] = ["state": state, "project": "demo", "pid": getpid(),
                                   "ts": Date().timeIntervalSince1970 - age]
        try! JSONSerialization.data(withJSONObject: data).write(to: url, options: .atomic)
        revision += 1
        try! FileManager.default.setAttributes([.modificationDate: Date(timeIntervalSince1970: Double(revision))],
                                              ofItemAtPath: url.path)
    }
    func check(_ controller: StatusController, _ expected: Set<String>, line: UInt = #line) {
        controller.tick()
        let item = controller.statusItem
        precondition(item.isVisible == !expected.isEmpty, "Wrong visibility at line \(line)")
        controller.menuNeedsUpdate(item.menu!)
        precondition(Set(controller.sessionMenuItems.map { $0.id }) == expected, "Wrong sessions at line \(line)")
    }
    check(claude, [])
    check(codex, [])
    write(a, "shared", "idle")
    write(b, "shared", "thinking")
    check(claude, [])
    check(codex, ["shared"])
    write(a, "shared", "tool")
    write(b, "waiting", "permission")
    check(claude, ["shared"])
    check(codex, ["shared", "waiting"])
    write(a, "shared", "done")
    write(b, "shared", "done")
    check(claude, [])
    check(codex, ["waiting"])
    write(a, "shared", "permission")
    try! FileManager.default.removeItem(at: b)
    check(claude, ["shared"])
    check(codex, [])
    write(a, "shared", "thinking", age: 10000)
    check(claude, [])
    write(b, "again", "tool")
    check(codex, ["again"])
    print("Independent visibility and session menus passed")
}
