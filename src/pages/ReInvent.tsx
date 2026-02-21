import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useRef, useState } from 'react'
import { analyzeGarment, type GarmentAnalysis } from '../lib/gemini'

const loadingSteps = [
  'Detecting garment type...',
  'Analysing fabric texture...',
  'Mapping sustainable redesign paths...',
  'Generating 3 redesign concepts...',
  'Almost ready...',
]

const recentRedesigns = [
  {
    before: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCjpuG9crWAxrTbX0mvoT4o5s_UEa2TPhHEebUs-WRkbLsMtQWrtlkjHDGVJcqWGZozqe8KfXSdKeUhPy6jPWsvJrRN5IC6rR4BSqqRDatlhjEQ9_g9z9ZaCVix0VUAnQlsyCJCWODB0cPM5B0IJRqpEhyNRk77bFfrn8DCbZXnRYChhSDExDnTMX8xQL5PV1lb61kRj6c_b62zZYu_peK4yML6yNPD5TKSBonj-tdH5A6n23oPHc8rS0GsSVxn3_GfYdvDUqUkU8Q',
    after: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDgeLsjQOq6dOslVBsx1aUUssUWMa2cf32xtW6DE2Y1FIj_LQE2LkAChC-EC6H_NX2tLsL0qqAk1MEbWziYvN-g9_yAzsfUguoM_5vrYouMCKCYZwDF-UnduRt-nxCe3kmUD01xUJXBAC0ZPaA-TXZ35JLf3Vdq7dnHIerQgNSiq-IEaW1K5gzyFuZIyJq_Xra3XhIaSgKt6SeJVDrM6hD35Iw5Pi1RCrIpTq_Fhor8gsOOxpL_XH-Ila41iZjUT7bzSYjf0tbh55g',
    score: 94, label: 'Denim Jacket', style: 'Patchwork', user: 'Elena R.', time: '2h ago',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAp8NoWA_ImUl0tHBNB52oVwz0QEkZdMtZs_8hHwtADc2m0cXsDlWNLxNRP0VPbSpmNKexdixbNJ17car6q3ZqE0BQIQ9qB_JXxN1Cnbse-6yf5Ee5m7Cnm3j0ALeVt9r_vGB_6LzCZ0HoErZh9Gl4pXgM95n5cHiIomplDs8l0w-ZqjiHHSk12yf5CLgXV7R2CGA3qZVFrokmBC34uTo9bsj2cEcqWbsXe6TQitS2nyblGSMet7hyXUh8gfkaOFWAa6kwNioBsYdo'
  },
  {
    before: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDmjQISjHAlqrglaTMMIsR8a2xyIUhaguOGrTwEhdkDgt8JcsThzh9eEoIIHbPQPwdzr6qn70-ZbnmR74Co768WZlysw5ZSwZnCG58uqxS39yqvE_VSNQ4OLGBzhjXtFAkW4eTCQNeWRsy8khMVGbynFhFislFfKVYfLDLE_l1U9jUkQpKWSSY-JeK4DNKf1QPOIj6V2XmziHwydCNw-4M8jKTNlL_vAM2ZlQ-_uAmuF9xSd4kmJfBYiwCemI3GirusmwXAS1xgQ5A',
    after: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDu3bES_WmTPVB5R2jqa36elmpWnO6Z9OAZrXuDP4CQcJMrCa7nNXUEEqKdKDMOhK65Knf14HYC6ROgXiirgaqXTj7D7pxLSh839-6uMfhJJJ6eKj3ZxBvs0UPdhuLewrKTJ5Gn_rAFwdSYDJNt0JIdJnJzns1cwidif1ehxhmZopWcbAmIxCC_HM6R8QtjOxzuTRR_K5sZEcp7kn_zwDlEVSbdOobgj9BQDSm__NGPYfo4rzCuXyQczxjv2HukZXDw_kTpWFnkmsY',
    score: 88, label: 'Cotton Tee', style: 'Tie-Dye AI', user: 'Marc J.', time: '5h ago',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA3UHDTvnAMSyyQbyrV10hhn5aem96BaphsEzTTHjCjBt_7TulvbUABFvW1uBoqvM5OuVb3Uq9dD-BzK6StHbiA-UNgbQfHA2hWcDfIdfJsEokG-YLV4OUeD0FvL6hV0gCQ7WV5x_jWmiC38scsIlfldrfTg_X1oKYXfFcjQMpdZwqfWfS1oQsrvBozjGH0jPLBAtq-Lb9laxOMF6PJNtFwjoP1Y0WQP3eU9adJGSwOd0lY_Vqy30tdVhdmmxgQdF6ZeSXEMMpN7Yo'
  },
]

