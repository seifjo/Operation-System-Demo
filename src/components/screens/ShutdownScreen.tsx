import { motion } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'
import { useEffect, useState } from 'react'

export default function ShutdownScreen() {
  const setScreen = useOSStore(s => s.setScreen)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 800)
    const t2 = setTimeout(() => setPhase(2), 2500)
    const t3 = setTimeout(() => {
      setScreen('boot')
    }, 4000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [setScreen])

  const messages = ['Saving session...', 'Stopping services...', 'Shutting down...', 'Goodbye.']

  return (
    <motion.div
      className="w-full h-full bg-black flex items-center justify-center relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Fade to black overlay */}
      <motion.div
        className="absolute inset-0 bg-black z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 2 ? 1 : 0 }}
        transition={{ duration: 1.5, delay: 0.2 }}
      />

      <div className="flex flex-col items-center gap-8 z-5">
        <motion.div
          className="w-16 h-16 rounded-full border-2 border-blue-500/50 flex items-center justify-center"
          animate={{ opacity: [1, 0.3, 1], scale: [1, 0.95, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 3L14 14" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M8 5.5A11 11 0 1 0 20 5.5" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        </motion.div>

        <div className="flex flex-col items-center gap-2">
          {messages.slice(0, phase + 1).map((msg, i) => (
            <motion.p
              key={i}
              className="text-white/60 text-sm font-display tracking-wider"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: i === phase ? 1 : 0.3, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {msg}
            </motion.p>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
