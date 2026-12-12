// Extrait N frames d'une vidéo en JPEG via AVFoundation (pas besoin de ffmpeg).
// Usage : swift scripts/extract-frames.swift <video.mp4> <outDir> <count>
import AVFoundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count == 4, let count = Int(args[3]), count > 1 else {
  print("usage: extract-frames.swift <video> <outDir> <count>"); exit(1)
}
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let outDir = URL(fileURLWithPath: args[2])
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.requestedTimeToleranceBefore = .zero
gen.requestedTimeToleranceAfter = .zero

let duration = CMTimeGetSeconds(asset.duration)
for i in 0..<count {
  // 0.98 : la toute dernière image d'un mp4 est souvent inatteignable à tolérance zéro
  let t = CMTime(seconds: duration * 0.98 * Double(i) / Double(count - 1), preferredTimescale: 600)
  let img = try gen.copyCGImage(at: t, actualTime: nil)
  let url = outDir.appendingPathComponent(String(format: "frame_%03d.jpg", i + 1))
  let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, img, [kCGImageDestinationLossyCompressionQuality: 0.95] as CFDictionary)
  CGImageDestinationFinalize(dest)
}
print("\(count) frames → \(outDir.path) (\(duration)s)")
