import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const metrics = [
  { icon: 'co2', label: 'CO₂ Saved', value: '14.3 kg', sub: '+2.1 kg this month', color: 'from-green-400 to-teal-500' },
  { icon: 'water_drop', label: 'Water Saved', value: '420 L', sub: '+85L this month', color: 'from-blue-400 to-cyan-500' },
  { icon: 'recycling', label: 'Waste Prevented', value: '3.8 kg', sub: '2 items', color: 'from-orange-400 to-amber-500' },
  { icon: 'style', label: 'Reinventions', value: '6', sub: 'Total garments', color: 'from-pink-400 to-rose-500' },
]

const orders = [
  { label: 'Denim Jacket → Utility Vest', status: 'Delivered', date: 'Feb 15', score: 95, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDmjQISjHAlqrglaTMMIsR8a2xyIUhaguOGrTwEhdkDgt8JcsThzh9eEoIIHbPQPwdzr6qn70-ZbnmR74Co768WZlysw5ZSwZnCG58uqxS39yqvE_VSNQ4OLGBzhjXtFAkW4eTCQNeWRsy8khMVGbynFhFislFfKVYfLDLE_l1U9jUkQpKWSSY-JeK4DNKf1QPOIj6V2XmziHwydCNw-4M8jKTNlL_vAM2ZlQ-_uAmuF9xSd4kmJfBYiwCemI3GirusmwXAS1xgQ5A' },
  { label: 'White Tee → Tie-Dye', status: 'In Studio', date: 'Feb 18', score: 88, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDu3bES_WmTPVB5R2jqa36elmpWnO6Z9OAZrXuDP4CQcJMrCa7nNXUEEqKdKDMOhK65Knf14HYC6ROgXiirgaqXTj7D7pxLSh839-6uMfhJJJ6eKj3ZxBvs0UPdhuLewrKTJ5Gn_rAFwdSYDJNt0JIdJnJzns1cwidif1ehxhmZopWcbAmIxCC_HM6R8QtjOxzuTRR_K5sZEcp7kn_zwDlEVSbdOobgj9BQDSm__NGPYfo4rzCuXyQczxjv2HukZXDw_kTpWFnkmsY' },
]

export default function Sustainability() {
  const navigate = useNavigate()

  return (
    <div className="pb-28">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="font-display font-bold text-lg">My Impact</h1>
            <p className="text-xs text-gray-400">Sustainability Dashboard</p>
          </div>
          <button onClick={() => navigate('/certificate')} className="flex items-center gap-1.5 bg-[#008f39] text-white text-xs font-bold px-3 py-2 rounded-full">
            <span className="material-icons-round text-sm">workspace_premium</span>
            Certificate
          </button>
        </div>
      </header>

      {/* Hero stat */}
      <section className="mx-4 mt-6 bg-gradient-to-br from-[#008f39] to-teal-600 rounded-2xl p-6 text-white text-center relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -bottom-12 -left-8 w-48 h-48 bg-white/5 rounded-full" />
        <span className="material-icons-round text-5xl mb-3 block opacity-90">eco</span>
        <p className="text-sm opacity-80 mb-1">Total Sustainability Score</p>
        <p className="font-display text-5xl font-bold">92<span className="text-2xl opacity-70">/100</span></p>
        <p className="text-xs opacity-70 mt-2">Top 8% of ReWear users this month</p>
      </section>

      {/* Metrics Grid */}
      <section className="px-4 mt-6">
        <div className="grid grid-cols-2 gap-3">
          {metrics.map((m) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
            >
              <div className={`w-10 h-10 bg-gradient-to-br ${m.color} rounded-xl flex items-center justify-center mb-3`}>
                <span className="material-icons-round text-white text-xl">{m.icon}</span>
              </div>
              <p className="font-display text-2xl font-bold text-gray-900">{m.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
              <p className="text-[10px] text-[#008f39] font-semibold mt-1">{m.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Active Orders */}
      <section className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold">Reinvention History</h2>
          <a className="text-xs font-bold text-[#008f39]" href="#">View All</a>
        </div>
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.label} className="flex items-center gap-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <img src={o.img} alt={o.label} className="w-14 h-16 object-cover rounded-lg" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{o.label}</p>
                <p className="text-xs text-gray-400">{o.date}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="material-icons-round text-[#008f39] text-xs">eco</span>
                  <span className="text-xs font-bold text-[#008f39]">Score: {o.score}</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${o.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                {o.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Global stat */}
      <section className="mx-4 mt-6 bg-gray-900 rounded-2xl p-5 text-white">
        <p className="text-xs text-[#008f39] font-bold uppercase tracking-widest mb-1">UCB Community</p>
        <h3 className="font-display text-xl font-bold mb-3">Together We've Saved</h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[['25K+', 'Items'], ['4.2T', 'CO₂'], ['1.2M', 'Liters']].map(([val, lbl]) => (
            <div key={lbl}>
              <p className="font-display text-xl font-bold text-[#008f39]">{val}</p>
              <p className="text-[10px] text-gray-400">{lbl}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
