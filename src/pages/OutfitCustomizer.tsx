import { useNavigate, useLocation } from 'react-router-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, Text, Decal, useTexture, RoundedBox } from '@react-three/drei'
import { Suspense, useRef, useState, useCallback, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'

// ─── Types ───────────────────────────────────────────────────────────────────
interface DesignConfig {
  bodyColor: string
  sleeveColor: string
  useGradient: boolean
  gradientStart: string
  gradientEnd: string
  gradientAngle: number
  texts: TextLayer[]
  fabricPattern: 'solid' | 'grid' | 'stripes' | 'dots'
  style: 'regular' | 'oversized'
  lighting: 'studio' | 'outdoor'
}

interface TextLayer {
  id: string
  content: string
  color: string
  size: number
  position: 'front-top' | 'front-center' | 'front-bottom' | 'back'
  font: 'bold' | 'italic' | 'normal'
}

type ActivePanel = 'color' | 'gradient' | 'text' | 'graphic' | 'style' | 'ai' | null

// ─── Canvas Texture Generator ─────────────────────────────────────────────────
function buildCanvasTexture(config: DesignConfig): THREE.CanvasTexture {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  // Background fill
  if (config.useGradient) {
    const angle = (config.gradientAngle * Math.PI) / 180
    const gx2 = size / 2 + Math.cos(angle) * size
    const gy2 = size / 2 + Math.sin(angle) * size
    const grad = ctx.createLinearGradient(size / 2, size / 2, gx2, gy2)
    grad.addColorStop(0, config.gradientStart)
    grad.addColorStop(1, config.gradientEnd)
    ctx.fillStyle = grad
  } else {
    ctx.fillStyle = config.bodyColor
  }
  ctx.fillRect(0, 0, size, size)

  // Fabric pattern overlay
  ctx.globalAlpha = 0.08
  if (config.fabricPattern === 'grid') {
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 2
    for (let i = 0; i < size; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke()
    }
  } else if (config.fabricPattern === 'stripes') {
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 3
    for (let i = -size; i < size * 2; i += 40) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + size, size); ctx.stroke()
    }
  } else if (config.fabricPattern === 'dots') {
    ctx.fillStyle = '#000'
    for (let x = 32; x < size; x += 64) {
      for (let y = 32; y < size; y += 64) {
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill()
      }
    }
  }
  ctx.globalAlpha = 1

  // Text layers
  for (const layer of config.texts) {
    const px = size / 2
    let py = size / 2
    if (layer.position === 'front-top') py = size * 0.25
    else if (layer.position === 'front-bottom') py = size * 0.75
    else if (layer.position === 'back') py = size * 0.35

    const fontSize = Math.round(layer.size * size * 0.001)
    const weight = layer.font === 'bold' ? 'bold' : 'normal'
    const style = layer.font === 'italic' ? 'italic' : ''
    ctx.font = `${style} ${weight} ${fontSize}px sans-serif`.trim()
    ctx.fillStyle = layer.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(layer.content, px, py)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

// ─── Sleeve Texture ───────────────────────────────────────────────────────────
function buildSleeveTexture(color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256; canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 256, 256)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

// ─── T-Shirt Mesh ─────────────────────────────────────────────────────────────
function TShirtMesh({ config }: { config: DesignConfig }) {
  const bodyTexture = useMemo(() => buildCanvasTexture(config), [config])
  const sleeveTexture = useMemo(() => buildSleeveTexture(config.sleeveColor), [config.sleeveColor])

  const scale = config.style === 'oversized' ? 1.18 : 1.0
  const bodyRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (bodyRef.current) {
      bodyRef.current.rotation.y += delta * 0.1
    }
  })

  return (
    <group scale={[scale, scale, scale]}>
      {/* Body */}
      <mesh ref={bodyRef} position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.6, 2.0, 0.28]} />
        <meshStandardMaterial map={bodyTexture} roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Left sleeve */}
      <mesh position={[-1.22, 0.55, 0]} rotation={[0, 0, Math.PI * 0.12]} castShadow>
        <boxGeometry args={[0.82, 0.42, 0.26]} />
        <meshStandardMaterial map={sleeveTexture} roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Right sleeve */}
      <mesh position={[1.22, 0.55, 0]} rotation={[0, 0, -Math.PI * 0.12]} castShadow>
        <boxGeometry args={[0.82, 0.42, 0.26]} />
        <meshStandardMaterial map={sleeveTexture} roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Collar */}
      <mesh position={[0, 1.08, 0.01]}>
        <torusGeometry args={[0.3, 0.09, 8, 24, Math.PI]} />
        <meshStandardMaterial map={sleeveTexture} roughness={0.9} />
      </mesh>
    </group>
  )
}

