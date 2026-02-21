import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useRef, useState, useEffect, useCallback } from 'react'

interface ARState {
  status: 'requesting' | 'active' | 'denied' | 'captured'
}

export default function ARTryOn() {
  const navigate = useNavigate()
  const location = useLocation()

  const state = location.state as {
    conceptLabel?: string
    conceptStyle?: string
    garmentImageUrl?: string
    ecoScore?: number
  } | null

  const conceptLabel = state?.conceptLabel ?? 'Utility Vest'
  const conceptStyle = state?.conceptStyle ?? 'Minimalist'
  const garmentImageUrl = state?.garmentImageUrl ?? null
  const ecoScore = state?.ecoScore ?? 95

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [arState, setArState] = useState<ARState>({ status: 'requesting' })
  const [overlayOpacity, setOverlayOpacity] = useState(0.55)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [shared, setShared] = useState(false)

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 1280 } },
        audio: false,
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setArState({ status: 'active' })
      }
    } catch {
      setArState({ status: 'denied' })
    }
  }, [])

  useEffect(() => {
    startCamera()
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [startCamera])

  // Capture photo with overlay baked in
  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')!

    // Mirror-flip (selfie mode)
    ctx.save()
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0)
    ctx.restore()

    // Draw garment overlay
    if (garmentImageUrl) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = garmentImageUrl
      img.onload = () => {
        const overlayW = canvas.width * 0.8
        const overlayH = (img.height / img.width) * overlayW
        const overlayX = (canvas.width - overlayW) / 2
        const overlayY = canvas.height * 0.1
        ctx.globalAlpha = overlayOpacity
        ctx.drawImage(img, overlayX, overlayY, overlayW, overlayH)
        ctx.globalAlpha = 1

        // UCB brand watermark
        ctx.fillStyle = '#008f39'
        ctx.font = `bold ${canvas.width * 0.04}px "Playfair Display", serif`
        ctx.fillText('UCB ReWear AI', canvas.width * 0.05, canvas.height * 0.95)

        setCapturedImage(canvas.toDataURL('image/jpeg', 0.92))
        setArState({ status: 'captured' })
      }
      img.onerror = () => {
        setCapturedImage(canvas.toDataURL('image/jpeg', 0.92))
        setArState({ status: 'captured' })
      }
    } else {
      setCapturedImage(canvas.toDataURL('image/jpeg', 0.92))
      setArState({ status: 'captured' })
    }
  }

  // Build branded share card on a canvas and share
  const buildShareCard = async (): Promise<Blob | null> => {
    const cardCanvas = document.createElement('canvas')
    cardCanvas.width = 1080
    cardCanvas.height = 1350
    const ctx = cardCanvas.getContext('2d')!

    // Background
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, 1080, 1350)

    // Green accent bar
    ctx.fillStyle = '#008f39'
    ctx.fillRect(0, 0, 1080, 8)
    ctx.fillRect(0, 1342, 1080, 8)

    // AR photo
    if (capturedImage) {
      const img = await loadImage(capturedImage)
      const scale = Math.min(1080 / img.width, 900 / img.height)
      const dw = img.width * scale
      const dh = img.height * scale
      ctx.drawImage(img, (1080 - dw) / 2, 40, dw, dh)
    }

    // Branding area
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 56px serif'
    ctx.textAlign = 'center'
    ctx.fillText(conceptLabel, 540, 1010)

    ctx.fillStyle = '#008f39'
    ctx.font = '32px sans-serif'
    ctx.fillText(`${conceptStyle} · Eco Score ${ecoScore}/100`, 540, 1060)

    ctx.fillStyle = '#888888'
    ctx.font = '28px sans-serif'
    ctx.fillText('UCB ReWear AI · Circular Fashion Platform', 540, 1110)

    ctx.fillStyle = '#008f39'
    ctx.font = 'bold 24px sans-serif'
    ctx.fillText('#UCBReWear #SustainableFashion #CircularFashion', 540, 1160)

    return new Promise((resolve) => cardCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9))
  }

  const loadImage = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    })

  const handleShare = async () => {
    try {
      const blob = await buildShareCard()
      if (!blob) return

      const file = new File([blob], 'ucb-rewear-ai.jpg', { type: 'image/jpeg' })

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `My ${conceptLabel} by UCB ReWear AI`,
          text: `Just reinvented my outfit with AI! 🌿 Eco Score: ${ecoScore}/100 #UCBReWear #CircularFashion`,
          files: [file],
        })
        setShared(true)
        setTimeout(() => setShared(false), 3000)
      } else {
        // Fallback: download the image
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = 'ucb-rewear-ai.jpg'
        a.click()
      }
    } catch (err) {
      console.error('Share error:', err)
    }
  }

  return (
    <div className="min-h-dvh bg-black flex flex-col max-w-md mx-auto relative overflow-hidden">

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-4 pb-2 bg-gradient-to-b from-black/80 to-transparent">
        <button
          onClick={() => { streamRef.current?.getTracks().forEach((t) => t.stop()); navigate(-1) }}
          className="w-10 h-10 bg-white/10 backdrop-blur rounded-full flex items-center justify-center"
        >
          <span className="material-icons-round text-white text-xl">close</span>
        </button>

        <div className="text-center">
          <p className="text-white font-display font-bold text-sm">{conceptLabel}</p>
          <p className="text-[#008f39] text-[10px] uppercase tracking-widest">{conceptStyle}</p>
        </div>

        <div className="bg-[#008f39]/20 backdrop-blur border border-[#008f39]/40 px-3 py-1.5 rounded-full">
          <p className="text-[#008f39] text-xs font-bold">Eco {ecoScore}</p>
        </div>
      </div>

      {/* Camera / Captured view */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        {arState.status === 'requesting' && (
          <div className="flex flex-col items-center text-white text-center px-8">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-16 h-16 bg-[#008f39]/20 border border-[#008f39] rounded-full flex items-center justify-center mb-4"
            >
              <span className="material-icons-round text-[#008f39] text-3xl">photo_camera</span>
            </motion.div>
            <p className="font-display text-lg font-bold mb-1">Opening Camera...</p>
            <p className="text-white/50 text-sm">Allow camera access to try on your AI redesign</p>
          </div>
        )}

        {arState.status === 'denied' && (
          <div className="flex flex-col items-center text-white text-center px-8">
            <span className="material-icons-round text-red-400 text-5xl mb-4">no_photography</span>
            <p className="font-display text-lg font-bold mb-2">Camera Access Denied</p>
            <p className="text-white/50 text-sm mb-6">Please allow camera access in your browser settings to use AR Try-On.</p>
            <button onClick={startCamera} className="bg-[#008f39] text-white px-6 py-3 rounded-xl font-semibold text-sm">
              Try Again
            </button>
          </div>
        )}

        {/* Live camera feed */}
        <AnimatePresence>
          {(arState.status === 'active') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0"
            >
              {/* Mirror for selfie */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />

              {/* Garment overlay */}
              {garmentImageUrl && (
                <div
                  className="absolute inset-0 flex items-start justify-center"
                  style={{ paddingTop: '8%' }}
                >
                  <img
                    src={garmentImageUrl}
                    alt="Garment overlay"
                    className="w-4/5 object-contain pointer-events-none"
                    style={{ opacity: overlayOpacity, mixBlendMode: 'multiply' }}
                  />
                </div>
              )}

              {/* Scanning frame corners */}
              {['top-20 left-12', 'top-20 right-12', 'bottom-36 left-12', 'bottom-36 right-12'].map((pos, i) => (
                <div
                  key={i}
                  className={`absolute ${pos} w-6 h-6 border-[#008f39] border-2 ${i === 0 ? 'border-r-0 border-b-0 rounded-tl-lg' : i === 1 ? 'border-l-0 border-b-0 rounded-tr-lg' : i === 2 ? 'border-r-0 border-t-0 rounded-bl-lg' : 'border-l-0 border-t-0 rounded-br-lg'}`}
                />
              ))}

              {/* Animated scan line */}
              <motion.div
                animate={{ top: ['15%', '75%', '15%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-12 right-12 h-0.5 bg-[#008f39]/50"
                style={{ position: 'absolute' }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Captured photo */}
        {arState.status === 'captured' && capturedImage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0"
          >
            <img src={capturedImage} alt="AR capture" className="w-full h-full object-cover" />
          </motion.div>
        )}

        {/* Hidden canvases */}
        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={overlayCanvasRef} className="hidden" />
      </div>

      {/* Opacity slider (only in AR mode) */}
      {arState.status === 'active' && (
        <div className="absolute left-4 right-4 z-30" style={{ bottom: '14rem' }}>
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl px-4 py-3 flex items-center gap-3">
            <span className="material-icons-round text-white/60 text-sm">opacity</span>
            <input
              type="range" min={0.2} max={0.9} step={0.05}
              value={overlayOpacity}
              onChange={(e) => setOverlayOpacity(Number(e.target.value))}
              className="flex-1 accent-[#008f39]"
            />
            <span className="text-white/60 text-xs w-8">{Math.round(overlayOpacity * 100)}%</span>
          </div>
        </div>
      )}

      {/* Bottom actions */}
      <div className="absolute bottom-0 left-0 right-0 z-30 px-6 pb-10 pt-4 bg-gradient-to-t from-black/90 to-transparent">
        {arState.status === 'active' && (
          <div className="flex items-center justify-between">
            <button
              onClick={() => { setCapturedImage(null); setArState({ status: 'active' }) }}
              className="w-14 h-14 bg-white/10 backdrop-blur rounded-full flex items-center justify-center"
            >
              <span className="material-icons-round text-white text-2xl">flip_camera_ios</span>
            </button>

            {/* Shutter */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={capture}
              className="w-20 h-20 rounded-full border-4 border-white bg-white/20 backdrop-blur flex items-center justify-center"
            >
              <div className="w-16 h-16 bg-white rounded-full" />
            </motion.button>

            <button
              onClick={() => setOverlayOpacity((o) => o === 0 ? 0.55 : 0)}
              className="w-14 h-14 bg-white/10 backdrop-blur rounded-full flex items-center justify-center"
            >
              <span className="material-icons-round text-white text-2xl">auto_fix_high</span>
            </button>
          </div>
        )}

        {arState.status === 'captured' && (
          <div className="space-y-3">
            <AnimatePresence>
              {shared && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-[#008f39] text-sm font-bold py-2"
                >
                  ✅ Shared successfully!
                </motion.div>
              )}
            </AnimatePresence>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleShare}
              className="w-full bg-[#008f39] text-white font-bold py-4 rounded-xl text-sm uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <span className="material-icons-round text-xl">share</span>
              Share This Look
            </motion.button>
            <button
              onClick={() => { setCapturedImage(null); setArState({ status: 'active' }) }}
              className="w-full border border-white/20 text-white/80 font-medium py-3 rounded-xl text-sm"
            >
              Retake Photo
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