export default function ReInvent() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const url = URL.createObjectURL(file)
    setPreview(url)
    setLoading(true)
    setError(null)

    // Cycle through loading steps for UX
    let step = 0
    const stepInterval = setInterval(() => {
      step = Math.min(step + 1, loadingSteps.length - 1)
      setLoadingStep(step)
    }, 1200)

    try {
      // --- REAL Gemini API call ---
      const analysis: GarmentAnalysis = await analyzeGarment(file)

      clearInterval(stepInterval)
      setLoading(false)

      // Pass the full AI analysis to the results page via router state
      navigate('/reinvent/result', { state: { analysis, imageUrl: url } })

    } catch (err) {
      clearInterval(stepInterval)
      setLoading(false)
      setPreview(null)
      setError('AI analysis failed. Please check your API key in .env.local and try again.')
      console.error('Gemini error:', err)
    }
  }

  return (
    <div className="pb-28">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex justify-between items-center">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <div className="flex flex-col items-center">
            <span className="font-display font-bold text-lg tracking-wider text-[#008f39]">UCB ReWear</span>
            <span className="text-[10px] uppercase tracking-widest text-gray-400">AI Studio</span>
          </div>
          <button className="relative p-2 -mr-2 rounded-full hover:bg-gray-100">
            <span className="material-icons-round text-2xl">shopping_bag</span>
            <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <header className="px-6 py-8 text-center">
        <h1 className="font-display text-3xl italic font-bold mb-2">ReInvent Your Wardrobe</h1>
        <p className="text-sm text-gray-400 max-w-xs mx-auto">
          Upload any outfit — our AI analyzes and generates 3 sustainable redesign concepts for you.
        </p>
      </header>

      {/* Error */}
      {error && (
        <div className="mx-4 mb-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-start gap-2">
          <span className="material-icons-round text-lg flex-shrink-0">error_outline</span>
          <span>{error}</span>
        </div>
      )}

      {/* Upload Zone */}
      <section className="px-4 mb-10">
        <input ref={inputRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        <motion.div
          whileHover={{ borderColor: '#008f39' }}
          onClick={() => !loading && inputRef.current?.click()}
          className={`relative w-full aspect-[4/5] bg-white rounded-2xl overflow-hidden border-2 border-dashed transition-colors duration-300 ${loading ? 'cursor-not-allowed border-[#008f39]' : 'cursor-pointer border-gray-300'}`}
        >
          {preview ? (
            <>
              <img src={preview} alt="Uploaded garment" className={`w-full h-full object-cover ${loading ? 'brightness-50' : ''}`} />
              <AnimatePresence>
                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-14 h-14 border-4 border-white/30 border-t-[#008f39] rounded-full mb-5"
                    />
                    <p className="font-display text-xl font-bold mb-2">UCB AI is working...</p>
                    <motion.p
                      key={loadingStep}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="text-sm text-white/70"
                    >
                      {loadingSteps[loadingStep]}
                    </motion.p>
                    <div className="flex gap-1.5 mt-4">
                      {loadingSteps.map((_, i) => (
                        <div
                          key={i}
                          className={`h-1 rounded-full transition-all duration-500 ${i <= loadingStep ? 'bg-[#008f39] w-6' : 'bg-white/20 w-3'}`}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                <span className="material-icons-round text-4xl text-[#008f39]">filter_center_focus</span>
              </div>
              <h2 className="font-display text-2xl font-semibold mb-2">Upload Any Outfit</h2>
              <p className="text-sm text-gray-400 mb-2 max-w-[220px]">
                T-shirts, jackets, dresses, jeans — anything. UCB AI will analyze and redesign it.
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center mb-6">
                {['Jackets', 'Shirts', 'Dresses', 'Jeans', 'Knitwear'].map((t) => (
                  <span key={t} className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
              <button className="w-full max-w-[240px] bg-[#008f39] hover:bg-green-700 text-white font-medium py-4 px-6 rounded-xl shadow-lg shadow-green-200 flex items-center justify-center gap-2 transition-all">
                <span className="material-icons-round">camera_alt</span>
                <span>Scan / Upload Garment</span>
              </button>
              <button className="mt-3 text-xs font-medium text-gray-400 hover:text-[#008f39] underline decoration-dotted underline-offset-4">
                Or browse gallery
              </button>
            </div>
          )}
          {/* Corner markers */}
          <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-[#008f39] rounded-tl-lg pointer-events-none" />
          <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-[#008f39] rounded-tr-lg pointer-events-none" />
          <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-[#008f39] rounded-bl-lg pointer-events-none" />
          <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-[#008f39] rounded-br-lg pointer-events-none" />
        </motion.div>
      </section>

      {/* Stats */}
      <section className="px-6 mb-10 flex justify-between items-center text-center divide-x divide-gray-200">
        {[['12k+', 'Items Saved'], ['85%', 'Water Saved'], ['4.9', 'AI Rating']].map(([val, lbl]) => (
          <div key={lbl} className="flex-1 px-2">
            <span className="block font-display text-2xl font-bold text-[#008f39]">{val}</span>
            <span className="text-[10px] uppercase tracking-wider text-gray-400">{lbl}</span>
          </div>
        ))}
      </section>

      {/* Recent Redesigns */}
      <section className="mb-8">
        <div className="px-4 mb-4 flex justify-between items-end">
          <div>
            <h3 className="font-display text-xl font-bold">Recent Redesigns</h3>
            <p className="text-xs text-gray-400">Community transformations</p>
          </div>
          <a className="text-xs font-semibold text-[#008f39] flex items-center" href="#">
            View All <span className="material-icons-round text-sm ml-0.5">arrow_forward</span>
          </a>
        </div>
        <div className="flex overflow-x-auto space-x-4 px-4 pb-6 scrollbar-hide snap-x snap-mandatory">
          {recentRedesigns.map((r) => (
            <div key={r.user} className="snap-center shrink-0 w-[280px] bg-white rounded-xl shadow-md overflow-hidden">
              <div className="relative h-[320px] w-full">
                <div className="absolute inset-0 grid grid-cols-2 h-full w-full">
                  <img src={r.before} alt="Before" className="h-full w-full object-cover" />
                  <img src={r.after} alt="After" className="h-full w-full object-cover" />
                </div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center shadow-sm z-10">
                  <span className="material-icons-round text-[#008f39] text-xs mr-1">eco</span>
                  <span className="text-[10px] font-bold text-[#008f39] uppercase">Score: {r.score}</span>
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
                  <div className="flex items-center justify-between text-white">
                    <span className="text-xs font-medium uppercase tracking-wider opacity-80">{r.label}</span>
                    <span className="text-xs font-bold text-[#008f39] bg-white/10 px-2 py-0.5 rounded">{r.style}</span>
                  </div>
                </div>
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-white/50 z-10">
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 bg-white rounded-full p-1 shadow-md">
                    <span className="material-icons-round text-gray-800 text-xs block">compare_arrows</span>
                  </div>
                </div>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <img src={r.avatar} alt={r.user} className="w-6 h-6 rounded-full border border-gray-200" />
                  <span className="text-xs font-medium">{r.user}</span>
                </div>
                <span className="text-[10px] text-gray-400">{r.time}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 pb-8">
        <div className="bg-gray-900 rounded-xl p-5 text-white">
          <span className="text-xs font-bold text-[#008f39] uppercase tracking-wide mb-1 block">Powered by UCB AI</span>
          <h4 className="font-display font-bold text-lg leading-tight mb-3">How does it work?</h4>
          <div className="space-y-3">
            {[
              ['photo_camera', 'Upload any garment photo'],
              ['psychology', 'UCB AI analyzes fabric, type & condition'],
              ['auto_fix_high', '3 sustainable redesign concepts generated'],
              ['local_shipping', 'Schedule pickup & track your transformation'],
            ].map(([icon, text]) => (
              <div key={icon} className="flex items-center gap-3 text-sm text-gray-300">
                <span className="material-icons-round text-[#008f39] text-lg">{icon}</span>
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
