import AppKit

let output = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "/tmp/cockpit-icon-1024.png"
let size = 1024
let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { rect in
    NSColor(srgbRed: 0.302, green: 0.396, blue: 0.251, alpha: 1).setFill()
    rect.fill()
    let card = NSRect(x: 212, y: 150, width: 600, height: 640)
    NSColor.white.setFill()
    NSBezierPath(roundedRect: card, xRadius: 56, yRadius: 56).fill()
    NSColor(srgbRed: 0.722, green: 0.149, blue: 0.110, alpha: 1).setFill()
    NSBezierPath(rect: NSRect(x: 212, y: 640, width: 600, height: 150)).fill()
    NSBezierPath(roundedRect: NSRect(x: 212, y: 730, width: 600, height: 60), xRadius: 56, yRadius: 56).fill()
    NSColor(srgbRed: 0.165, green: 0.220, blue: 0.137, alpha: 1).setFill()
    NSBezierPath(roundedRect: NSRect(x: 360, y: 720, width: 44, height: 170), xRadius: 16, yRadius: 16).fill()
    NSBezierPath(roundedRect: NSRect(x: 620, y: 720, width: 44, height: 170), xRadius: 16, yRadius: 16).fill()
    NSColor(srgbRed: 0.494, green: 0.639, blue: 0.435, alpha: 1).setFill()
    for row in 0..<3 {
        for col in 0..<4 {
            let dot = NSRect(x: 280 + col * 130, y: 230 + row * 130, width: 72, height: 72)
            NSBezierPath(ovalIn: dot).fill()
        }
    }
    return true
}

guard let tiff = image.tiffRepresentation,
      let rep = NSBitmapImageRep(data: tiff),
      let png = rep.representation(using: .png, properties: [:]) else {
    fputs("icon png failed\n", stderr)
    exit(1)
}
do {
    try png.write(to: URL(fileURLWithPath: output))
} catch {
    fputs("\(error)\n", stderr)
    exit(1)
}
