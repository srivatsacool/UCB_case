import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const moods = [
  { emoji: '🔥', label: 'Bold', color: 'from-orange-400 to-red-500' },
  { emoji: '☁️', label: 'Cozy', color: 'from-blue-200 to-indigo-300' },
  { emoji: '💼', label: 'Pro', color: 'from-gray-400 to-gray-600' },
  { emoji: '✨', label: 'Party', color: 'from-yellow-300 to-pink-400' },
  { emoji: '🌿', label: 'Calm', color: 'from-green-300 to-teal-400' },
]

const collections = [
  { label: 'Eco Knits', tag: 'RE-WOOL', price: 'From $49', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAxQ-JksLBBEQU5jNMjqZ1G5UkZ8d5cE9bvkrDm_yjkZWBY0_bQzf5Pi69SwdXm50UEXmFKrMw728mg88IO-Ne7EvNwPuE6DI_yOd_7VcFU7k_fwz6sg1fJhXdJeTiSpaRCItzeitRNaYIOZaqhsSklKdCGY4XRVMj4-uvGSfNrTkJrSjGhjkJTE952I_Alm_Vu-M670TSWMO2mmg7opyCL8tLns67eMjC93JpCJJnTpISnWgGV6Mr0jWYkiM_Gbz47sRr6sXx_cIk' },
  { label: 'Patchwork', tag: 'NEW', price: 'From $65', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQvBHIGPPwet59H7SMzI75cWOyPorjUo6jZOpRmun_3gTIt0FK4s-pSQ2YM95vlZW4Xj3ySRp3MvACcTaNb6j2_fzBNDEJqXhz4IG7KKwAo1jCZMNTisLBwU-jCnGcL1Ks4_iYs_4vv-JsoXxYElkdJM1FQF7iImoDPwVV6a7Z9i34fJFQ20ISVLOyG3kLU1lOCii1xVH79OjfjEvvaPSI3otF9jwm6jLNm99E4BReceBzz1hhrRAwJtJmPtC6uYMBEqi35hFLUkA' },
  { label: 'Re-Denim', tag: '', price: 'From $80', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCRNVocfeDzAz8iRHBD5H8cjmUlC4P4H8Sqlnt5_VbyKdBoO4zmVGeMmhUHjp8WmjRd0xlb4x0CHE9_DQ6Ksa2Bkzbyu0AT4x-U7JUBrcdA3k_JgmGWNRhXUMMf-gHTYYR5ceKVvkaed2e38dSU0obknqTpQ1U3fZPLKa2nAUFstGkwLbR0gHOHmTYffmW8Fb3UGvm7F451Z1ddb5HRw88Qg2WxZuGHV3Gp1COVD0YD3vlIzY4Q7O9WhgoleTOzvPHJ_Py4xE0E7l4' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="pb-28">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="px-4 h-16 flex items-center justify-between">
          <button className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>
          <div className="flex flex-col items-center">
            <div className="font-display font-bold text-lg tracking-widest text-[#008f39]">UCB ReWEAR</div>
            <div className="text-[0.6rem] uppercase tracking-[0.2em] font-medium">AI Studio</div>
          </div>
          <div className="flex items-center space-x-1">
            <button className="p-2 rounded-full hover:bg-gray-100">
              <span className="material-symbols-outlined text-2xl">search</span>
            </button>
            <div className="relative">
              <button className="p-2 -mr-2 rounded-full hover:bg-gray-100">
                <span className="material-symbols-outlined text-2xl">shopping_bag</span>
              </button>
              <span className="absolute top-1 right-0 h-4 w-4 bg-[#008f39] text-white text-[10px] flex items-center justify-center rounded-full font-bold">2</span>
            </div>
          </div>
        </div>
      </header>

      {/* Marquee */}
      <div className="bg-[#008f39] overflow-hidden py-1.5">
        <div className="whitespace-nowrap animate-marquee flex space-x-8 text-white text-xs font-bold tracking-widest uppercase">
          <span>Sustainable Fashion</span>&nbsp;•&nbsp;<span>AI Powered Styling</span>&nbsp;•&nbsp;<span>Circular Economy</span>&nbsp;•&nbsp;<span>ReWear Revolution</span>&nbsp;•&nbsp;<span>Sustainable Fashion</span>&nbsp;•&nbsp;<span>AI Powered Styling</span>&nbsp;•&nbsp;<span>Sustainable Fashion</span>&nbsp;•&nbsp;<span>AI Powered Styling</span>&nbsp;•&nbsp;<span>Circular Economy</span>&nbsp;•&nbsp;<span>ReWear Revolution</span>
        </div>
      </div>

      {/* Mood Check-in */}
      <section className="px-5 pt-8 pb-6 bg-gray-50">
        <h1 className="font-display text-3xl font-bold text-center mb-2 leading-tight">
          How are you<br />
          <span className="text-[#008f39] italic">feeling</span> today?
        </h1>
        <p className="text-center text-gray-500 text-sm mb-6">Let AI curate your sustainable look.</p>
        <div className="flex justify-between items-center px-2">
          {moods.map((m) => (
            <motion.button
              key={m.label}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={() => navigate('/mood', { state: { mood: m.label } })}
              className="flex flex-col items-center group"
            >
              <div className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-3xl border-2 border-transparent hover:border-[#008f39] transition-colors">
                {m.emoji}
              </div>
              <span className="text-xs mt-2 font-medium">{m.label}</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* AI Daily Style */}
      <section className="mt-8 px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold">AI Daily Style</h2>
          <span className="text-xs font-bold text-[#008f39] uppercase tracking-wider">Curated for You</span>
        </div>
        <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden shadow-lg group cursor-pointer">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC-WGZT9ApQyQfbDwdnMX9nsSWhRkFMNuDMuBLt25tYUZ4epjovMlzamO5Tt_X8p2cVEH0D-qbAJu1p_Wx-_WY14x32zGDKFAF7HEGlGRnHEN2T1y514lvyLnBs4cKJ-TeCyOWXuPqoJiEDBokui9rVcFNCzqcG7_ZYgRdeLZL60Lwb4g2vGelSVJtHTDaWEtrnOugBnzU59HXJdPevgGTN31ernyxIRmo63tw5P5eQYcWWJAXC8WjLx_pVnhnikUynIKNGuBIk3p4"
            alt="Woman in stylish outfit - AI Daily Style"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse-dot" />
            94% Match
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm font-medium opacity-90 mb-1">Based on "Bold" Mood</p>
                <h3 className="font-display text-2xl font-bold leading-none mb-3">Urban Sunshine Knit</h3>
                <div className="flex gap-2 text-xs">
                  <span className="bg-white/20 backdrop-blur px-2 py-1 rounded">#Upcycled</span>
                  <span className="bg-white/20 backdrop-blur px-2 py-1 rounded">#Winter24</span>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/mood')}
                className="bg-[#008f39] hover:bg-green-700 text-white p-3 rounded-full shadow-lg"
              >
                <span className="material-symbols-outlined">arrow_forward</span>
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* ReInvent CTA */}
      <section className="mt-10 px-4">
        <div className="bg-black text-white rounded-xl overflow-hidden relative">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#008f39] rounded-full blur-2xl opacity-50" />
          <div className="relative z-10 p-6 flex flex-col items-center text-center">
            <span className="material-symbols-outlined text-4xl mb-3 text-[#008f39]">auto_fix_high</span>
            <h2 className="font-display text-2xl font-bold mb-2">ReInvent Your Wardrobe</h2>
            <p className="text-gray-300 text-sm mb-6 max-w-[80%]">
              Don't toss it. Upload a photo of your old clothes and let our AI redesign them into something new.
            </p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/reinvent')}
              className="w-full bg-white text-black font-bold py-3 rounded hover:bg-gray-100 transition-colors uppercase tracking-widest text-sm"
            >
              Start Redesign
            </motion.button>
          </div>
        </div>
      </section>

      {/* Recycled Collections */}
      <section className="mt-12 mb-8">
        <div className="px-4 mb-4 flex justify-between items-end">
          <h2 className="font-display text-2xl font-bold">Recycled<br />Collections</h2>
          <a className="text-xs font-bold underline decoration-[#008f39] underline-offset-4" href="#">VIEW ALL</a>
        </div>
        <div className="flex overflow-x-auto space-x-4 px-4 pb-4 scrollbar-hide">
          {collections.map((c) => (
            <div key={c.label} className="flex-shrink-0 w-40 group cursor-pointer">
              <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-3 relative">
                <img src={c.img} alt={c.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                {c.tag && (
                  <div className={`absolute top-2 left-2 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm ${c.tag === 'NEW' ? 'bg-[#008f39]' : 'bg-black'}`}>{c.tag}</div>
                )}
              </div>
              <h3 className="font-display text-lg font-bold leading-tight">{c.label}</h3>
              <p className="text-xs text-gray-500 mt-1">{c.price}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-4 p-6 bg-[#008f39] rounded-xl text-center text-white mb-4">
        <h3 className="font-display text-xl font-bold mb-2">Join the Movement</h3>
        <p className="text-xs opacity-90 mb-4 px-4">Get weekly sustainability tips and exclusive early access to recycled drops.</p>
        <div className="flex gap-2">
          <input className="w-full bg-white/20 placeholder-white/60 text-white text-sm rounded px-4 py-2 outline-none focus:ring-2 focus:ring-white border border-white/30" placeholder="Your email" type="email" />
          <button className="bg-black text-white text-xs font-bold px-4 py-2 rounded uppercase whitespace-nowrap">Join</button>
        </div>
      </section>
    </div>
  )
}
