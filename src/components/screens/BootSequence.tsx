import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'

const LOG_LINES = [
  '[    0.000000] EduOS kernel version 6.1.0-eduos',
  '[    0.000001] BIOS-provided memory map: 8192 MB',
  '[    0.000010] ACPI: RSDP 0x00000000000F0490 validated',
  '[    0.000124] Initializing CPU0: Intel Core i7 (4 cores)',
  '[    0.000215] Mounting root filesystem...',
  '[    0.000432] Loading kernel modules...',
  '[    0.000680] drivers/usb: USB core initialized',
  '[    0.000891] PCI: probing configuration type 01',
  '[    0.001200] SCSI subsystem initialized',
  '[    0.001540] Initializing process scheduler (CFS)...',
  '[    0.001890] Memory management unit: ready',
  '[    0.002100] Virtual memory: 8192 MB available',
  '[    0.002350] EXT4 filesystem driver loaded',
  '[    0.002600] Starting network subsystem...',
  '[    0.002900] eth0: Ethernet controller detected',
  '[    0.003100] Starting system services...',
  '[    0.003400] systemd: PID 1 started',
  '[    0.003700] Mounting /proc filesystem...',
  '[    0.003900] Mounting /sys filesystem...',
  '[    0.004200] Loading audio driver: HDA Intel PCH',
  '[    0.004500] GPU: NVIDIA driver loaded',
  '[    0.004800] Starting D-Bus message daemon...',
  '[    0.005100] Starting login manager...',
  '[    0.005400] EduOS desktop environment: ready',
  '[    0.005600] All systems operational.',
]

export default function BootSequence() {
  const setScreen = useOSStore(s => s.setScreen)
  const [progress, setProgress] = useState(0)
  const [logs, setLogs] = useState<string[]>([])
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Progress animation over 8s
    const totalMs = 7800
    const interval = 80
    const step = (interval / totalMs) * 100
    const progTimer = setInterval(() => {
      setProgress(p => {
        const next = Math.min(p + step, 100)
        if (next >= 100) clearInterval(progTimer)
        return next
      })
    }, interval)

    // Log lines appear progressively
    LOG_LINES.forEach((line, i) => {
      setTimeout(() => {
        setLogs(l => [...l, line])
        if (logRef.current) {
          logRef.current.scrollTop = logRef.current.scrollHeight
        }
      }, (i / LOG_LINES.length) * 7000 + 200)
    })

    const done = setTimeout(() => setScreen('login'), 8200)
    return () => { clearInterval(progTimer); clearTimeout(done) }
  }, [setScreen])

  return (
    <motion.div
      className="w-full h-full flex flex-col items-center justify-center bg-black relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none scanline opacity-30 z-10" />

      {/* Top: OS Logo */}
      <div className="flex flex-col items-center gap-6 mb-12 z-10">
        {/* Animated logo */}
        <motion.div
          className="relative"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, type: 'spring', stiffness: 200 }}
        >
          {/* Spinning ring */}
          <motion.div
            className="absolute inset-[-20px] rounded-full border border-blue-500/20"
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-[-12px] rounded-full border border-cyan-500/15"
            animate={{ rotate: -360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />

          <div className="w-20 h-20 rounded-2xl gradient-cyan-blue flex items-center justify-center relative"
            style={{ boxShadow: '0 0 40px rgba(59,130,246,0.6), 0 0 80px rgba(6,182,212,0.3)' }}>
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
              <rect x="4" y="4" width="34" height="26" rx="3" stroke="white" strokeWidth="2.5" fill="none" />
              <line x1="14" y1="30" x2="28" y2="30" stroke="white" strokeWidth="2.5" />
              <line x1="10" y1="37" x2="32" y2="37" stroke="white" strokeWidth="2.5" />
              <circle cx="21" cy="17" r="5" stroke="white" strokeWidth="2" fill="none" />
              <line x1="21" y1="12" x2="21" y2="8" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <line x1="25.5" y1="13.5" x2="28" y2="11" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <line x1="16.5" y1="13.5" x2="14" y2="11" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </motion.div>

        <motion.h1
          className="text-4xl font-display font-bold tracking-wider text-white"
          style={{ textShadow: '0 0 30px rgba(59,130,246,0.8)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          EduOS
        </motion.h1>
        <motion.p
          className="text-blue-400/70 text-sm tracking-[0.4em] uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Educational Operating System
        </motion.p>
      </div>

      {/* Progress bar */}
      <div className="w-80 z-10 mb-6">
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full relative overflow-hidden"
            style={{
              background: 'linear-gradient(90deg, #06b6d4, #3b82f6, #8b5cf6)',
              width: `${progress}%`,
              transition: 'width 0.08s linear',
            }}
          >
            {/* Shimmer */}
            <div className="absolute inset-0 animate-shimmer" />
          </motion.div>
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-white/30 text-xs font-mono">Loading EduOS...</span>
          <span className="text-blue-400/60 text-xs font-mono">{Math.floor(progress)}%</span>
        </div>
      </div>

      {/* Scrolling logs */}
      <div
        ref={logRef}
        className="w-full max-w-2xl h-48 overflow-hidden z-10 px-4"
      >
        <div className="space-y-0.5">
          {logs.map((line, i) => (
            <motion.div
              key={i}
              className="text-green-400/80 text-xs font-mono leading-5"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              {line}
            </motion.div>
          ))}
          {/* Blinking cursor */}
          <span className="text-green-400 text-xs font-mono animate-blink">█</span>
        </div>
      </div>
    </motion.div>
  )
}
