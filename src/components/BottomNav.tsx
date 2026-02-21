import { useNavigate, useLocation } from 'react-router-dom'
import { useInstallPrompt } from '../hooks/useInstallPrompt'

interface NavItem {
  icon: string
  label: string
  path: string
  center?: boolean
  action?: () => void
}

const defaultNavItems: NavItem[] = [
  { icon: 'home', label: 'Home', path: '/' },
  { icon: 'style', label: 'Wardrobe', path: '/wardrobe' },
  { icon: 'auto_fix_high', label: 'ReInvent', path: '/reinvent', center: true },
  { icon: 'eco', label: 'Dashboard', path: '/dashboard' },
  { icon: 'person', label: 'Profile', path: '#' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const { canInstall, promptInstall } = useInstallPrompt()

  // Replace 'Profile' with 'Install' if PWA install is available
  const navItems = defaultNavItems.map(item => {
    if (item.label === 'Profile' && canInstall) {
      return { icon: 'download', label: 'Install', path: '#install', action: promptInstall }
    }
    return item
  })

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
              key={item.label}
              onClick={() => {
                if (item.action) {
                  item.action()
                } else if (item.path !== '#') {
                  navigate(item.path)
                }
              }}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors space-y-0.5 ${
                location.pathname === item.path ? 'text-[#008f39]' : (canInstall && item.label === 'Install' ? 'text-[#008f39] hover:text-green-800 font-bold' : 'text-gray-400 hover:text-gray-700')
              }`}
            >
              <span className={`material-symbols-outlined ${item.label === 'Install' ? 'animate-bounce' : ''}`}>{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          )
        )}
      </div>
    </nav>
  )
}
