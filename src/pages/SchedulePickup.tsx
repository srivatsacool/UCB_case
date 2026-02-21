import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useState } from 'react'

const timeSlots = ['9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM', '6:00 PM']

export default function SchedulePickup() {
  const navigate = useNavigate()
  const [selectedSlot, setSelectedSlot] = useState('11:00 AM')
  const [date, setDate] = useState('Tomorrow, 22 Feb')
  const [address, setAddress] = useState('123 Fashion Lane, Mumbai 400001')

  return (
    <div className="pb-28">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="px-4 py-3 flex items-center">
          <button onClick={() => navigate('/reinvent/result')} className="p-2 -ml-2 rounded-full hover:bg-gray-100 mr-3">
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <div>
            <h1 className="font-display font-bold text-base">Schedule Pickup</h1>
            <p className="text-xs text-gray-400">Utility Vest Redesign</p>
          </div>
        </div>
      </nav>

      {/* Garment Card */}
      <section className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-4">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDmjQISjHAlqrglaTMMIsR8a2xyIUhaguOGrTwEhdkDgt8JcsThzh9eEoIIHbPQPwdzr6qn70-ZbnmR74Co768WZlysw5ZSwZnCG58uqxS39yqvE_VSNQ4OLGBzhjXtFAkW4eTCQNeWRsy8khMVGbynFhFislFfKVYfLDLE_l1U9jUkQpKWSSY-JeK4DNKf1QPOIj6V2XmziHwydCNw-4M8jKTNlL_vAM2ZlQ-_uAmuF9xSd4kmJfBYiwCemI3GirusmwXAS1xgQ5A"
            alt="Garment"
            className="w-16 h-20 object-cover rounded-lg"
          />
          <div>
            <p className="font-display font-bold text-base">Denim Jacket</p>
            <p className="text-xs text-gray-400">Redesign: Utility Vest</p>
            <div className="flex items-center gap-1 mt-1">
              <span className="material-icons-round text-[#008f39] text-xs">eco</span>
              <span className="text-xs font-bold text-[#008f39]">Eco Score: 95</span>
            </div>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-gray-400">Est. Time</p>
            <p className="text-sm font-bold">7-10 days</p>
          </div>
        </div>
      </section>

      {/* Date Selection */}
      <section className="px-4 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-semibold">Pick a Date</p>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {['Today, 21 Feb', 'Tomorrow, 22 Feb', 'Sat, 23 Feb', 'Sun, 24 Feb'].map((d) => (
            <button
              key={d}
              onClick={() => setDate(d)}
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${date === d ? 'bg-[#008f39] text-white border-[#008f39]' : 'bg-white text-gray-700 border-gray-200'}`}
            >
              {d}
            </button>
          ))}
        </div>
      </section>

      {/* Time Selection */}
      <section className="px-4 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-semibold">Pick a Time</p>
        <div className="grid grid-cols-3 gap-2">
          {timeSlots.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedSlot(t)}
              className={`py-3 rounded-xl text-sm font-semibold border transition-all ${selectedSlot === t ? 'bg-[#008f39] text-white border-[#008f39]' : 'bg-white text-gray-700 border-gray-200'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      {/* Address */}
      <section className="px-4 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-semibold">Pickup Address</p>
        <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
          <span className="material-icons-round text-[#008f39] mt-0.5">location_on</span>
          <div className="flex-1">
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full text-sm font-medium bg-transparent outline-none text-gray-800"
            />
            <p className="text-xs text-gray-400 mt-0.5">Tap to edit address</p>
          </div>
          <button className="text-xs font-bold text-[#008f39]">Change</button>
        </div>
      </section>

      {/* Summary */}
      <section className="px-4 mb-8">
        <div className="bg-black text-white rounded-xl p-4">
          <p className="text-xs text-gray-400 mb-3 uppercase tracking-wider">Pickup Summary</p>
          <div className="space-y-2">
            {[['Date', date], ['Time', selectedSlot], ['Address', address.slice(0, 28) + '...']].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-400">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/tracking')}
          className="w-full bg-[#008f39] text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest"
        >
          Confirm Pickup
        </motion.button>
      </section>
    </div>
  )
}
