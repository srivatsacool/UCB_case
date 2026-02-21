import { Routes, Route, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import ReInvent from './pages/ReInvent'
import GarmentResult from './pages/GarmentResult'
import SchedulePickup from './pages/SchedulePickup'
import Tracking from './pages/Tracking'
import Sustainability from './pages/Sustainability'
import Wardrobe from './pages/Wardrobe'
import MoodAnalysis from './pages/MoodAnalysis'
import SustainabilityCert from './pages/SustainabilityCert'
import ARTryOn from './pages/ARTryOn'
import OutfitCustomizer from './pages/OutfitCustomizer'
import InstallPrompt from './components/InstallPrompt'

const FULLSCREEN_ROUTES = ['/ar-tryon', '/customize']

export default function App() {
  const location = useLocation()
  const isFullscreen = FULLSCREEN_ROUTES.includes(location.pathname)

  return (
    <div className={`relative max-w-md mx-auto min-h-dvh bg-white overflow-x-hidden ${isFullscreen ? 'bg-black' : ''}`}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reinvent" element={<ReInvent />} />
        <Route path="/reinvent/result" element={<GarmentResult />} />
        <Route path="/reinvent/schedule" element={<SchedulePickup />} />
        <Route path="/tracking" element={<Tracking />} />
        <Route path="/dashboard" element={<Sustainability />} />
        <Route path="/wardrobe" element={<Wardrobe />} />
        <Route path="/mood" element={<MoodAnalysis />} />
        <Route path="/certificate" element={<SustainabilityCert />} />
        <Route path="/ar-tryon" element={<ARTryOn />} />
        <Route path="/customize" element={<OutfitCustomizer />} />
      </Routes>
      {!isFullscreen && <BottomNav />}
      <InstallPrompt />
    </div>
  )
}
