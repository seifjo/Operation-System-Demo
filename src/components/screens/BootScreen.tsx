import { useState } from 'react'
import { motion } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'

export default function BootScreen() {
  const setScreen = useOSStore(s => s.setScreen)
  const [clicked, setClicked] = useState(false)

  const handlePower = () => {
    if (clicked) return
    setClicked(true)
    setTimeout(() => setScreen('bootsequence'), 1800)
  }

  return (
    <motion.div
      className="w-full h-full flex items-center justify-center bg-black relative overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Star field */}
      {Array.from({ length: 80 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            width: Math.random() * 2 + 1,
            height: Math.random() * 2 + 1,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.6 + 0.1,
          }}
          animate={{ opacity: [0.1, 0.8, 0.1] }}
          transition={{ duration: Math.random() * 3 + 2, repeat: Infinity, delay: Math.random() * 2 }}
        />
      ))}

      {/* Ambient glow */}
      {clicked && (
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at center, rgba(59,130,246,0.15) 0%, transparent 70%)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        />
      )}

      <div className="flex flex-col items-center gap-10 z-10">
        {/* Power button */}
        <motion.button
          id="power-btn"
          onClick={handlePower}
          className="relative w-28 h-28 rounded-full flex items-center justify-center cursor-pointer border-2 border-blue-500/40 bg-black"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          animate={clicked ? {
            boxShadow: [
              '0 0 20px rgba(59,130,246,0.4)',
              '0 0 80px rgba(59,130,246,0.9)',
              '0 0 120px rgba(59,130,246,0.6)',
            ],
            borderColor: ['rgba(59,130,246,0.4)', 'rgba(59,130,246,1)', 'rgba(59,130,246,0.8)'],
          } : {
            boxShadow: [
              '0 0 20px rgba(59,130,246,0.2)',
              '0 0 40px rgba(59,130,246,0.4)',
              '0 0 20px rgba(59,130,246,0.2)',
            ]
          }}
          transition={{ duration: clicked ? 0.4 : 2, repeat: clicked ? 0 : Infinity }}
        >
          {/* Outer ring */}
          <motion.div
            className="absolute inset-[-8px] rounded-full border border-blue-500/20"
            animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.div
            className="absolute inset-[-16px] rounded-full border border-blue-500/10"
            animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />

          {/* Power icon SVG */}
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <motion.path
              d="M24 6 L24 24"
              stroke="#3b82f6"
              strokeWidth="3.5"
              strokeLinecap="round"
              animate={clicked ? { stroke: '#60a5fa', filter: 'blur(0px)' } : {}}
            />
            <motion.path
              d="M14 10.5 A16 16 0 1 0 34 10.5"
              stroke="#3b82f6"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              animate={clicked ? { stroke: '#60a5fa' } : {}}
            />
          </svg>
        </motion.button>

        {/* Label */}
        <motion.div
          className="flex flex-col items-center gap-2"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <p className="text-blue-400/60 text-sm tracking-[0.3em] uppercase font-display">
            {clicked ? 'Starting...' : 'Click to power on'}
          </p>
        </motion.div>

        {/* EduOS label bottom */}
        <motion.div
          className="absolute bottom-10 flex flex-col items-center gap-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.4, y: 0 }}
          transition={{ delay: 1 }}
        >
          <span className="text-white/30 text-xs tracking-[0.5em] uppercase font-display">EduOS</span>
          <span className="text-white/15 text-[10px] tracking-widest">v1.0.0 LTS</span>
        </motion.div>
      </div>
    </motion.div>
  )
}
