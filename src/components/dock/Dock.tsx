import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useOSStore } from '../../store/useOSStore'

interface AppDef {
  id: string
  label: string
  icon: JSX.Element
  color: string
  memMB: number
  cpuUsage: number
  cpuColor: 'red' | 'yellow' | 'green'
  priority: number
}

const APPS: AppDef[] = [
  { id: 'VSCode', label: 'VS Code', icon: <VSCodeIcon />, color: '#007ACC', memMB: 512, cpuUsage: 45, cpuColor: 'yellow', priority: 3 },
  { id: 'Browser', label: 'Browser', icon: <BrowserIcon />, color: '#4285F4', memMB: 768, cpuUsage: 70, cpuColor: 'red', priority: 2 },
  { id: 'Excel', label: 'Excel', icon: <ExcelIcon />, color: '#217346', memMB: 256, cpuUsage: 20, cpuColor: 'green', priority: 4 },
  { id: 'Notes', label: 'Notes', icon: <NotesIcon />, color: '#FFD60A', memMB: 64, cpuUsage: 5, cpuColor: 'green', priority: 5 },
  { id: 'Calculator', label: 'Calc', icon: <CalcIcon />, color: '#FF9500', memMB: 32, cpuUsage: 2, cpuColor: 'green', priority: 5 },
]

export default function Dock() {
  const { openApps, openApp, closeApp, addProcess, removeProcess, processes, setLocked, setScreen, setTerminalOpen, terminalOpen } = useOSStore()
  const [hovered, setHovered] = useState<string | null>(null)

  const handleAppClick = (app: AppDef) => {
    if (openApps.includes(app.id)) {
      closeApp(app.id)
    } else {
      openApp(app.id)
      addProcess({
        name: app.id,
        icon: app.id,
        color: app.cpuColor,
        cpuUsage: app.cpuUsage,
        memoryMB: app.memMB,
        priority: app.priority,
        burstTime: Math.floor(Math.random() * 10) + 3,
        state: 'running',
      })
    }
  }

  const handleLock = () => setLocked(true)
  const handleShutdown = () => setScreen('shutdown')
  const handleTerminal = () => setTerminalOpen(!terminalOpen)

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-end gap-2 z-50 px-4 py-2 rounded-2xl"
      style={{
        background: 'rgba(10,12,28,0.75)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
      }}>

      {/* Apps */}
      {APPS.map((app) => {
        const isOpen = openApps.includes(app.id)
        const isHov = hovered === app.id
        return (
          <div key={app.id} className="flex flex-col items-center relative">
            {/* Tooltip */}
            <AnimatePresence>
              {isHov && (
                <motion.div
                  className="absolute bottom-full mb-2 px-2 py-1 rounded-lg text-white text-xs font-medium whitespace-nowrap"
                  style={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)' }}
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                >
                  {app.label}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent" style={{ borderTopColor: 'rgba(0,0,0,0.8)' }} />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              id={`dock-${app.id}`}
              className="relative flex items-center justify-center rounded-2xl overflow-hidden cursor-pointer"
              style={{
                width: isHov ? 58 : 48,
                height: isHov ? 58 : 48,
                background: `${app.color}20`,
                border: `1px solid ${app.color}30`,
                transition: 'width 0.15s, height 0.15s',
              }}
              onHoverStart={() => setHovered(app.id)}
              onHoverEnd={() => setHovered(null)}
              onClick={() => handleAppClick(app)}
              whileTap={{ scale: 0.88, y: 4 }}
              animate={isOpen ? { y: [0, -6, 0] } : {}}
              transition={isOpen ? { duration: 0.3 } : {}}
            >
              {app.icon}

              {/* Bounce on open */}
              {isOpen && (
                <motion.div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                  style={{ background: app.color }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                />
              )}
            </motion.button>

            {/* Running dot */}
            {isOpen && (
              <div className="w-1 h-1 rounded-full mt-1" style={{ background: app.color }} />
            )}
          </div>
        )
      })}

      {/* Divider */}
      <div className="w-px h-10 mx-1" style={{ background: 'rgba(255,255,255,0.1)' }} />

      {/* Terminal */}
      <DockAction id="terminal" label="Terminal" color="#22c55e" onClick={handleTerminal} active={terminalOpen}>
        <TermIcon />
      </DockAction>

      {/* Divider */}
      <div className="w-px h-10 mx-1" style={{ background: 'rgba(255,255,255,0.1)' }} />

      {/* Lock */}
      <DockAction id="lock" label="Lock" color="#f59e0b" onClick={handleLock}>
        <LockIcon />
      </DockAction>

      {/* Shutdown */}
      <DockAction id="shutdown" label="Shutdown" color="#ef4444" onClick={handleShutdown}>
        <PowerIcon />
      </DockAction>
    </div>
  )
}

function DockAction({ id, label, color, onClick, active, children }: {
  id: string, label: string, color: string, onClick: () => void, active?: boolean, children: React.ReactNode
}) {
  const [hov, setHov] = useState(false)
  return (
    <div className="flex flex-col items-center relative">
      <AnimatePresence>
        {hov && (
          <motion.div
            className="absolute bottom-full mb-2 px-2 py-1 rounded-lg text-white text-xs whitespace-nowrap"
            style={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)' }}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        id={`dock-${id}`}
        className="w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
        style={{ background: `${color}18`, border: `1px solid ${color}30` }}
        onHoverStart={() => setHov(true)}
        onHoverEnd={() => setHov(false)}
        onClick={onClick}
        whileHover={{ scale: 1.12, boxShadow: `0 0 20px ${color}40` }}
        whileTap={{ scale: 0.9 }}
      >
        {children}
        {active && <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: color }} />}
      </motion.button>
    </div>
  )
}

function VSCodeIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <path d="M19 3L10 13L19 23L23 20V6L19 3Z" fill="#007ACC" opacity="0.8" />
      <path d="M3 9L10 13L3 17V9Z" fill="#007ACC" opacity="0.6" />
      <path d="M10 13L19 3L23 6L10 13Z" fill="#007ACC" />
      <path d="M10 13L19 23L23 20L10 13Z" fill="#007ACC" opacity="0.7" />
    </svg>
  )
}

function BrowserIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <circle cx="13" cy="13" r="9" stroke="#4285F4" strokeWidth="1.5" fill="none" />
      <ellipse cx="13" cy="13" rx="4" ry="9" stroke="#4285F4" strokeWidth="1.2" fill="none" />
      <line x1="4" y1="13" x2="22" y2="13" stroke="#4285F4" strokeWidth="1.2" />
      <line x1="5" y1="9" x2="21" y2="9" stroke="#4285F4" strokeWidth="1" opacity="0.6" />
      <line x1="5" y1="17" x2="21" y2="17" stroke="#4285F4" strokeWidth="1" opacity="0.6" />
    </svg>
  )
}

function ExcelIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <rect x="3" y="4" width="20" height="18" rx="2" stroke="#217346" strokeWidth="1.5" fill="rgba(33,115,70,0.15)" />
      <line x1="3" y1="9" x2="23" y2="9" stroke="#217346" strokeWidth="1" />
      <line x1="3" y1="14" x2="23" y2="14" stroke="#217346" strokeWidth="1" />
      <line x1="3" y1="19" x2="23" y2="19" stroke="#217346" strokeWidth="1" />
      <line x1="10" y1="4" x2="10" y2="22" stroke="#217346" strokeWidth="1" />
      <line x1="17" y1="4" x2="17" y2="22" stroke="#217346" strokeWidth="1" />
    </svg>
  )
}

function NotesIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <rect x="4" y="3" width="18" height="20" rx="2" stroke="#FFD60A" strokeWidth="1.5" fill="rgba(255,214,10,0.1)" />
      <line x1="8" y1="8" x2="18" y2="8" stroke="#FFD60A" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8" y1="12" x2="18" y2="12" stroke="#FFD60A" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="8" y1="16" x2="14" y2="16" stroke="#FFD60A" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function CalcIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <rect x="4" y="3" width="18" height="20" rx="2" stroke="#FF9500" strokeWidth="1.5" fill="rgba(255,149,0,0.1)" />
      <rect x="7" y="6" width="12" height="5" rx="1" fill="rgba(255,149,0,0.3)" stroke="#FF9500" strokeWidth="1" />
      <circle cx="8.5" cy="16" r="1.2" fill="#FF9500" />
      <circle cx="13" cy="16" r="1.2" fill="#FF9500" />
      <circle cx="17.5" cy="16" r="1.2" fill="#FF9500" />
      <circle cx="8.5" cy="20" r="1.2" fill="#FF9500" />
      <circle cx="13" cy="20" r="1.2" fill="#FF9500" />
      <rect cx="17.5" cy="20" x="16.5" y="19" width="2" height="2" fill="#FF9500" rx="0.3" />
    </svg>
  )
}

function TermIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="2" y="3" width="18" height="16" rx="2" stroke="#22c55e" strokeWidth="1.5" fill="rgba(34,197,94,0.1)" />
      <path d="M6 8L9 11L6 14" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="11" y1="14" x2="16" y2="14" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="5" y="10" width="12" height="9" rx="2" stroke="#f59e0b" strokeWidth="1.5" fill="rgba(245,158,11,0.1)" />
      <path d="M7 10V7a4 4 0 0 1 8 0v3" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="11" cy="15" r="1.5" fill="#f59e0b" />
    </svg>
  )
}

function PowerIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M11 3v7" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 5.5A8 8 0 1 0 15 5.5" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  )
}
