const fs = require('fs')
const path = require('path')
const { PNG } = require('C:/Users/jimmy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs')

const root = 'C:/Life.exe/art/characters/fresh-start/chibi-pixel-concept'
const reference = PNG.sync.read(fs.readFileSync(path.join(root, 'diverse-neck-up-character-mockup.png')))
const asset = PNG.sync.read(fs.readFileSync(path.join(root, 'head-neck-assets/head-neck-tone-04.png')))
const outputDirectory = path.join(root, 'alignment')
const crop = { x: 760, y: 730, width: 280, height: 300 }

fs.mkdirSync(outputDirectory, { recursive: true })

const referenceCrop = new PNG({ width: crop.width, height: crop.height })
copyRegion(reference, referenceCrop, crop.x, crop.y)
fs.writeFileSync(path.join(outputDirectory, 'reference-buzzcut-character.png'), PNG.sync.write(referenceCrop))

const overlay = PNG.sync.read(PNG.sync.write(referenceCrop))
const alignedAsset = resizeNearest(asset, 280, 280)
compositeTinted(overlay, alignedAsset, 0, 28, [42, 226, 255], 0.48)
fs.writeFileSync(path.join(outputDirectory, 'head-overlay-on-reference.png'), PNG.sync.write(overlay))

const contourComparison = new PNG({ width: crop.width * 2, height: crop.height })
copyRegion(referenceCrop, contourComparison, 0, 0)
copyRegion(referenceCrop, contourComparison, 0, 0, crop.width)
compositeOutline(contourComparison, asset, 12, 28, [42, 226, 255])
compositeOutline(contourComparison, alignedAsset, crop.width, 28, [255, 66, 130])
fs.writeFileSync(path.join(outputDirectory, 'head-contour-comparison.png'), PNG.sync.write(contourComparison))

const alignmentProof = PNG.sync.read(PNG.sync.write(referenceCrop))
compositeOutline(alignmentProof, asset, 12, 28, [42, 226, 255])
fs.writeFileSync(path.join(outputDirectory, 'head-shape-alignment-proof.png'), PNG.sync.write(alignmentProof))

function copyRegion(source, destination, sourceX, sourceY, destinationX = 0) {
  const width = Math.min(source.width - sourceX, destination.width - destinationX)
  const height = Math.min(source.height - sourceY, destination.height)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sourceOffset = ((sourceY + y) * source.width + sourceX + x) * 4
      const destinationOffset = (y * destination.width + destinationX + x) * 4
      destination.data.set(source.data.slice(sourceOffset, sourceOffset + 4), destinationOffset)
    }
  }
}

function compositeOutline(destination, source, destinationX, destinationY, color) {
  for (let y = 0; y < source.height; y += 1) {
    for (let x = 0; x < source.width; x += 1) {
      const sourceOffset = (y * source.width + x) * 4
      if (
        source.data[sourceOffset + 3] !== 255
        || source.data[sourceOffset] !== 20
        || source.data[sourceOffset + 1] !== 12
        || source.data[sourceOffset + 2] !== 20
      ) continue
      const targetX = destinationX + x
      const targetY = destinationY + y
      if (targetX < 0 || targetY < 0 || targetX >= destination.width || targetY >= destination.height) continue
      const destinationOffset = (targetY * destination.width + targetX) * 4
      destination.data[destinationOffset] = color[0]
      destination.data[destinationOffset + 1] = color[1]
      destination.data[destinationOffset + 2] = color[2]
      destination.data[destinationOffset + 3] = 255
    }
  }
}

function compositeTinted(destination, source, destinationX, destinationY, tint, opacity) {
  for (let y = 0; y < source.height; y += 1) {
    for (let x = 0; x < source.width; x += 1) {
      const sourceOffset = (y * source.width + x) * 4
      if (!source.data[sourceOffset + 3]) continue
      const targetX = destinationX + x
      const targetY = destinationY + y
      if (targetX < 0 || targetY < 0 || targetX >= destination.width || targetY >= destination.height) continue
      const destinationOffset = (targetY * destination.width + targetX) * 4
      for (let channel = 0; channel < 3; channel += 1) {
        destination.data[destinationOffset + channel] = Math.round(
          destination.data[destinationOffset + channel] * (1 - opacity) + tint[channel] * opacity,
        )
      }
      destination.data[destinationOffset + 3] = 255
    }
  }
}

function resizeNearest(source, width, height) {
  const output = new PNG({ width, height })
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sourceX = Math.min(source.width - 1, Math.floor(x * source.width / width))
      const sourceY = Math.min(source.height - 1, Math.floor(y * source.height / height))
      const sourceOffset = (sourceY * source.width + sourceX) * 4
      const outputOffset = (y * width + x) * 4
      output.data.set(source.data.slice(sourceOffset, sourceOffset + 4), outputOffset)
    }
  }
  return output
}