// ─── Scene ────────────────────────────────────────────────────────────────────
function Scene({ config }: { config: DesignConfig }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 3]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 2, -2]} intensity={0.4} />
      <Environment preset={config.lighting === 'studio' ? 'studio' : 'sunset'} />
      <TShirtMesh config={config} />
      <OrbitControls
        enablePan={false}
        minDistance={2.5}
        maxDistance={7}
        minPolarAngle={Math.PI * 0.15}
        maxPolarAngle={Math.PI * 0.85}
        autoRotate={false}
        makeDefault
      />
    </>
  )
}

// ─── Color Swatch ─────────────────────────────────────────────────────────────
const SWATCHES = [
  '#1a1a1a', '#ffffff', '#e63946', '#f4a261', '#2a9d8f',
  '#457b9d', '#6d28d9', '#f72585', '#06d6a0', '#ffd166',
  '#8ecae6', '#023047', '#e9c46a', '#264653', '#a8dadc',
]

// ─── AI Prompts ───────────────────────────────────────────────────────────────
const AI_PROMPTS = [
  'Streetwear energy', 'Minimal luxury', 'Y2K vibes',
  'Cottagecore dream', 'Dark academia', 'Coastal cool',
]

// ─── Main Component ───────────────────────────────────────────────────────────
const defaultConfig: DesignConfig = {
  bodyColor: '#1a1a1a',
  sleeveColor: '#1a1a1a',
  useGradient: false,
  gradientStart: '#e63946',
  gradientEnd: '#457b9d',
  gradientAngle: 135,
  texts: [],
  fabricPattern: 'solid',
  style: 'regular',
  lighting: 'studio',
}

