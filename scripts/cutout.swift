// Produces a transparent-background PNG cutout from a photo, using the macOS
// Vision subject-masking model, then cleans the matte:
//   1. erodes the alpha a little to cut the halo of background pixels
//   2. de-spills the colour that bled into the remaining edge
//
// Usage: swift scripts/cutout.swift <input> <output.png> [erodeRadius] [spill r|g|b]
import Foundation
import Vision
import CoreImage
import AppKit

func die(_ msg: String) -> Never {
    FileHandle.standardError.write("cutout: \(msg)\n".data(using: .utf8)!)
    exit(1)
}

let args = CommandLine.arguments
guard args.count >= 3 else { die("usage: cutout.swift <input> <output.png> [erode] [r|g|b]") }

let inURL  = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let erodeRadius = args.count > 3 ? (Double(args[3]) ?? 2.0) : 2.0
let spillChannel = args.count > 4 ? args[4].lowercased() : "g"

guard let input = CIImage(contentsOf: inURL) else { die("could not read \(inURL.path)") }

// ---------------------------------------------------------------- subject mask
let handler = VNImageRequestHandler(ciImage: input, options: [:])
let request = VNGenerateForegroundInstanceMaskRequest()
do { try handler.perform([request]) } catch { die("vision failed: \(error)") }
guard let observation = request.results?.first else { die("no foreground subject detected") }

let buffer = try observation.generateMaskedImage(
    ofInstances: observation.allInstances,
    from: handler,
    croppedToInstancesExtent: true
)
var image = CIImage(cvPixelBuffer: buffer)
let extent = image.extent

// ------------------------------------------------------------- de-spill colour
// Where the fringe channel dominates the other two, pull it back to their
// average. Leaves anything genuinely that colour in the subject mostly alone,
// because real subject colour rarely exceeds both others by this margin.
let spillIndex = ["r": 0, "g": 1, "b": 2][spillChannel] ?? 1
let despillSrc = """
kernel vec4 despill(__sample s) {
    float c[3];
    c[0] = s.r; c[1] = s.g; c[2] = s.b;
    int k = \(spillIndex);
    float a = c[(k + 1) % 3];
    float b = c[(k + 2) % 3];
    float limit = max(a, b);
    float cap = (a + b) * 0.5;
    if (c[k] > limit) {
        c[k] = mix(c[k], cap, 0.85);
    }
    return vec4(c[0], c[1], c[2], s.a);
}
"""
if let kernel = CIColorKernel(source: despillSrc) {
    if let out = kernel.apply(extent: extent, arguments: [image]) { image = out }
} else {
    FileHandle.standardError.write("cutout: despill kernel unavailable, skipping\n".data(using: .utf8)!)
}

// ------------------------------------------------------------- erode the alpha
// Pull the alpha channel out as luminance, shrink it with a morphological
// minimum, then use it as the mask for the de-spilled colour.
if erodeRadius > 0 {
    let alphaAsGray = image.applyingFilter("CIColorMatrix", parameters: [
        "inputRVector": CIVector(x: 0, y: 0, z: 0, w: 1),
        "inputGVector": CIVector(x: 0, y: 0, z: 0, w: 1),
        "inputBVector": CIVector(x: 0, y: 0, z: 0, w: 1),
        "inputAVector": CIVector(x: 0, y: 0, z: 0, w: 0),
        "inputBiasVector": CIVector(x: 0, y: 0, z: 0, w: 1)
    ])
    let eroded = alphaAsGray
        .applyingFilter("CIMorphologyMinimum", parameters: [kCIInputRadiusKey: erodeRadius])
        .clampedToExtent()
        .cropped(to: extent)

    let clear = CIImage(color: CIColor(red: 0, green: 0, blue: 0, alpha: 0)).cropped(to: extent)
    image = image.applyingFilter("CIBlendWithMask", parameters: [
        kCIInputBackgroundImageKey: clear,
        kCIInputMaskImageKey: eroded
    ])
}

// --------------------------------------------------------------------- encode
let ctx = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])
guard let cg = ctx.createCGImage(image, from: extent) else { die("could not rasterise result") }
let rep = NSBitmapImageRep(cgImage: cg)
rep.size = NSSize(width: cg.width, height: cg.height)
guard let png = rep.representation(using: .png, properties: [:]) else { die("png encode failed") }
try png.write(to: outURL)
print("cutout: wrote \(outURL.lastPathComponent)  \(cg.width)x\(cg.height)  erode=\(erodeRadius) spill=\(spillChannel)")
