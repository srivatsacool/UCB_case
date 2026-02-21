import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const stages = [
  { id: 1, label: 'Pickup Scheduled', desc: 'Marcus will arrive in ~45 min', done: true, active: false },
  { id: 2, label: 'Collected', desc: 'Your garment was picked up', done: true, active: false },
  { id: 3, label: 'Reached Studio', desc: 'En route to redesign studio', done: false, active: true },
  { id: 4, label: 'AI Design Finalised', desc: 'Generating final design files', done: false, active: false },
  { id: 5, label: 'Stitching', desc: 'In production', done: false, active: false },
  { id: 6, label: 'Quality Check', desc: 'Final inspection', done: false, active: false },
  { id: 7, label: 'Shipped', desc: 'Out for delivery', done: false, active: false },
  { id: 8, label: 'Delivered', desc: 'Enjoy your new look!', done: false, active: false },
]

export default function Tracking() {
  const navigate = useNavigate()

  return (
    <div className="pb-28">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex items-center">
          <button onClick={() => navigate('/')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 mr-3">
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <div>
            <h1 className="font-display font-bold text-base">Order Tracking</h1>
            <p className="text-xs text-gray-400">Utility Vest • #UCB2024-7823</p>
          </div>
          <button className="ml-auto p-2 rounded-full hover:bg-gray-100">
            <span className="material-icons-round text-2xl">notifications_none</span>
          </button>
        </div>
      </nav>

      {/* Map Placeholder */}
      <section className="mx-4 mt-6 rounded-2xl overflow-hidden h-52 relative bg-gradient-to-br from-green-50 to-teal-100 flex items-center justify-center">
        <div className="absolute inset-0 opacity-10 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=Mumbai,India&zoom=13&size=400x200&maptype=roadmap')]" />
        <div className="text-center z-10">
          <div className="w-16 h-16 bg-[#008f39] rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="material-icons-round text-white text-3xl">local_shipping</span>
          </div>
          <p className="text-sm font-bold text-gray-800">Marcus is nearby!</p>
          <p className="text-xs text-gray-500">Est. 45 min away</p>
        </div>
        {/* Pulse rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-16 h-16 rounded-full border-2 border-[#008f39]"
          />
        </div>
      </section>

      {/* Status Card */}
      <section className="mx-4 mt-4 bg-[#008f39] rounded-xl p-4 text-white flex items-center gap-4">
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
          <span className="material-icons-round text-2xl">directions_bike</span>
        </div>
        <div>
          <p className="text-xs opacity-80 font-medium">Current Status</p>
          <p className="font-display text-lg font-bold">Reached Redesign Studio</p>
          <p className="text-xs opacity-70">Updated 2 min ago</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs opacity-80">ETA</p>
          <p className="font-bold text-lg">7 Days</p>
        </div>
      </section>

      {/* Timeline */}
      <section className="px-6 mt-6">
        <h2 className="font-display text-lg font-bold mb-4">Journey Timeline</h2>
        <div className="relative">
          {stages.map((s, i) => (
            <div key={s.id} className="flex gap-4 mb-4 relative">
              {/* Connector line */}
              {i < stages.length - 1 && (
                <div className={`absolute left-[15px] top-8 w-0.5 h-8 ${s.done ? 'bg-[#008f39]' : 'bg-gray-200'}`} />
              )}
              {/* Dot */}
              <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${s.done ? 'bg-[#008f39]' : s.active ? 'bg-white border-2 border-[#008f39]' : 'bg-gray-100 border-2 border-gray-200'}`}>
                {s.done ? (
                  <span className="material-icons-round text-white text-sm">check</span>
                ) : s.active ? (
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-3 h-3 rounded-full bg-[#008f39]"
                  />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-gray-300" />
                )}
              </div>
              {/* Text */}
              <div className={`pt-1 ${!s.done && !s.active ? 'opacity-40' : ''}`}>
                <p className={`text-sm font-semibold ${s.active ? 'text-[#008f39]' : 'text-gray-800'}`}>{s.label}</p>
                <p className="text-xs text-gray-400">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sustainability impact */}
      <section className="mx-4 mt-4 bg-gray-50 rounded-xl p-4 mb-4">
        <h3 className="text-sm font-bold mb-3">Your Impact So Far</h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[['1.2 kg', 'CO₂ Saved'], ['8L', 'Water Saved'], ['1', 'Item Rescued']].map(([val, lbl]) => (
            <div key={lbl} className="bg-white rounded-xl p-3 shadow-sm">
              <p className="text-base font-bold text-[#008f39]">{val}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{lbl}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/certificate')}
          className="w-full bg-black text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest"
        >
          View Sustainability Certificate
        </motion.button>
      </section>
    </div>
  )
}
