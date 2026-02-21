import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [show, setShow] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [showIOSGuide, setShowIOSGuide] = useState(false)

  useEffect(() => {
    // Already running as installed PWA?
    if (window.matchMedia('(display-mode: standalone)').matches) return
    // Already dismissed this session?
    if (sessionStorage.getItem('pwa-prompt-dismissed')) return

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window.navigator as any).standalone
    setIsIOS(ios)

    if (ios) {
      // Show iOS guide after 3s
      const t = setTimeout(() => setShow(true), 3000)
      return () => clearTimeout(t)
    }

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setTimeout(() => setShow(true), 2500)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => { setInstalled(true); setShow(false) })
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const dismiss = () => {
    setShow(false)
    sessionStorage.setItem('pwa-prompt-dismissed', '1')
  }

  const install = async () => {
    if (isIOS) { setShowIOSGuide(true); return }
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setInstalled(true)
    setShow(false)
    setDeferredPrompt(null)
  }

  if (installed) return null

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', damping: 24, stiffness: 260 }}
          className="fixed bottom-20 left-3 right-3 z-[200]"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
            {!showIOSGuide ? (
              <div className="flex items-center gap-3 p-4">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-[#008f39] flex items-center justify-center flex-shrink-0">
                  <span className="material-icons-round text-white text-2xl">checkroom</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-gray-900">Install ReWear</p>
                  <p className="text-xs text-gray-500 leading-tight mt-0.5">
                    Add to your home screen for a native app experience
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={install}
                    className="bg-[#008f39] text-white text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap"
                  >
                    Install
                  </button>
                  <button
                    onClick={dismiss}
                    className="text-gray-400 text-[10px] text-center"
                  >
                    Not now
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold text-sm text-gray-900">Add to Home Screen</p>
                  <button onClick={() => { setShowIOSGuide(false); dismiss() }}>
                    <span className="material-icons-round text-gray-400 text-lg">close</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: 'ios_share', text: 'Tap the Share button in Safari' },
                    { icon: 'add_box', text: 'Select "Add to Home Screen"' },
                    { icon: 'check_circle', text: 'Tap "Add" — done!' },
                  ].map(({ icon, text }) => (
                    <div key={icon} className="flex items-center gap-3">
                      <span className="material-icons-round text-[#008f39] text-xl">{icon}</span>
                      <p className="text-sm text-gray-700">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
