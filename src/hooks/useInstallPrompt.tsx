import { useState, useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isAppInstalled, setIsAppInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsAppInstalled(true)
      return
    }

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    setIsIOS(ios)

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    window.addEventListener('beforeinstallprompt', handler)

    const appInstalledHandler = () => {
      setIsAppInstalled(true)
      setDeferredPrompt(null)
    }
    window.addEventListener('appinstalled', appInstalledHandler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', appInstalledHandler)
    }
  }, [])

  const promptInstall = async () => {
    if (isIOS) {
      // Logic for iOS (usually handled by the smart banner component, 
      // but returning true indicates it's an iOS device needing manual instructions)
      return { ios: true }
    }
    if (!deferredPrompt) return { success: false }
    
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setIsAppInstalled(true)
      setDeferredPrompt(null)
      return { success: true }
    }
    return { success: false }
  }

  const canInstall = !!deferredPrompt || (!isAppInstalled && isIOS)

  return { promptInstall, canInstall, isAppInstalled, isIOS }
}
