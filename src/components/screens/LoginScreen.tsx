import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'

const CORRECT_PIN = '1234'

export default function LoginScreen() {
  const setScreen = useOSStore(s => s.setScreen)
  const username = useOSStore(s => s.username)
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleKey = (digit: string) => {
    if (success) return
    if (digit === 'DEL') { setPin(p => p.slice(0, -1)); setError(false); return }
    if (pin.length >= 4) return
    const newPin = pin + digit
    setPin(newPin)
    if (newPin.length === 4) {
      if (newPin === CORRECT_PIN) {
        setSuccess(true)
        setTimeout(() => setScreen('desktop'), 1200)
      } else {
        setError(true)
        setTimeout(() => { setPin(''); setError(false) }, 800)
      }
    }
  }

  return (
    <motion.div
      className="w-full h-full relative flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6 }}
    >
      {/* Animated wallpaper background */}
      <div className="absolute inset-0 gradient-bg">
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        {/* Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)', filter: 'blur(40px)' }} />

        {/* Floating particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-blue-400/30"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ y: [-20, 20, -20], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
          />
        ))}
      </div>

      {/* Blur overlay when not success */}
      <motion.div
        className="absolute inset-0"
        style={{ backdropFilter: success ? 'blur(0px)' : 'blur(4px)' }}
        animate={{ backdropFilter: success ? 'blur(0px)' : 'blur(4px)' }}
        transition={{ duration: 0.8 }}
      />

      {/* Login card */}
      <AnimatePresence>
        {!success && (
          <motion.div
            className="relative z-10 w-80 rounded-3xl overflow-hidden"
            style={{
              background: 'rgba(10,12,30,0.75)',
              backdropFilter: 'blur(32px)',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
            }}
            initial={{ y: 40, opacity: 0, scale: 0.95 }}
            animate={error ? { x: [-8, 8, -8, 8, 0] } : { y: 0, opacity: 1, scale: 1 }}
            exit={{ scale: 1.1, opacity: 0 }}
            transition={{ duration: error ? 0.4 : 0.5, type: error ? 'tween' : 'spring', stiffness: 200 }}
          >
            {/* Top accent */}
            <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, transparent, #3b82f6, #8b5cf6, transparent)' }} />

            <div className="p-8 flex flex-col items-center gap-6">
              {/* Avatar */}
              <motion.div
                className="relative"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl relative overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, #1e3a5f, #2d1b69)', border: '2px solid rgba(59,130,246,0.3)' }}>
                  {/* Avatar illustration */}
                  <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                    <circle cx="28" cy="22" r="10" fill="rgba(255,255,255,0.85)" />
                    <ellipse cx="28" cy="48" rx="18" ry="12" fill="rgba(255,255,255,0.85)" />
                  </svg>
                </div>
                {/* Online indicator */}
                <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-black" />
              </motion.div>

              {/* Username */}
              <div className="text-center">
                <h2 className="text-xl font-semibold text-white font-display">{username}</h2>
                <p className="text-white/40 text-xs mt-1 tracking-wider">EduOS User</p>
              </div>

              {/* PIN dots */}
              <div className="flex gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-3 h-3 rounded-full border-2"
                    animate={
                      error
                        ? { borderColor: '#ef4444', background: i < pin.length ? '#ef4444' : 'transparent' }
                        : {
                            borderColor: i < pin.length ? '#3b82f6' : 'rgba(255,255,255,0.2)',
                            background: i < pin.length ? '#3b82f6' : 'transparent',
                            scale: i < pin.length ? [1, 1.3, 1] : 1,
                          }
                    }
                    transition={{ duration: 0.2 }}
                  />
                ))}
              </div>

              {/* PIN Keypad */}
              <div className="grid grid-cols-3 gap-3 w-full">
                {['1','2','3','4','5','6','7','8','9','DEL','0','↵'].map((key) => (
                  <motion.button
                    key={key}
                    id={`pin-key-${key}`}
                    onClick={() => handleKey(key === '↵' ? '' : key)}
                    className="h-12 rounded-xl text-white font-semibold text-sm flex items-center justify-center"
                    style={{
                      background: key === 'DEL' ? 'rgba(239,68,68,0.15)' : key === '↵' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    whileHover={{ background: 'rgba(255,255,255,0.12)', scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ duration: 0.1 }}
                  >
                    {key}
                  </motion.button>
                ))}
              </div>

              {error && (
                <motion.p
                  className="text-red-400 text-xs text-center"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  Incorrect PIN. Try again.
                </motion.p>
              )}

              <p className="text-white/20 text-xs">Default PIN: 1234</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success flash */}
      {success && (
        <motion.div
          className="absolute inset-0 z-20"
          style={{ background: 'rgba(59,130,246,0.1)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1 }}
        />
      )}

      {/* Bottom time */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center z-10">
        <Clock />
      </div>
    </motion.div>
  )
}

function Clock() {
  const clockTime = useOSStore(s => s.clockTime)
  const d = new Date(clockTime)
  return (
    <div>
      <div className="text-3xl font-light text-white/80 font-display tracking-wider">
        {d.getHours().toString().padStart(2, '0')}:{d.getMinutes().toString().padStart(2, '0')}
      </div>
      <div className="text-white/40 text-sm mt-1">
        {d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </div>
    </div>
  )
}
