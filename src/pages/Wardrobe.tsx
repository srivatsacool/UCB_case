import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const wardrobe = [
  {
    id: '1',
    label: 'Vintage Denim Jacket',
    tag: 'Patchwork Rework',
    date: 'Feb 2024',
    score: 95,
    before: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=400&q=80',
    after: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&q=80',
    mood: '🔥 Bold',
  },
  {
    id: '2',
    label: 'White Oversized Tee',
    tag: 'Floral Upcycle',
    date: 'Jan 2024',
    score: 88,
    before: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80',
    after: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=400&q=80',
    mood: '✨ Party',
  },
  {
    id: '3',
    label: 'Beige Linen Shirt',
    tag: 'Cottagecore Trim',
    date: 'Dec 2023',
    score: 92,
    before: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&q=80',
    after: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=400&q=80',
    mood: '🌿 Calm',
  },
  {
    id: '4',
    label: 'Black Wool Blazer',
    tag: 'Utility Vest',
    date: 'Nov 2023',
    score: 91,
    before: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&q=80',
    after: 'https://images.unsplash.com/photo-1619603364853-88d7ce89e2ed?w=400&q=80',
    mood: '💼 Pro',
  },
]


export default function Wardrobe() {
  const navigate = useNavigate()

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-lg">Wardrobe Memory</h1>
            <p className="text-xs text-gray-400">Your garment archive</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/reinvent')}
            className="w-9 h-9 bg-[#008f39] rounded-full flex items-center justify-center"
          >
            <span className="material-icons-round text-white text-xl">add</span>
          </motion.button>
        </div>
      </header>

      {/* Summary */}
      <section className="mx-4 mt-6 bg-gradient-to-r from-gray-900 to-gray-700 rounded-2xl p-5 text-white flex items-center justify-between">
        <div>
          <p className="text-xs opacity-60 mb-0.5">Total Reinventions</p>
          <p className="font-display text-3xl font-bold">6</p>
          <p className="text-xs text-[#008f39] font-semibold mt-1">+2 this month</p>
        </div>
        <div className="text-right">
          <p className="text-xs opacity-60 mb-0.5">Avg Eco Score</p>
          <p className="font-display text-3xl font-bold">91</p>
          <p className="text-[10px] opacity-60 mt-1">out of 100</p>
        </div>
      </section>

      {/* Garment Evolution Cards */}
      <section className="px-4 mt-6">
        <h2 className="font-display text-lg font-bold mb-4">Style Evolution</h2>
        <div className="space-y-4">
          {wardrobe.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100"
            >
              {/* Before / After */}
              <div className="relative h-48 grid grid-cols-2">
                <div className="relative">
                  <img src={item.before} alt="Before" className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded">BEFORE</div>
                </div>
                <div className="relative">
                  <img src={item.after} alt="After" className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2 bg-[#008f39] text-white text-[10px] font-bold px-2 py-0.5 rounded">AFTER</div>
                </div>
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-white/60 z-10">
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 bg-white rounded-full p-1 shadow-md">
                    <span className="material-icons-round text-gray-800 text-xs block">compare_arrows</span>
                  </div>
                </div>
              </div>
              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base">{item.label}</h3>
                    <p className="text-xs text-gray-400">{item.date} · {item.mood}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-full">
                    <span className="material-icons-round text-[#008f39] text-xs">eco</span>
                    <span className="text-xs font-bold text-[#008f39]">{item.score}</span>
                  </div>
                </div>
                <div className="mt-2 inline-block bg-gray-100 text-gray-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                  {item.tag}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mood History section */}
      <section className="px-4 mt-6 mb-4">
        <h2 className="font-display text-lg font-bold mb-3">Mood History</h2>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
          {[['🔥', 'Bold', 12], ['☁️', 'Cozy', 8], ['💼', 'Pro', 5], ['✨', 'Party', 15], ['🌿', 'Calm', 3]].map(([emoji, label, count]) => (
            <div key={label as string} className="flex-shrink-0 bg-white border border-gray-100 rounded-xl p-3 text-center shadow-sm min-w-[80px]">
              <div className="text-2xl mb-1">{emoji}</div>
              <p className="text-xs font-semibold text-gray-700">{label}</p>
              <p className="text-[10px] text-[#008f39] font-bold mt-0.5">{count}x</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
