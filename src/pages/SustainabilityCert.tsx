import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function SustainabilityCert() {
  const navigate = useNavigate()

  return (
    <div className="pb-28 bg-gray-50 min-h-dvh">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex items-center">
          <button onClick={() => navigate('/tracking')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 mr-3">
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <h1 className="font-display font-bold text-base">Sustainability Certificate</h1>
          <button className="ml-auto p-2 rounded-full hover:bg-gray-100">
            <span className="material-icons-round text-2xl">share</span>
          </button>
        </div>
      </nav>

      <section className="px-4 pt-8">
        {/* Certificate Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100"
        >
          {/* Green header */}
          <div className="bg-gradient-to-br from-[#008f39] to-teal-600 p-8 text-white text-center relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute -bottom-12 -left-8 w-48 h-48 bg-white/5 rounded-full" />
            <span className="material-icons-round text-5xl text-white/90 mb-3 block">workspace_premium</span>
            <p className="text-[10px] uppercase tracking-[0.3em] font-semibold opacity-80 mb-1">UCB ReWear</p>
            <h1 className="font-display text-2xl font-bold">Certificate of</h1>
            <h2 className="font-display text-3xl font-bold italic mb-2">Sustainability</h2>
            <div className="w-16 h-0.5 bg-white/40 mx-auto" />
          </div>

          {/* Garment info */}
          <div className="p-6 border-b border-gray-100 text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">This certifies that</p>
            <h3 className="font-display text-xl font-bold text-gray-900">Denim Jacket → Utility Vest</h3>
            <p className="text-sm text-gray-400 mt-1">has been successfully reinvented under the UCB Circular Fashion Program</p>
            <div className="mt-4 bg-[#008f39]/10 rounded-xl px-4 py-2 inline-block">
              <span className="text-4xl font-display font-bold text-[#008f39]">95</span>
              <span className="text-lg text-[#008f39]">/100</span>
              <p className="text-xs text-[#008f39] font-semibold">Eco Score</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 divide-x divide-gray-100 text-center">
            {[['1.2 kg', 'CO₂ Saved'], ['8 L', 'Water Saved'], ['1', 'Item Rescued']].map(([val, lbl]) => (
              <div key={lbl} className="py-5 px-2">
                <p className="font-display text-xl font-bold text-gray-900">{val}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{lbl}</p>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 py-5 bg-gray-50 text-center">
            <p className="text-xs text-gray-400">Certified on <strong className="text-gray-600">21 Feb 2026</strong></p>
            <p className="text-[10px] text-gray-400 mt-1">Certificate ID: UCB-ECO-2024-7823</p>
          </div>
        </motion.div>
      </section>

      {/* Actions */}
      <section className="px-4 mt-6 space-y-3">
        <motion.button
          whileTap={{ scale: 0.97 }}
          className="w-full bg-[#008f39] text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <span className="material-icons-round text-xl">download</span>
          Download Certificate
        </motion.button>
        <button
          onClick={() => navigate('/')}
          className="w-full border border-gray-200 text-gray-600 font-medium py-3 rounded-xl text-sm"
        >
          Back to Home
        </button>
      </section>
    </div>
  )
}
