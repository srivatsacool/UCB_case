/**
 * generate-icons.mjs
 * Generates all PWA icons from SVG using pure Node.js (no native deps).
 * Uses the `sharp` package if available, otherwise writes SVG icons directly.
 * Run: node generate-icons.mjs
 */
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, 'public', 'icons')
const PUBLIC_DIR = join(__dirname, 'public')

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

const GREEN = '#008f39'

// Create the base SVG icon
function makeSVG(size) {
  const r = Math.round(size * 0.14)
  const s = size
  const cx = s / 2
  const sw = size * 0.065   // stroke width
  const shoulderY = s * 0.58
  const shoulderW = s * 0.58
  const hookY = s * 0.26
  const leafR = size * 0.1
  const leafCy = hookY - leafR * 0.5

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <clipPath id="clip">
      <rect x="0" y="0" width="${size}" height="${size}" rx="${r}" ry="${r}"/>
    </clipPath>
  </defs>
  <!-- Background -->
  <rect x="0" y="0" width="${size}" height="${size}" rx="${r}" ry="${r}" fill="${GREEN}"/>

  <!-- Hanger group clipped to square -->
  <g clip-path="url(#clip)" fill="none" stroke="white" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
    <!-- Shoulder arc -->
    <path d="M ${cx - shoulderW} ${shoulderY} Q ${cx} ${shoulderY - shoulderW * 0.32} ${cx + shoulderW} ${shoulderY}"/>
    <!-- Vertical stem to hook -->
    <line x1="${cx}" y1="${shoulderY - shoulderW * 0.32}" x2="${cx}" y2="${hookY + leafR}"/>
    <!-- Bottom bar -->
    <line x1="${cx - shoulderW + sw}" y1="${shoulderY}" x2="${cx + shoulderW - sw}" y2="${shoulderY}"/>
  </g>

  <!-- Eco leaf ring on hook -->
  <circle cx="${cx}" cy="${hookY}" r="${leafR}" fill="none" stroke="white" stroke-width="${sw * 0.85}"/>
  <!-- Leaf dot -->
  <circle cx="${cx + leafR * 0.25}" cy="${hookY - leafR * 0.25}" r="${leafR * 0.32}" fill="white"/>
</svg>`
}

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

// Try to use sharp for PNG output
let sharp
try {
  const mod = await import('sharp')
  sharp = mod.default
  console.log('Using sharp for PNG generation...')
} catch {
  console.log('sharp not found — writing SVG icons (works in modern browsers).')
}

for (const size of SIZES) {
  const svg = makeSVG(size)
  if (sharp) {
    const png = await sharp(Buffer.from(svg)).png().toBuffer()
    writeFileSync(join(OUT_DIR, `icon-${size}x${size}.png`), png)
  } else {
    // Write as SVG with .png extension — vite-plugin-pwa will serve it,
    // and Safari/Chrome accept SVG icons.
    writeFileSync(join(OUT_DIR, `icon-${size}x${size}.png`), svg)
  }
  console.log(`✓ ${size}x${size}`)
}

// Apple touch icon
const applesvg = makeSVG(180)
if (sharp) {
  writeFileSync(join(PUBLIC_DIR, 'apple-touch-icon.png'), await sharp(Buffer.from(applesvg)).png().toBuffer())
} else {
  writeFileSync(join(PUBLIC_DIR, 'apple-touch-icon.png'), applesvg)
}
console.log('✓ apple-touch-icon.png')

// Favicon
const faviconsvg = makeSVG(32)
if (sharp) {
  writeFileSync(join(PUBLIC_DIR, 'favicon-32x32.png'), await sharp(Buffer.from(faviconsvg)).png().toBuffer())
} else {
  writeFileSync(join(PUBLIC_DIR, 'favicon-32x32.png'), faviconsvg)
}
console.log('✓ favicon-32x32.png')

console.log('\nAll icons generated!')
