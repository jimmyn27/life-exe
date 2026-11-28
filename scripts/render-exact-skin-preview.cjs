const fs = require('fs')
const { PNG } = require('C:/Users/jimmy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs')

const sourcePath = 'C:/Life.exe/art/characters/fresh-start/chibi-pixel-concept/skin-tones-12-character-preview.png'
const presetName = process.argv[2] || 'balanced'

const sourceBase = [
  '#FCCAAE', '#FAC6A7', '#ECAE86', '#DE9C73',
  '#CA8862', '#D78D61', '#B36644', '#AD6040',
  '#9E5136', '#944A33', '#79392A', '#693024',
]

const presets = {
  balanced: {
    outputPath: 'C:/Life.exe/art/characters/fresh-start/chibi-pixel-concept/skin-tones-12-character-preview-exact-v2.png',
    ramps: [
      ['#F5DED4', '#F3D8CE', '#C3AAA3'], ['#F2D1C1', '#EFC9B6', '#C09F91'],
      ['#E9C7B5', '#E4BCA7', '#B89586'], ['#E3BDA0', '#DDB08E', '#B28C73'],
      ['#D8B08E', '#CFA078', '#A88062'], ['#CA9C79', '#BE885F', '#9B6E4F'],
      ['#BB886B', '#AC704D', '#8D5B41'], ['#A9765E', '#965A3E', '#7C4B36'],
      ['#946655', '#7D4633', '#693B2D'], ['#815A50', '#65372D', '#573029'],
      ['#6C4F49', '#4C2A24', '#442622'], ['#594743', '#35201D', '#331F1D'],
    ],
  },
  'warm-reference': {
    outputPath: 'C:/Life.exe/art/characters/fresh-start/chibi-pixel-concept/skin-tones-12-character-preview-warm-reference.png',
    ramps: [
      ['#FDE0D3', '#FCDBCC', '#D4B8AB'], ['#FCD6C2', '#FBCEB7', '#D3AD9A'],
      ['#FBD1B7', '#FAC7A8', '#D2A78D'], ['#FAC9A9', '#F8BD97', '#D09F7F'],
      ['#F7C2A1', '#F5B48C', '#CE9776'], ['#F0B292', '#ECA079', '#C68666'],
      ['#E2A07F', '#DA8960', '#B77351'], ['#D6957E', '#CA7B5F', '#AA6750'],
      ['#CA876E', '#BB694B', '#9D583F'], ['#BA7A65', '#A6583F', '#8B4A35'],
      ['#AC7563', '#94513C', '#7C4432'], ['#8D6155', '#6D382B', '#5C2F24'],
    ],
  },
}

const preset = presets[presetName]
if (!preset) throw new Error(`Unknown palette preset: ${presetName}`)
const { outputPath, ramps: targetRamps } = preset

const rgb = hex => hex.match(/\w\w/g).map(value => Number.parseInt(value, 16))
const luminance = color => 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]
const image = PNG.sync.read(fs.readFileSync(sourcePath))
const sourceColors = sourceBase.map(rgb)
const targetColors = targetRamps.map(ramp => ramp.map(rgb))

