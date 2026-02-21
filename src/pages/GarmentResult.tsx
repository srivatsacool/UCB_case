import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback, useRef } from 'react'
import { generateRedesignImage, type GarmentAnalysis, type RedesignConcept } from '../lib/gemini'

const difficultyColor: Record<string, string> = {
  Easy: 'bg-green-100 text-green-700',
  Medium: 'bg-amber-100 text-amber-700',
  Hard: 'bg-red-100 text-red-700',
}

const FALLBACK: GarmentAnalysis = {
  garmentType: 'Denim Jacket',
  color: 'Indigo Blue',
  condition: 'Lightly Worn',
  concepts: [
    { id: 'concept_1', label: 'Urban Patchwork', style: 'Streetwear', description: 'Transform the classic indigo denim jacket into a bold streetwear statement by adding contrasting fabric patches across the shoulders and cuffs. Raw-edge distressing and embroidered accents give it a couture-grunge finish.', prompt: 'Indigo denim jacket transformed with patchwork fabric panels in earth tones, raw edge distressing, embroidered motifs, streetwear editorial style, sustainable fashion photography, clean white background', ecoScore: 88, difficulty: 'Medium', tags: ['Patchwork', 'Streetwear', 'Upcycled'] },
    { id: 'concept_2', label: 'Botanical Bloom', style: 'Boho-Chic', description: 'Hand-painted botanical motifs bloom across the back panel, transforming this indigo denim piece into a wearable canvas. Sustainable dyes and linen appliques create a garden-fresh, bohemian aesthetic.', prompt: 'Indigo denim jacket with hand-painted botanical floral motifs, sustainable natural dye, linen appliques, boho chic fashion editorial, upcycled garment clean white background', ecoScore: 93, difficulty: 'Easy', tags: ['Botanical', 'Boho', 'Handpainted'] },
    { id: 'concept_3', label: 'Utility Vest', style: 'Minimalist', description: 'The sleeves are removed and repurposed into a coordinating belt, while recycled cargo pockets are added to the body. A functional utility vest perfect for outdoor-urban crossover styling.', prompt: 'Indigo denim jacket redesigned as sleeveless utility vest, added cargo pockets, coordinating belt from sleeves, minimalist outdoor urban style, sustainable fashion studio photo, white background', ecoScore: 96, difficulty: 'Hard', tags: ['Utility', 'Minimalist', 'Zero-Waste'] },
    { id: 'concept_4', label: 'Y2K Revival', style: 'Y2K', description: 'Bedazzled with rhinestone constellation patterns and cropped to a micro-length, this jacket gets a Y2K makeover. Contrast stitching in silver thread and oversized silver buttons complete the retrofuturist look.', prompt: 'Indigo denim micro-cropped jacket with rhinestone embellishments, Y2K fashion aesthetic, silver buttons, contrast stitching, studio editorial photography, clean background', ecoScore: 79, difficulty: 'Medium', tags: ['Y2K', 'Rhinestone', 'Upcycled'] },
    { id: 'concept_5', label: 'Cottagecore Dream', style: 'Cottagecore', description: 'Soft floral fabric panels are inserted along the seams, and antique lace trim replaces the cuffs and collar, creating an enchanting cottage-aesthetic hybrid of denim and florals.', prompt: 'Indigo denim jacket with floral fabric panel inserts, antique lace trim on cuffs and collar, cottagecore aesthetic, romantic sustainable fashion editorial, soft natural light, white background', ecoScore: 91, difficulty: 'Easy', tags: ['Cottagecore', 'Lace', 'Floral'] },
  ],
}

// Convert a blob/object URL to base64
async function urlToBase64(url: string): Promise<{ base64: string; mimeType: string } | null> {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        const [header, base64] = result.split(',')
        const mimeType = header.match(/:(.*?);/)?.[1] ?? 'image/jpeg'
        resolve({ base64, mimeType })
      }
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

