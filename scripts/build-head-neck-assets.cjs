const fs = require('fs')
const path = require('path')
const { PNG } = require('C:/Users/jimmy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs')

const conceptRoot = 'C:/Life.exe/art/characters/fresh-start/chibi-pixel-concept'
const sourcePath = path.join(conceptRoot, 'head-neck-source/head-neck-master-preview-proportions.png')
const outputDirectory = path.join(conceptRoot, 'head-neck-assets')
const previewPath = path.join(conceptRoot, 'head-neck-assets-preview.png')

const ramps = [
  ['#FDE0D3', '#FCDBCC', '#D4B8AB'],
  ['#FCD6C2', '#FBCEB7', '#D3AD9A'],
  ['#FBD1B7', '#FAC7A8', '#D2A78D'],
  ['#F7C2A1', '#F5B48C', '#CE9776'],
  ['#F0B292', '#ECA079', '#C68666'],
  ['#E2A07F', '#DA8960', '#B77351'],
  ['#CA876E', '#BB694B', '#9D583F'],
  ['#AC7563', '#94513C', '#7C4432'],
  ['#8D6155', '#6D382B', '#5C2F24'],
]

const logicalSize = 128
const pixelScale = 2
const canvasSize = logicalSize * pixelScale
const contentSize = 105
const contentHeight = 96
const outline = hexToRgb('#140C14')
const source = PNG.sync.read(fs.readFileSync(sourcePath))
const bounds = findOpaqueBounds(source, 128)
const sourceWidth = bounds.maxX - bounds.minX + 1
const sourceHeight = bounds.maxY - bounds.minY + 1
const scaleX = contentSize / sourceWidth
const scaleY = contentHeight / sourceHeight
const renderedWidth = Math.round(sourceWidth * scaleX)
const renderedHeight = Math.round(sourceHeight * scaleY)
const offsetX = Math.floor((logicalSize - renderedWidth) / 2)
const offsetY = Math.floor((logicalSize - renderedHeight) / 2)

fs.mkdirSync(outputDirectory, { recursive: true })

const assets = ramps.map((ramp, index) => {
  const colors = ramp.map(hexToRgb)
  const logical = new PNG({ width: logicalSize, height: logicalSize })

  for (let y = 0; y < renderedHeight; y += 1) {
    for (let x = 0; x < renderedWidth; x += 1) {
      const sourceX = Math.min(bounds.maxX, bounds.minX + Math.floor(x / scaleX))
      const sourceY = Math.min(bounds.maxY, bounds.minY + Math.floor(y / scaleY))
      const sourceOffset = (sourceY * source.width + sourceX) * 4
      if (source.data[sourceOffset + 3] < 128) continue

      const sourceColor = [
        source.data[sourceOffset],
        source.data[sourceOffset + 1],
        source.data[sourceOffset + 2],
      ]
      const lightness = luminance(sourceColor)
      const isUpperHead = y < renderedHeight * 0.35
      const targetColor = lightness < 80
        ? outline
        : isUpperHead && lightness <= 205
          ? colors[1]
          : lightness < 180
          ? colors[2]
          : lightness > 205
            ? colors[0]
            : colors[1]

      const outputOffset = ((offsetY + y) * logicalSize + offsetX + x) * 4
      logical.data[outputOffset] = targetColor[0]
      logical.data[outputOffset + 1] = targetColor[1]
      logical.data[outputOffset + 2] = targetColor[2]
      logical.data[outputOffset + 3] = 255
    }
  }

  reshapeJaw(logical)
  applyReferenceContour(logical, colors)

  const output = upscale(logical, pixelScale)
  const filename = `head-neck-tone-${String(index + 1).padStart(2, '0')}.png`
  fs.writeFileSync(path.join(outputDirectory, filename), PNG.sync.write(output))
  return output
})

const preview = new PNG({ width: canvasSize * 3, height: canvasSize * 3 })
fill(preview, '#18171D')
assets.forEach((asset, index) => {
  const destinationX = (index % 3) * canvasSize
  const destinationY = Math.floor(index / 3) * canvasSize
  composite(preview, asset, destinationX, destinationY)
})
fs.writeFileSync(previewPath, PNG.sync.write(preview))

console.log(JSON.stringify({ outputDirectory, count: assets.length, previewPath }))

function hexToRgb(hex) {
  return hex.match(/\w\w/g).map(value => Number.parseInt(value, 16))
}

function luminance(color) {
  return 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]
}

function findOpaqueBounds(image, threshold) {
  let minX = image.width
  let minY = image.height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      const alpha = image.data[(y * image.width + x) * 4 + 3]
      if (alpha < threshold) continue
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }
  return { minX, minY, maxX, maxY }
}