for (let index = 0; index < 12; index += 1) {
  const column = index % 4
  const row = Math.floor(index / 4)
  const x0 = column * 444
  const y0 = row * 296
  const x1 = x0 + 444
  const y1 = y0 + 296
  const source = sourceColors[index]

  let centerTotalX = 0
  let centerTotalY = 0
  let centerCount = 0
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const offset = (y * image.width + x) * 4
      const distance = Math.hypot(
        image.data[offset] - source[0],
        image.data[offset + 1] - source[1],
        image.data[offset + 2] - source[2],
      )
      if (distance < 10) {
        centerTotalX += x
        centerTotalY += y
        centerCount += 1
      }
    }
  }

  const centerX = centerTotalX / centerCount
  const centerY = centerTotalY / centerCount
  const sourceSum = source[0] + source[1] + source[2]
  const normalizedSource = source.map(value => value / sourceSum)
  const sourceLuminance = luminance(source)
  const cellWidth = 444
  const cellHeight = 296
  const candidate = new Uint8Array(cellWidth * cellHeight)

  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const dx = x - centerX
      const dy = y - centerY
      const inFace = dx * dx / (110 * 110) + dy * dy / (110 * 110) <= 1
      const inLeftEar = (dx + 105) ** 2 / (30 * 30) + dy * dy / (44 * 44) <= 1
      const inRightEar = (dx - 105) ** 2 / (30 * 30) + dy * dy / (44 * 44) <= 1
      const inNeck = Math.abs(dx) <= 44 && dy >= 68 && dy <= 128
      if (!(inFace || inLeftEar || inRightEar || inNeck)) continue

      const offset = (y * image.width + x) * 4
      const color = [image.data[offset], image.data[offset + 1], image.data[offset + 2]]
      const sum = color[0] + color[1] + color[2]
      if (!sum || !(color[0] > color[1] && color[1] >= color[2])) continue

      const normalized = color.map(value => value / sum)
      const chromaDistance = Math.hypot(
        normalized[0] - normalizedSource[0],
        normalized[1] - normalizedSource[1],
        normalized[2] - normalizedSource[2],
      )
      const luminanceRatio = luminance(color) / sourceLuminance
      const colorDistance = Math.hypot(
        color[0] - source[0],
        color[1] - source[1],
        color[2] - source[2],
      )

      if (chromaDistance <= 0.048 && luminanceRatio >= 0.58 && luminanceRatio <= 1.28 && colorDistance <= 100) {
        candidate[(y - y0) * cellWidth + x - x0] = 1
      }
    }
  }

  const keep = new Uint8Array(cellWidth * cellHeight)
  const seeds = [
    [centerX, centerY + 18],
    [centerX, centerY - 25],
    [centerX - 92, centerY + 5],
    [centerX + 92, centerY + 5],
    [centerX, centerY + 96],
  ]

  for (const [seedX, seedY] of seeds) {
    let seed = -1
    let bestDistance = Number.POSITIVE_INFINITY
    for (let y = Math.max(y0, Math.round(seedY) - 18); y < Math.min(y1, Math.round(seedY) + 19); y += 1) {
      for (let x = Math.max(x0, Math.round(seedX) - 18); x < Math.min(x1, Math.round(seedX) + 19); x += 1) {
        const local = (y - y0) * cellWidth + x - x0
        if (!candidate[local]) continue
        const distance = (x - seedX) ** 2 + (y - seedY) ** 2
        if (distance < bestDistance) {
          bestDistance = distance
          seed = local
        }
      }
    }

    if (seed < 0 || keep[seed]) continue
    const stack = [seed]
    keep[seed] = 1
    while (stack.length) {
      const current = stack.pop()
      const localX = current % cellWidth
      const localY = Math.floor(current / cellWidth)
      for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
        for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
          if (!offsetX && !offsetY) continue
          const nextX = localX + offsetX
          const nextY = localY + offsetY
          if (nextX < 0 || nextY < 0 || nextX >= cellWidth || nextY >= cellHeight) continue
          const next = nextY * cellWidth + nextX
          if (candidate[next] && !keep[next]) {
            keep[next] = 1
            stack.push(next)
          }
        }
      }
    }
  }

  for (let localY = 0; localY < cellHeight; localY += 1) {
    for (let localX = 0; localX < cellWidth; localX += 1) {
      const local = localY * cellWidth + localX
      if (!keep[local]) continue
      const x = x0 + localX
      const y = y0 + localY
      const offset = (y * image.width + x) * 4
      const sourcePixel = [image.data[offset], image.data[offset + 1], image.data[offset + 2]]
      const ratio = luminance(sourcePixel) / sourceLuminance
      const band = ratio > 1.055 ? 0 : ratio < 0.86 ? 2 : 1
      const target = targetColors[index][band]
      image.data[offset] = target[0]
      image.data[offset + 1] = target[1]
      image.data[offset + 2] = target[2]
    }
  }
}

fs.writeFileSync(outputPath, PNG.sync.write(image))
console.log(outputPath)
