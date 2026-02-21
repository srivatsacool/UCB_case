import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { icon: 'home', label: 'Home', path: '/' },
  { icon: 'style', label: 'Wardrobe', path: '/wardrobe' },
  { icon: 'auto_fix_high', label: 'ReInvent', path: '/reinvent', center: true },
  { icon: 'eco', label: 'Dashboard', path: '/dashboard' },
  { icon: 'person', label: 'Profile', path: '#' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 z-50">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) =>
          item.center ? (
            <div key={item.path} className="relative -top-5 flex flex-col items-center">
              <button
                onClick={() => navigate(item.path)}
                className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white"
              >
                <span className="material-icons-round text-2xl">{item.icon}</span>
              </button>
              <span className="text-[10px] font-medium mt-1 text-gray-500">{item.label}</span>
            </div>
          ) : (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors space-y-0.5 ${
                location.pathname === item.path ? 'text-[#008f39]' : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          )
        )}
      </div>
    </nav>
  )
}
