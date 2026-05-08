import { motion } from 'framer-motion'
import { useOSStore, type ModuleType } from '../../store/useOSStore'
import { JSX } from 'react'

interface Zone {
  id: ModuleType
  label: string
  sublabel: string
  icon: JSX.Element
  color: string
  glowColor: string
  gradient: string
  description: string
}

const zones: Zone[] = [
  {
    id: 'process',
    label: 'Process Manager',
    sublabel: 'CPU Scheduler',
    icon: <CPUIcon />,
    color: '#3b82f6',
    glowColor: 'rgba(59,130,246,0.4)',
    gradient: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.1))',
    description: 'Visualize CPU cores, threads, and scheduling algorithms',
  },
  {
    id: 'memory',
    label: 'Memory Manager',
    sublabel: 'RAM Allocator',
    icon: <RAMIcon />,
    color: '#8b5cf6',
    glowColor: 'rgba(139,92,246,0.4)',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(168,85,247,0.1))',
    description: 'Monitor heap, stack, and memory block allocation',
  },
  {
    id: 'files',
    label: 'File Manager',
    sublabel: 'File System',
    icon: <FSIcon />,
    color: '#06b6d4',
    glowColor: 'rgba(6,182,212,0.4)',
    gradient: 'linear-gradient(135deg, rgba(6,182,212,0.15), rgba(14,165,233,0.1))',
    description: 'Browse directories, create files, explore the VFS',
  },
  {
    id: 'io',
    label: 'I/O Devices',
    sublabel: 'Device Manager',
    icon: <IOIcon />,
    color: '#10b981',
    glowColor: 'rgba(16,185,129,0.4)',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(34,197,94,0.1))',
    description: 'Connect ports, manage devices, view hardware status',
  },
]

export default function DesktopZones() {
  const setModule = useOSStore(s => s.setModule)

  return (
    <div className="grid grid-cols-2 gap-5 px-8 w-full max-w-4xl">
      {zones.map((zone, idx) => (
        <motion.div
          key={zone.id}
          id={`zone-${zone.id}`}
          className="relative rounded-2xl overflow-hidden cursor-pointer group"
          style={{
            background: zone.gradient,
            border: `1px solid ${zone.color}25`,
            backdropFilter: 'blur(12px)',
          }}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: idx * 0.1 + 0.2, type: 'spring', stiffness: 200 }}
          whileHover={{
            scale: 1.03,
            boxShadow: `0 20px 60px ${zone.glowColor}, 0 0 0 1px ${zone.color}40`,
          }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setModule(zone.id)}
        >
          {/* Inner glow on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: `radial-gradient(circle at 50% 30%, ${zone.color}15, transparent 70%)` }} />

          {/* Corner accent */}
          <div className="absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10"
            style={{ background: zone.color }} />

          <div className="relative p-6 flex items-start gap-5">
            {/* Icon */}
            <motion.div
              className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${zone.color}20`, border: `1px solid ${zone.color}30` }}
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              {zone.icon}
            </motion.div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-white font-display font-semibold text-base">{zone.label}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono"
                  style={{ background: `${zone.color}20`, color: zone.color, border: `1px solid ${zone.color}30` }}>
                  {zone.sublabel}
                </span>
              </div>
              <p className="text-white/50 text-xs leading-relaxed">{zone.description}</p>

              {/* Click hint */}
              <div className="mt-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-1 h-1 rounded-full" style={{ background: zone.color }} />
                <span className="text-xs" style={{ color: zone.color }}>Click to open →</span>
              </div>
            </div>
          </div>

          {/* Status bar */}
          <div className="px-6 pb-4">
            <div className="h-px w-full mb-3" style={{ background: `${zone.color}20` }} />
            <div className="flex items-center justify-between">
              <StatusDots color={zone.color} />
              <span className="text-white/20 text-[10px] font-mono">ACTIVE</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function StatusDots({ color }: { color: string }) {
  return (
    <div className="flex gap-1.5">
      {[1,0.6,0.3].map((op, i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: color, opacity: op }}
          animate={{ opacity: [op, op * 1.5, op] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
    </div>
  )
}

function CPUIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <rect x="8" y="8" width="14" height="14" rx="2" stroke="#3b82f6" strokeWidth="1.5" fill="rgba(59,130,246,0.1)" />
      <rect x="11" y="11" width="8" height="8" rx="1" fill="rgba(59,130,246,0.3)" />
      <line x1="11" y1="5" x2="11" y2="8" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="15" y1="5" x2="15" y2="8" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="19" y1="5" x2="19" y2="8" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="11" y1="22" x2="11" y2="25" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="15" y1="22" x2="15" y2="25" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="19" y1="22" x2="19" y2="25" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5" y1="11" x2="8" y2="11" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5" y1="15" x2="8" y2="15" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5" y1="19" x2="8" y2="19" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="11" x2="25" y2="11" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="15" x2="25" y2="15" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="22" y1="19" x2="25" y2="19" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function RAMIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <rect x="3" y="10" width="24" height="12" rx="2" stroke="#8b5cf6" strokeWidth="1.5" fill="rgba(139,92,246,0.1)" />
      <rect x="6" y="13" width="3" height="6" rx="0.5" fill="rgba(139,92,246,0.4)" />
      <rect x="11" y="13" width="3" height="6" rx="0.5" fill="rgba(139,92,246,0.4)" />
      <rect x="16" y="13" width="3" height="6" rx="0.5" fill="rgba(139,92,246,0.6)" />
      <rect x="21" y="13" width="3" height="6" rx="0.5" fill="rgba(139,92,246,0.3)" />
      <line x1="8" y1="22" x2="8" y2="25" stroke="#8b5cf6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="13" y1="22" x2="13" y2="25" stroke="#8b5cf6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="18" y1="22" x2="18" y2="25" stroke="#8b5cf6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="23" y1="22" x2="23" y2="25" stroke="#8b5cf6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function FSIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <path d="M5 8C5 6.9 5.9 6 7 6H13L15 9H23C24.1 9 25 9.9 25 11V22C25 23.1 24.1 24 23 24H7C5.9 24 5 23.1 5 22V8Z" stroke="#06b6d4" strokeWidth="1.5" fill="rgba(6,182,212,0.1)" />
      <line x1="9" y1="14" x2="21" y2="14" stroke="#06b6d4" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="9" y1="17" x2="17" y2="17" stroke="#06b6d4" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="9" y1="20" x2="19" y2="20" stroke="#06b6d4" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function IOIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <rect x="4" y="8" width="22" height="15" rx="2" stroke="#10b981" strokeWidth="1.5" fill="rgba(16,185,129,0.1)" />
      <rect x="8" y="12" width="4" height="3" rx="0.5" stroke="#10b981" strokeWidth="1.2" fill="rgba(16,185,129,0.2)" />
      <rect x="15" y="12" width="4" height="3" rx="0.5" stroke="#10b981" strokeWidth="1.2" fill="rgba(16,185,129,0.3)" />
      <circle cx="10" cy="19" r="1.5" fill="#10b981" opacity="0.5" />
      <circle cx="17" cy="19" r="1.5" fill="#10b981" opacity="0.7" />
      <line x1="13" y1="23" x2="17" y2="26" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="17" y1="23" x2="13" y2="26" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
