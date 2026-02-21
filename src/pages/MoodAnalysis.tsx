import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { analyzeMood } from '../lib/gemini'

const moodEmoji: Record<string, string> = {
  Bold: '🔥', Cozy: '☁️', Pro: '💼', Party: '✨', Calm: '🌿',
}

interface MoodResult {
  colorPalette: string[]
  outfitName: string
  reasoning: string
  stylingTips: string[]
}

// Fallback static data if API is not configured
const FALLBACK_MAP: Record<string, MoodResult> = {
  Bold: { colorPalette: ['#FF4D00', '#FFB830', '#1A1A1A'], outfitName: 'Urban Sunshine Knit', reasoning: 'Bold energy calls for warm, fiery tones that command attention.', stylingTips: ['Pair with structured silhouettes', 'Add a black belt for contrast', 'Choose matte fabrics over shimmer'] },
  Cozy: { colorPalette: ['#B5C4D4', '#D6E8EE', '#7B9EB0'], outfitName: 'Soft Cloud Cardigan', reasoning: 'Muted sky blues evoke calmness and warmth — ideal for a relaxed day.', stylingTips: ['Opt for oversized fits', 'Layer with neutral tones', 'Soft knit textures work best'] },
  Pro: { colorPalette: ['#2B2D42', '#6B6F7E', '#EDF2F4'], outfitName: 'Structured Blazer Set', reasoning: 'Deep navy and cool grey project clarity and confidence.', stylingTips: ['Keep accessories minimal', 'Choose tailored cuts', 'Stick to a two-tone maximum'] },
  Party: { colorPalette: ['#F72585', '#7209B7', '#4CC9F0'], outfitName: 'Iridescent Sequin Top', reasoning: 'Vibrant magenta and neon cyan are made for the spotlight.', stylingTips: ['One statement piece is enough', 'Pair with solid bottoms', 'Choose metallic accessories'] },
  Calm: { colorPalette: ['#52B788', '#95D5B2', '#D8F3DC'], outfitName: 'Linen Sage Wrap', reasoning: 'Earth-toned greens connect you to nature and invite stillness.', stylingTips: ['Natural fabrics like linen or cotton', 'Avoid patterns — keep it solid', 'Earth-toned accessories only'] },
}

export default function MoodAnalysis() {
  const navigate = useNavigate()
  const location = useLocation()
  const mood = (location.state as { mood?: string })?.mood || 'Bold'

  const [journal, setJournal] = useState('')
  const [result, setResult] = useState<MoodResult | null>(FALLBACK_MAP[mood] ?? FALLBACK_MAP['Bold'])
  const [loading, setLoading] = useState(false)
  const [refining, setRefining] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Auto-call Gemini on mount if API key is configured
  useEffect(() => {
    const key = import.meta.env.VITE_GEMINI_API_KEY
    if (!key || key === 'your_gemini_api_key_here') return
    callGemini()
  }, [mood])

  const callGemini = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await analyzeMood(mood, journal)
      setResult(data)
    } catch (err) {
      console.error('Mood API error:', err)
      setError('Could not reach AI. Showing default palette.')
      setResult(FALLBACK_MAP[mood] ?? FALLBACK_MAP['Bold'])
    } finally {
      setLoading(false)
    }
  }

  const refineWithJournal = async () => {
    if (!journal.trim()) return
    setRefining(true)
    setError(null)
    try {
      const data = await analyzeMood(mood, journal)
      setResult(data)
    } catch (err) {
      setError('Refinement failed. Keeping current suggestion.')
    } finally {
      setRefining(false)
    }
  }

  return (
    <div className="pb-28">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex items-center">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 mr-3">
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <h1 className="font-display font-bold text-base">Mood Alignment</h1>
          {loading && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="ml-auto w-5 h-5 border-2 border-[#008f39] border-t-transparent rounded-full"
            />
          )}
        </div>
      </nav>

      <header className="px-6 pt-6 pb-4 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-5xl mb-2"
        >
          {moodEmoji[mood] ?? '✨'}
        </motion.div>
        <h1 className="font-display text-2xl font-bold">{mood} Mood</h1>
        <p className="text-sm text-gray-400 mt-1">
          {loading ? 'AI is generating your mood palette...' : 'UCB AI curated this look for you'}
        </p>
      </header>

      {error && (
        <div className="mx-4 mb-3 text-xs bg-amber-50 text-amber-700 border border-amber-200 px-4 py-2.5 rounded-xl">
          {error}
        </div>
      )}

      {/* Color Palette */}
      <section className="px-6 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-semibold">AI Mood Palette</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={result?.colorPalette?.join('') ?? 'loading'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            {loading
              ? [1, 2, 3].map((i) => (
                  <div key={i} className="flex-1 h-16 rounded-2xl bg-gray-200 animate-pulse" />
                ))
              : result?.colorPalette.map((color) => (
                  <motion.div
                    key={color}
                    initial={{ scale: 0, y: 10 }}
                    animate={{ scale: 1, y: 0 }}
                    className="flex-1 h-16 rounded-2xl shadow-md relative group"
                    style={{ backgroundColor: color }}
                  >
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono text-white font-bold drop-shadow">
                      {color}
                    </span>
                  </motion.div>
                ))}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Outfit Recommendation */}
      <section className="px-4 mb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={result?.outfitName ?? 'loading'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-50 rounded-2xl p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">Recommended Outfit</p>
                <h2 className="font-display text-xl font-bold">
                  {loading ? <span className="text-gray-300">Generating...</span> : result?.outfitName}
                </h2>
              </div>
              <div className="bg-green-100 px-2.5 py-1.5 rounded-xl">
                <p className="text-xs font-bold text-[#008f39]">AI Match</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {loading ? (
                <span className="text-gray-300">Analysing your mood with color psychology...</span>
              ) : (
                result?.reasoning
              )}
            </p>

            {/* Styling Tips */}
            {!loading && result?.stylingTips && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Styling Tips</p>
                {result.stylingTips.map((tip) => (
                  <div key={tip} className="flex items-start gap-2">
                    <span className="material-icons-round text-[#008f39] text-sm flex-shrink-0 mt-0.5">check_circle</span>
                    <p className="text-xs text-gray-600">{tip}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <span className="text-xs bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full">#{mood}</span>
              <span className="text-xs bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full">#Sustainable</span>
              <span className="text-xs bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full">#UCBStyle</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Journal Entry */}
      <section className="px-4 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2 font-semibold">Refine with a Journal Entry</p>
        <textarea
          value={journal}
          onChange={(e) => setJournal(e.target.value)}
          rows={3}
          placeholder="Describe how you're feeling in more detail... AI will refine your palette."
          className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#008f39] focus:border-transparent resize-none"
        />
        {journal.trim() && (
          <motion.button
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.97 }}
            onClick={refineWithJournal}
            disabled={refining}
            className="mt-2 w-full bg-gray-900 text-white py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {refining ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                />
                Refining palette...
              </>
            ) : (
              <>
                <span className="material-icons-round text-sm">psychology</span>
                Refine with UCB AI →
              </>
            )}
          </motion.button>
        )}
      </section>

      {/* CTAs */}
      <section className="px-4 space-y-3">
        <motion.button
          whileTap={{ scale: 0.97 }}
          className="w-full bg-[#008f39] text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest"
        >
          Save This Look
        </motion.button>
        <button
          onClick={() => navigate('/reinvent')}
          className="w-full border border-gray-200 text-gray-600 font-medium py-3 rounded-xl text-sm"
        >
          ReInvent an Old Outfit Instead
        </button>
      </section>
    </div>
  )
}