function applyReferenceContour(image, colors) {
  const original = Buffer.from(image.data)
  const isOutline = offset => (
    original[offset + 3] === 255
    && original[offset] === outline[0]
    && original[offset + 1] === outline[1]
    && original[offset + 2] === outline[2]
  )

  // The reference has a sturdy two-logical-pixel exterior contour. Expand the
  // existing edge inward so dimensions and layer alignment remain unchanged.
  for (let y = 1; y < image.height - 1; y += 1) {
    for (let x = 1; x < image.width - 1; x += 1) {
      const offset = (y * image.width + x) * 4
      if (original[offset + 3] !== 255 || isOutline(offset)) continue

      let touchesContour = false
      for (let neighborY = -1; neighborY <= 1 && !touchesContour; neighborY += 1) {
        for (let neighborX = -1; neighborX <= 1; neighborX += 1) {
          if (neighborX === 0 && neighborY === 0) continue
          const neighborOffset = ((y + neighborY) * image.width + x + neighborX) * 4
          if (original[neighborOffset + 3] === 0 || isOutline(neighborOffset)) {
            touchesContour = true
            break
          }
        }
      }

      if (touchesContour) setPixel(image, x, y, outline)
    }
  }

  // Keep the neck readable once hair is layered over the head: a dark chin
  // separator, a clear cast-shadow band, then the local base skin tone.
  const opaqueBounds = findOpaqueBounds(image, 128)
  const neckBottom = opaqueBounds.maxY
  const neckTop = neckBottom - 7
  const neckSpan = findOpaqueSpan(image, neckTop + 2)
  for (let x = neckSpan.minX; x <= neckSpan.maxX; x += 1) setPixel(image, x, neckTop, outline)
  for (let y = neckTop + 1; y <= neckTop + 3; y += 1) {
    for (let x = neckSpan.minX + 3; x <= neckSpan.maxX - 3; x += 1) setPixel(image, x, y, colors[2])
  }
  for (let y = neckTop + 4; y < neckBottom; y += 1) {
    for (let x = neckSpan.minX + 3; x <= neckSpan.maxX - 3; x += 1) setPixel(image, x, y, colors[1])
  }
}

function reshapeJaw(image) {
  const jawWidths = new Map([
    [90, 86], [91, 86], [92, 86],
    [93, 80], [94, 80], [95, 80],
    [96, 74], [97, 74], [98, 74],
    [99, 64], [100, 64], [101, 64], [102, 64],
  ])

  for (const [y, targetWidth] of jawWidths) {
    const span = findOpaqueSpan(image, y)
    if (span.maxX < span.minX) continue

    const sourceRow = Buffer.from(image.data.slice(
      y * image.width * 4,
      (y + 1) * image.width * 4,
    ))
    for (let x = 0; x < image.width; x += 1) {
      const offset = (y * image.width + x) * 4
      image.data[offset + 3] = 0
    }

    const targetMinX = Math.floor((image.width - targetWidth) / 2)
    const sourceWidth = span.maxX - span.minX + 1
    for (let x = 0; x < targetWidth; x += 1) {
      const sourceX = span.minX + Math.min(sourceWidth - 1, Math.floor(x * sourceWidth / targetWidth))
      const sourceOffset = sourceX * 4
      const targetOffset = (y * image.width + targetMinX + x) * 4
      image.data[targetOffset] = sourceRow[sourceOffset]
      image.data[targetOffset + 1] = sourceRow[sourceOffset + 1]
      image.data[targetOffset + 2] = sourceRow[sourceOffset + 2]
      image.data[targetOffset + 3] = sourceRow[sourceOffset + 3]
    }
  }
}

function findOpaqueSpan(image, y) {
  let minX = image.width
  let maxX = -1
  for (let x = 0; x < image.width; x += 1) {
    if (image.data[(y * image.width + x) * 4 + 3] < 128) continue
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
  }
  return { minX, maxX }
}

function setPixel(image, x, y, color) {
  const offset = (y * image.width + x) * 4
  image.data[offset] = color[0]
  image.data[offset + 1] = color[1]
  image.data[offset + 2] = color[2]
  image.data[offset + 3] = 255
}

function fill(image, hex) {
  const color = hexToRgb(hex)
  for (let offset = 0; offset < image.data.length; offset += 4) {
    image.data[offset] = color[0]
    image.data[offset + 1] = color[1]
    image.data[offset + 2] = color[2]
    image.data[offset + 3] = 255
  }
}

function composite(destination, sourceImage, destinationX, destinationY) {
  for (let y = 0; y < sourceImage.height; y += 1) {
    for (let x = 0; x < sourceImage.width; x += 1) {
      const sourceOffset = (y * sourceImage.width + x) * 4
      if (!sourceImage.data[sourceOffset + 3]) continue
      const destinationOffset = ((destinationY + y) * destination.width + destinationX + x) * 4
      destination.data[destinationOffset] = sourceImage.data[sourceOffset]
      destination.data[destinationOffset + 1] = sourceImage.data[sourceOffset + 1]
      destination.data[destinationOffset + 2] = sourceImage.data[sourceOffset + 2]
      destination.data[destinationOffset + 3] = 255
    }
  }
}

function upscale(sourceImage, factor) {
  const output = new PNG({
    width: sourceImage.width * factor,
    height: sourceImage.height * factor,
  })
  for (let y = 0; y < sourceImage.height; y += 1) {
    for (let x = 0; x < sourceImage.width; x += 1) {
      const sourceOffset = (y * sourceImage.width + x) * 4
      for (let offsetY = 0; offsetY < factor; offsetY += 1) {
        for (let offsetX = 0; offsetX < factor; offsetX += 1) {
          const outputX = x * factor + offsetX
          const outputY = y * factor + offsetY
          const outputOffset = (outputY * output.width + outputX) * 4
          output.data[outputOffset] = sourceImage.data[sourceOffset]
          output.data[outputOffset + 1] = sourceImage.data[sourceOffset + 1]
          output.data[outputOffset + 2] = sourceImage.data[sourceOffset + 2]
          output.data[outputOffset + 3] = sourceImage.data[sourceOffset + 3]
        }
      }
    }
  }
  return output
}