export default function OutfitCustomizer() {
  const navigate = useNavigate()
  const location = useLocation()

  const state = location.state as {
    garmentType?: string
    color?: string
    conceptLabel?: string
    conceptStyle?: string
    uploadedImageUrl?: string
  } | null

  const [config, setConfig] = useState<DesignConfig>(() => {
    const base = { ...defaultConfig }
    if (state?.color) {
      // Map garment color hint to a hex (very rough)
      const colorMap: Record<string, string> = {
        blue: '#1d4ed8', indigo: '#4338ca', black: '#1a1a1a', white: '#f9fafb',
        red: '#dc2626', green: '#16a34a', gray: '#6b7280', grey: '#6b7280',
        navy: '#1e3a5f', beige: '#d4b483', brown: '#92400e',
      }
      const key = (state.color ?? '').toLowerCase()
      const matched = Object.keys(colorMap).find(k => key.includes(k))
      if (matched) { base.bodyColor = colorMap[matched]; base.sleeveColor = colorMap[matched] }
    }
    return base
  })

  const [activePanel, setActivePanel] = useState<ActivePanel>(null)
  const [newText, setNewText] = useState('')
  const [newTextColor, setNewTextColor] = useState('#ffffff')
  const [newTextSize, setNewTextSize] = useState(120)
  const [newTextPos, setNewTextPos] = useState<TextLayer['position']>('front-center')
  const [newTextFont, setNewTextFont] = useState<TextLayer['font']>('bold')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState<string>('')
  const [colorTarget, setColorTarget] = useState<'body' | 'sleeve'>('body')
  const [saved, setSaved] = useState(false)

  const update = useCallback((patch: Partial<DesignConfig>) => {
    setConfig(prev => ({ ...prev, ...patch }))
  }, [])

  const togglePanel = useCallback((panel: ActivePanel) => {
    setActivePanel(prev => (prev === panel ? null : panel))
  }, [])

  const addText = useCallback(() => {
    if (!newText.trim()) return
    const layer: TextLayer = {
      id: Date.now().toString(),
      content: newText.trim(),
      color: newTextColor,
      size: newTextSize,
      position: newTextPos,
      font: newTextFont,
    }
    setConfig(prev => ({ ...prev, texts: [...prev.texts, layer] }))
    setNewText('')
    setActivePanel(null)
  }, [newText, newTextColor, newTextSize, newTextPos, newTextFont])

  const removeText = useCallback((id: string) => {
    setConfig(prev => ({ ...prev, texts: prev.texts.filter(t => t.id !== id) }))
  }, [])

  const handleAiAssist = useCallback(async (prompt: string) => {
    setAiLoading(true)
    setAiSuggestion('')
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        setAiSuggestion('Add a valid Gemini API key in .env.local to enable AI Assist.')
        return
      }
      const { GoogleGenAI } = await import('@google/genai')
      const ai = new GoogleGenAI({ apiKey })
      const res = await ai.models.generateContent({
        model: 'gemini-2.0-flash-001',
        contents: `You are a fashion AI designer. For a T-shirt with the style "${prompt}", suggest:
1. A primary hex color for the shirt body
2. A contrasting sleeve hex color
3. A short (2-5 word) text slogan to print on it
4. Whether to use a gradient (yes/no)
5. If gradient: start color hex + end color hex

Reply in JSON only: { "bodyColor": "#hex", "sleeveColor": "#hex", "text": "slogan", "gradient": false, "gradientStart": "#hex", "gradientEnd": "#hex" }`,
      })
      const raw = res.text ?? ''
      const json = raw.match(/\{[\s\S]*\}/)
      if (json) {
        const data = JSON.parse(json[0])
        const patch: Partial<DesignConfig> = {}
        if (data.bodyColor) patch.bodyColor = data.bodyColor
        if (data.sleeveColor) patch.sleeveColor = data.sleeveColor
        if (data.gradient) {
          patch.useGradient = true
          if (data.gradientStart) patch.gradientStart = data.gradientStart
          if (data.gradientEnd) patch.gradientEnd = data.gradientEnd
        }
        setConfig(prev => ({ ...prev, ...patch }))
        if (data.text) {
          const layer: TextLayer = {
            id: Date.now().toString(),
            content: data.text,
            color: '#ffffff',
            size: 100,
            position: 'front-center',
            font: 'bold',
          }
          setConfig(prev => ({ ...prev, ...patch, texts: [...prev.texts, layer] }))
        }
        setAiSuggestion(`Applied: ${data.bodyColor} body, "${data.text ?? ''}" text`)
      }
    } catch (err) {
      console.error('AI assist error:', err)
      setAiSuggestion('AI error. Try again.')
    } finally {
      setAiLoading(false)
    }
  }, [])

  const handleSave = useCallback(() => {
    setSaved(true)
    const designConfig = {
      ...config,
      garmentType: state?.garmentType ?? 'T-Shirt',
      conceptLabel: state?.conceptLabel ?? '',
      timestamp: new Date().toISOString(),
    }
    setTimeout(() => {
      navigate('/reinvent/schedule', {
        state: {
          designConfig,
          fromCustomizer: true,
          garmentType: state?.garmentType ?? 'T-Shirt',
        },
      })
    }, 900)
  }, [config, navigate, state])

  const HUD_ITEMS: { icon: string; label: string; panel: ActivePanel }[] = [
    { icon: 'palette', label: 'Color', panel: 'color' },
    { icon: 'gradient', label: 'Gradient', panel: 'gradient' },
    { icon: 'title', label: 'Text', panel: 'text' },
    { icon: 'checkroom', label: 'Style', panel: 'style' },
    { icon: 'psychology', label: 'AI Assist', panel: 'ai' },
  ]

  return (
    <div className="fixed inset-0 bg-[#0d0d0d] flex flex-col overflow-hidden">

      {/* ─── Top Nav ─── */}
      <nav className="flex items-center justify-between px-4 py-3 z-50 bg-gradient-to-b from-black/80 to-transparent absolute top-0 left-0 right-0">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white"
        >
          <span className="material-icons-round text-lg">arrow_back</span>
        </button>
        <div className="text-center">
          <p className="text-white font-bold text-sm tracking-widest uppercase">3D Studio</p>
          <p className="text-white/40 text-[10px] uppercase tracking-wider">
            {state?.conceptLabel ?? 'Custom Design'}
          </p>
        </div>
        <button
          onClick={() => update({ lighting: config.lighting === 'studio' ? 'outdoor' : 'studio' })}
          className="w-9 h-9 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white"
          title="Toggle lighting"
        >
          <span className="material-icons-round text-lg">
            {config.lighting === 'studio' ? 'wb_incandescent' : 'wb_sunny'}
          </span>
        </button>
      </nav>

      {/* ─── 3D Canvas ─── */}
      <div className="flex-1 w-full">
        <Canvas
          camera={{ position: [0, 0, 4.5], fov: 45 }}
          shadows
          gl={{ preserveDrawingBuffer: true, antialias: true }}
        >
          <Suspense fallback={null}>
            <Scene config={config} />
          </Suspense>
        </Canvas>
      </div>

      {/* ─── Gesture hint ─── */}
      <div className="absolute bottom-[180px] left-1/2 -translate-x-1/2 text-white/25 text-[10px] flex items-center gap-1 pointer-events-none">
        <span className="material-icons-round text-sm">swipe</span>
        Drag to rotate
      </div>

      {/* ─── Style badge ─── */}
      <div className="absolute top-16 right-4 flex flex-col gap-2 z-40">
        <div className="bg-white/10 backdrop-blur rounded-full px-2.5 py-1 text-white text-[10px] font-bold uppercase tracking-wider">
          {config.style}
        </div>
        <div className="bg-white/10 backdrop-blur rounded-full px-2.5 py-1 text-white text-[10px] font-bold uppercase tracking-wider">
          {config.lighting}
        </div>
      </div>

      {/* ─── HUD Toolbar ─── */}
      <div className="absolute bottom-[88px] left-0 right-0 z-50">
        <div className="flex justify-center gap-3 px-4">
          {HUD_ITEMS.map((item) => (
            <button
              key={item.panel}
              onClick={() => togglePanel(item.panel)}
              className={`flex flex-col items-center gap-1 w-14 h-14 rounded-2xl border transition-all ${
                activePanel === item.panel
                  ? 'bg-[#008f39] border-[#008f39] text-white shadow-lg shadow-green-800/50'
                  : 'bg-white/10 border-white/20 text-white/70 backdrop-blur'
              }`}
            >
              <span className="material-icons-round text-xl mt-2">{item.icon}</span>
              <span className="text-[9px] font-bold leading-none mb-1">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ─── Save Button ─── */}
      <div className="absolute bottom-[16px] left-0 right-0 px-4 z-50">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleSave}
          disabled={saved}
          className="w-full bg-[#008f39] text-white font-bold py-3.5 rounded-xl text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-green-900/40"
        >
          {saved
            ? <><span className="material-icons-round text-lg">check_circle</span> Saved!</>
            : <><span className="material-icons-round text-lg">save</span> Save & Continue</>
          }
        </motion.button>
      </div>

      {/* ─── Panels ─── */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            key={activePanel}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 z-[60] bg-[#111]/95 backdrop-blur-xl rounded-t-3xl border-t border-white/10 max-h-[60vh] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3 mb-4" />

            {/* ── Color Panel ── */}
            {activePanel === 'color' && (
              <div className="px-5 pb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-bold text-sm uppercase tracking-wider">Color</h3>
                  <div className="flex gap-2">
                    {(['body', 'sleeve'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => setColorTarget(t)}
                        className={`text-[11px] px-3 py-1 rounded-full font-semibold transition-all ${
                          colorTarget === t ? 'bg-[#008f39] text-white' : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {t === 'body' ? 'Body' : 'Sleeve'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-3 mb-4">
                  {SWATCHES.map(c => (
                    <button
                      key={c}
                      onClick={() => update(colorTarget === 'body' ? { bodyColor: c } : { sleeveColor: c })}
                      style={{ backgroundColor: c }}
                      className={`w-full aspect-square rounded-xl border-2 transition-transform active:scale-90 ${
                        (colorTarget === 'body' ? config.bodyColor : config.sleeveColor) === c
                          ? 'border-[#008f39] scale-105' : 'border-white/10'
                      }`}
                    />
                  ))}
                </div>
                <label className="block mb-1 text-white/50 text-[11px] uppercase tracking-wide">Custom hex</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={colorTarget === 'body' ? config.bodyColor : config.sleeveColor}
                    onChange={e => update(colorTarget === 'body' ? { bodyColor: e.target.value } : { sleeveColor: e.target.value })}
                    className="w-12 h-10 rounded-xl border-0 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={colorTarget === 'body' ? config.bodyColor : config.sleeveColor}
                    onChange={e => {
                      if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value))
                        update(colorTarget === 'body' ? { bodyColor: e.target.value } : { sleeveColor: e.target.value })
                    }}
                    className="flex-1 bg-white/10 text-white rounded-xl px-3 text-sm font-mono outline-none"
                  />
                </div>
                <button
                  onClick={() => update({ bodyColor: config.bodyColor, sleeveColor: config.bodyColor })}
                  className="mt-3 text-[11px] text-[#008f39] font-semibold"
                >
                  Apply to both body & sleeve
                </button>
              </div>
            )}

            {/* ── Gradient Panel ── */}
            {activePanel === 'gradient' && (
              <div className="px-5 pb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-bold text-sm uppercase tracking-wider">Gradient</h3>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div
                      onClick={() => update({ useGradient: !config.useGradient })}
                      className={`w-10 h-5 rounded-full transition-colors ${config.useGradient ? 'bg-[#008f39]' : 'bg-white/20'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full m-0.5 transition-transform ${config.useGradient ? 'translate-x-5' : ''}`} />
                    </div>
                    <span className="text-white/60 text-xs">{config.useGradient ? 'On' : 'Off'}</span>
                  </label>
                </div>
                <div className="space-y-4">
                  <div className="h-12 rounded-xl" style={{
                    background: `linear-gradient(${config.gradientAngle}deg, ${config.gradientStart}, ${config.gradientEnd})`
                  }} />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-1">Start</label>
                      <input type="color" value={config.gradientStart}
                        onChange={e => update({ gradientStart: e.target.value })}
                        className="w-full h-10 rounded-xl border-0 cursor-pointer" />
                    </div>
                    <div>
                      <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-1">End</label>
                      <input type="color" value={config.gradientEnd}
                        onChange={e => update({ gradientEnd: e.target.value })}
                        className="w-full h-10 rounded-xl border-0 cursor-pointer" />
                    </div>
                  </div>
                  <div>
                    <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-1">
                      Angle: {config.gradientAngle}°
                    </label>
                    <input type="range" min={0} max={360} value={config.gradientAngle}
                      onChange={e => update({ gradientAngle: parseInt(e.target.value) })}
                      className="w-full accent-[#008f39]" />
                  </div>
                  <button
                    onClick={() => update({ useGradient: true })}
                    className="w-full bg-[#008f39] text-white py-2.5 rounded-xl text-sm font-bold"
                  >
                    Apply Gradient
                  </button>
                </div>
              </div>
            )}

            {/* ── Text Panel ── */}
            {activePanel === 'text' && (
              <div className="px-5 pb-6">
                <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Add Text</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newText}
                    onChange={e => setNewText(e.target.value)}
                    placeholder="Type your text..."
                    maxLength={28}
                    className="w-full bg-white/10 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-1">Text color</label>
                      <input type="color" value={newTextColor}
                        onChange={e => setNewTextColor(e.target.value)}
                        className="w-full h-10 rounded-xl border-0 cursor-pointer" />
                    </div>
                    <div>
                      <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-1">Size: {newTextSize}</label>
                      <input type="range" min={60} max={220} value={newTextSize}
                        onChange={e => setNewTextSize(parseInt(e.target.value))}
                        className="w-full mt-2 accent-[#008f39]" />
                    </div>
                  </div>
                  <div>
                    <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-2">Position</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['front-top', 'front-center', 'front-bottom', 'back'] as const).map(pos => (
                        <button
                          key={pos}
                          onClick={() => setNewTextPos(pos)}
                          className={`py-2 rounded-xl text-[11px] font-semibold transition-all ${
                            newTextPos === pos ? 'bg-[#008f39] text-white' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {pos.replace(/-/g, ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-2">Font style</label>
                    <div className="flex gap-2">
                      {(['normal', 'bold', 'italic'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setNewTextFont(f)}
                          className={`flex-1 py-2 rounded-xl text-[11px] font-semibold transition-all ${
                            newTextFont === f ? 'bg-[#008f39] text-white' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={addText}
                    disabled={!newText.trim()}
                    className="w-full bg-[#008f39] disabled:opacity-40 text-white py-3 rounded-xl text-sm font-bold"
                  >
                    Add to Shirt
                  </button>
                  {config.texts.length > 0 && (
                    <div className="mt-2 space-y-2">
                      <p className="text-white/40 text-[11px] uppercase tracking-wide">Current layers</p>
                      {config.texts.map(t => (
                        <div key={t.id} className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2">
                          <span className="text-white text-xs truncate max-w-[200px]">"{t.content}"</span>
                          <button onClick={() => removeText(t.id)} className="text-red-400 ml-2">
                            <span className="material-icons-round text-base">delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Style Panel ── */}
            {activePanel === 'style' && (
              <div className="px-5 pb-6">
                <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Style & Fabric</h3>
                <div className="space-y-5">
                  <div>
                    <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-2">Fit</label>
                    <div className="flex gap-3">
                      {(['regular', 'oversized'] as const).map(s => (
                        <button
                          key={s}
                          onClick={() => update({ style: s })}
                          className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex flex-col items-center gap-1 ${
                            config.style === s ? 'bg-[#008f39] text-white' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          <span className="material-icons-round text-2xl">
                            {s === 'regular' ? 'checkroom' : 'expand'}
                          </span>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-2">Fabric pattern</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['solid', 'grid', 'stripes', 'dots'] as const).map(p => (
                        <button
                          key={p}
                          onClick={() => update({ fabricPattern: p })}
                          className={`py-3 rounded-xl text-sm font-semibold transition-all ${
                            config.fabricPattern === p ? 'bg-[#008f39] text-white' : 'bg-white/10 text-white/60'
                          }`}
                        >
                          {p.charAt(0).toUpperCase() + p.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── AI Assist Panel ── */}
            {activePanel === 'ai' && (
              <div className="px-5 pb-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-icons-round text-[#008f39] text-xl">psychology</span>
                  <h3 className="text-white font-bold text-sm uppercase tracking-wider">AI Assist</h3>
                </div>
                <p className="text-white/50 text-xs mb-4 leading-relaxed">
                  Pick a mood and UCB AI will suggest a color scheme, gradient, and slogan for your shirt.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {AI_PROMPTS.map(prompt => (
                    <motion.button
                      key={prompt}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAiAssist(prompt)}
                      disabled={aiLoading}
                      className="py-3 px-3 rounded-xl text-xs font-semibold bg-white/10 text-white/70 hover:bg-white/20 transition-all text-left"
                    >
                      {aiLoading ? (
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 border border-white/40 border-t-[#008f39] rounded-full animate-spin" />
                          Thinking...
                        </span>
                      ) : (
                        <>
                          <span className="material-icons-round text-[#008f39] text-sm block mb-1">auto_awesome</span>
                          {prompt}
                        </>
                      )}
                    </motion.button>
                  ))}
                </div>
                {aiSuggestion && (
                  <div className="bg-[#008f39]/20 border border-[#008f39]/30 rounded-xl px-3 py-2 text-xs text-[#008f39] font-semibold">
                    {aiSuggestion}
                  </div>
                )}
                <div className="mt-4">
                  <label className="text-white/50 text-[11px] uppercase tracking-wide block mb-2">Custom prompt</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. vintage Japanese streetwear"
                      id="custom-ai-prompt"
                      className="flex-1 bg-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                    <button
                      onClick={() => {
                        const el = document.getElementById('custom-ai-prompt') as HTMLInputElement
                        if (el?.value) handleAiAssist(el.value)
                      }}
                      className="bg-[#008f39] text-white px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      Go
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop close */}
      {activePanel && (
        <div
          className="absolute inset-0 z-[55]"
          style={{ bottom: '300px' }}
          onClick={() => setActivePanel(null)}
        />
      )}
    </div>
  )
}