export default function GarmentResult() {
  const navigate = useNavigate()
  const location = useLocation()

  const state = location.state as { analysis?: GarmentAnalysis; imageUrl?: string } | null
  const analysis: GarmentAnalysis = state?.analysis ?? FALLBACK
  const uploadedImageUrl: string | null = state?.imageUrl ?? null

  const [selected, setSelected] = useState<string>(analysis.concepts[0]?.id ?? '')
  const [imageStates, setImageStates] = useState<Record<string, { status: string; url?: string }>>(() =>
    Object.fromEntries(analysis.concepts.map((c) => [c.id, { status: 'idle' }]))
  )

  // Cache the converted base64 so we only convert once
  const sourceImageRef = useRef<{ base64: string; mimeType: string } | null>(null)

  const generateImage = useCallback(async (concept: RedesignConcept) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      setImageStates((prev) => ({ ...prev, [concept.id]: { status: 'error' } }))
      return
    }
    setImageStates((prev) => ({ ...prev, [concept.id]: { status: 'loading' } }))
    try {
      // Convert uploaded image to base64 once and cache it
      if (!sourceImageRef.current && uploadedImageUrl) {
        sourceImageRef.current = await urlToBase64(uploadedImageUrl)
      }
      const src = sourceImageRef.current
      const url = await generateRedesignImage(concept.prompt, src?.base64, src?.mimeType)
      setImageStates((prev) => ({ ...prev, [concept.id]: { status: 'done', url } }))
    } catch (err) {
      console.error('Image gen error:', err)
      setImageStates((prev) => ({ ...prev, [concept.id]: { status: 'error' } }))
    }
  }, [uploadedImageUrl])

  useEffect(() => {
    const concept = analysis.concepts.find((c) => c.id === selected)
    if (concept && imageStates[concept.id]?.status === 'idle') {
      generateImage(concept)
    }
  }, [selected, analysis.concepts, imageStates, generateImage])

  const current: RedesignConcept | undefined = analysis.concepts.find((c) => c.id === selected)
  if (!current) return null
  const imgState = imageStates[current.id]

  const handleSelectConcept = (id: string) => {
    setSelected(id)
    const concept = analysis.concepts.find((c) => c.id === id)
    if (concept && imageStates[id]?.status === 'idle') generateImage(concept)
  }

  return (
    <div className="pb-28 bg-gray-50 min-h-dvh">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('/reinvent')} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <span className="font-display font-bold text-lg text-[#008f39]">AI Redesigns</span>
          <button
            onClick={async () => {
              const text = `Check out my AI-redesigned ${current.label} by UCB ReWear AI! 🌿 Eco Score: ${current.ecoScore}/100\n#UCBReWear #CircularFashion`
              if (navigator.share) await navigator.share({ title: `UCB ReWear AI — ${current.label}`, text })
              else { await navigator.clipboard.writeText(text); alert('Copied!') }
            }}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <span className="material-icons-round text-2xl">share</span>
          </button>
        </div>
      </nav>

      {/* Garment header */}
      <header className="px-6 pt-5 pb-4 bg-white border-b border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <h1 className="font-display text-2xl font-bold">{analysis.garmentType}</h1>
          <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${difficultyColor[current.difficulty]}`}>
            {current.difficulty}
          </span>
        </div>
        <p className="text-sm text-gray-400">{analysis.color} · {analysis.condition} · {analysis.concepts.length} concepts generated</p>
      </header>

      {/* Before vs AI Generated */}
      <section className="px-4 pt-5 mb-4">
        <div className="grid grid-cols-2 gap-3">
          {/* Original */}
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Your Photo</p>
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-200 shadow-sm">
              {uploadedImageUrl ? (
                <img src={uploadedImageUrl} alt="Original garment" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <span className="material-icons-round text-5xl">image</span>
                </div>
              )}
            </div>
          </div>

          {/* AI generated */}
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-bold text-[#008f39] uppercase tracking-widest pl-1">AI Redesign</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id + imgState.status}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-900 shadow-sm relative"
              >
                {imgState.status === 'loading' && (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white px-4 text-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                      className="w-10 h-10 border-[3px] border-white/20 border-t-[#008f39] rounded-full mb-3"
                    />
                    <p className="text-xs text-white/70 leading-tight">AI is transforming<br />your garment...</p>
                  </div>
                )}
                {imgState.status === 'done' && imgState.url && (
                  <img src={imgState.url} alt={current.label} className="w-full h-full object-cover" />
                )}
                {imgState.status === 'error' && (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/60 text-center px-3">
                    <span className="material-icons-round text-4xl mb-2 text-[#008f39]">auto_fix_high</span>
                    <p className="text-xs font-semibold leading-tight">{current.label}</p>
                    <p className="text-[10px] mt-2 opacity-40 leading-tight">Image generation requires<br/>an eligible API key</p>
                    <button
                      onClick={() => { setImageStates((p) => ({ ...p, [current.id]: { status: 'idle' } })) }}
                      className="mt-3 text-[10px] border border-[#008f39]/40 text-[#008f39] px-3 py-1.5 rounded-full"
                    >
                      Retry
                    </button>
                  </div>
                )}
                {imgState.status === 'idle' && (
                  <div className="w-full h-full flex items-center justify-center">
                    <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-8 h-8 border-2 border-[#008f39] border-t-transparent rounded-full" />
                  </div>
                )}
                {/* Eco badge */}
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-full flex items-center gap-1">
                  <span className="material-icons-round text-[#008f39] text-xs">eco</span>
                  <span className="text-[10px] font-bold text-[#008f39]">{current.ecoScore}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Concept tabs — horizontal scroll for 5 concepts */}
      <section className="px-4 mb-4">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-semibold">
          {analysis.concepts.length} Concepts — Pick One
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {analysis.concepts.map((c) => {
            const st = imageStates[c.id]
            return (
              <button
                key={c.id}
                onClick={() => handleSelectConcept(c.id)}
                className={`flex-shrink-0 w-24 py-3 px-2 rounded-xl border-2 text-[10px] font-bold transition-all text-center relative ${
                  selected === c.id
                    ? 'border-[#008f39] bg-white text-[#008f39] shadow-sm'
                    : 'border-gray-100 bg-white text-gray-500'
                }`}
              >
                <span className="block text-base mb-0.5">
                  {c.difficulty === 'Easy' ? '✅' : c.difficulty === 'Medium' ? '⚡' : '🔥'}
                </span>
                <span className="leading-tight block">{c.label}</span>
                <span className="block text-gray-400 mt-0.5">{c.style}</span>
                {st?.status === 'loading' && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#008f39] animate-pulse" />}
                {st?.status === 'done' && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#008f39]" />}
              </button>
            )
          })}
        </div>
      </section>

      {/* Generate all */}
      <section className="px-4 mb-5">
        <button
          onClick={() => analysis.concepts.forEach((c) => {
            if (imageStates[c.id]?.status === 'idle' || imageStates[c.id]?.status === 'error') generateImage(c)
          })}
          className="w-full border border-[#008f39] text-[#008f39] font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 hover:bg-green-50 transition-colors"
        >
          <span className="material-icons-round text-base">auto_awesome</span>
          Generate All {analysis.concepts.length} Redesigns from Your Photo
        </button>
      </section>

      {/* AI description */}
      <section className="px-4 mb-5">
        <AnimatePresence mode="wait">
          <motion.div key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-icons-round text-[#008f39] text-lg">psychology</span>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">AI Design Vision</p>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">{current.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {current.tags.map((tag) => (
                <span key={tag} className="text-[10px] bg-green-100 text-[#008f39] font-semibold px-2.5 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Stats */}
      <section className="px-4 mb-5">
        <div className="bg-white rounded-2xl p-4 grid grid-cols-3 divide-x divide-gray-100 text-center shadow-sm">
          {[['Eco Score', `${current.ecoScore}/100`], ['Difficulty', current.difficulty], ['Style', current.style]].map(([lbl, val]) => (
            <div key={lbl} className="px-2">
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">{lbl}</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">{val}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Generation prompt */}
      <section className="px-4 mb-5">
        <details className="group">
          <summary className="text-xs text-gray-400 cursor-pointer select-none flex items-center gap-1">
            <span className="material-icons-round text-sm group-open:rotate-90 transition-transform">chevron_right</span>
            View AI Generation Prompt
          </summary>
          <div className="mt-2 bg-gray-900 rounded-xl p-4">
            <p className="text-xs text-gray-300 font-mono leading-relaxed">{current.prompt}</p>
          </div>
        </details>
      </section>

      {/* CTAs */}
      <section className="px-4 space-y-3 pb-4">
        {/* 3D Customize — primary new CTA */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/customize', {
            state: {
              garmentType: analysis.garmentType,
              color: analysis.color,
              conceptLabel: current.label,
              conceptStyle: current.style,
              uploadedImageUrl,
              designImageUrl: imgState.status === 'done' ? imgState.url : null,
            },
          })}
          className="w-full bg-gradient-to-r from-[#008f39] to-[#00b34a] text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-green-200"
        >
          <span className="material-icons-round text-xl">view_in_ar</span>
          3D Customize
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/ar-tryon', {
            state: {
              conceptLabel: current.label,
              conceptStyle: current.style,
              garmentImageUrl: imgState.status === 'done' ? imgState.url : uploadedImageUrl,
              ecoScore: current.ecoScore,
            },
          })}
          className="w-full bg-black text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <span className="material-icons-round text-xl">camera</span>
          Try On in AR
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/reinvent/schedule')}
          className="w-full border-2 border-[#008f39] text-[#008f39] font-bold py-3.5 rounded-xl text-sm uppercase tracking-widest"
        >
          Request This Redesign
        </motion.button>
        <button onClick={() => navigate('/reinvent')} className="w-full border border-gray-200 text-gray-600 font-medium py-3 rounded-xl text-sm">
          Upload Another Outfit
        </button>
      </section>
    </div>
  )
}
