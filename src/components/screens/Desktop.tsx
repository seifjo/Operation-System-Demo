import { motion, AnimatePresence } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'
import Dock from '../dock/Dock'
import Taskbar from '../desktop/Taskbar'
import DesktopZones from '../desktop/DesktopZones'
import ProcessManager from '../modules/ProcessManager'
import MemoryManager from '../modules/MemoryManager'
import FileManager from '../modules/FileManager'
import IODevices from '../modules/IODevices'
import Terminal from '../modules/Terminal'

export default function Desktop() {
  const module = useOSStore(s => s.module)
  const terminalOpen = useOSStore(s => s.terminalOpen)

  return (
    <motion.div
      className="w-full h-full relative overflow-hidden"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Animated wallpaper */}
      <Wallpaper />

      {/* Taskbar */}
      <Taskbar />

      {/* Desktop content */}
      <div className="absolute inset-0 pt-9 pb-24 flex items-center justify-center">
        <DesktopZones />
      </div>

      {/* Module overlays */}
      <AnimatePresence>
        {module === 'process' && <ProcessManager key="pm" />}
        {module === 'memory' && <MemoryManager key="mm" />}
        {module === 'files' && <FileManager key="fm" />}
        {module === 'io' && <IODevices key="io" />}
      </AnimatePresence>

      {/* Terminal */}
      <AnimatePresence>
        {terminalOpen && <Terminal key="term" />}
      </AnimatePresence>

      {/* Dock */}
      <Dock />
    </motion.div>
  )
}

function Wallpaper() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Deep space gradient */}
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(135deg, #020510 0%, #050d1f 25%, #030812 50%, #080520 75%, #020510 100%)'
      }} />

      {/* Nebula layers */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 50%)',
      }} />
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.07) 0%, transparent 45%)',
      }} />
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 60% 80%, rgba(6,182,212,0.06) 0%, transparent 40%)',
      }} />

      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: 'linear-gradient(rgba(59,130,246,1) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,1) 1px, transparent 1px)',
        backgroundSize: '80px 80px',
      }} />

      {/* Stars */}
      {Array.from({ length: 120 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            width: Math.random() < 0.1 ? 2 : 1,
            height: Math.random() < 0.1 ? 2 : 1,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.4 + 0.1,
          }}
          animate={{ opacity: [0.1, Math.random() * 0.5 + 0.2, 0.1] }}
          transition={{ duration: Math.random() * 4 + 2, repeat: Infinity, delay: Math.random() * 4 }}
        />
      ))}

      {/* Scanlines */}
      <div className="absolute inset-0 scanline opacity-20 pointer-events-none" />
    </div>
  )
}
