import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'

interface PortDef {
  id:    string
  label: string
  spec:  string
  color: string
  glow:  string
  x:     number   // 0-100 percentage along the bottom edge
  shape: 'rect-wide' | 'rect-sq' | 'round' | 'oval' | 'usbc'
}

const PORTS: PortDef[] = [
  { id:'hdmi-1',  label:'HDMI (4K)',               spec:'HDMI 2.1 · 48 Gbps',      color:'#3b82f6', glow:'rgba(59,130,246,0.8)',   x:8,  shape:'rect-wide' },
  { id:'usb-a-1', label:'USB-A 3.2 Gen 2',         spec:'10 Gbps · 15W Charging',  color:'#f59e0b', glow:'rgba(245,158,11,0.8)',   x:20, shape:'rect-wide' },
  { id:'usb-a-2', label:'USB-A 3.2 Gen 1',         spec:'5 Gbps · Standard',       color:'#f59e0b', glow:'rgba(245,158,11,0.8)',   x:32, shape:'rect-wide' },
  { id:'eth-1',   label:'Gigabit Ethernet',         spec:'RJ45 · 1 Gbps',           color:'#ef4444', glow:'rgba(239,68,68,0.8)',    x:45, shape:'rect-sq'  },
  { id:'sd-1',    label:'UHS-II SD Card Reader',    spec:'312 MB/s · Full-size',    color:'#22c55e', glow:'rgba(34,197,94,0.8)',    x:58, shape:'oval'     },
  { id:'audio-1', label:'3.5mm Headphone Jack',     spec:'Hi-Fi Analog · TRRS',     color:'#a855f7', glow:'rgba(168,85,247,0.8)',   x:70, shape:'round'    },
  { id:'usb-c-1', label:'Thunderbolt 4',            spec:'40 Gbps · 100W PD',       color:'#06b6d4', glow:'rgba(6,182,212,0.8)',    x:80, shape:'usbc'     },
  { id:'usb-c-2', label:'USB-C (Power Delivery)',   spec:'USB 3.2 · 65W PD',        color:'#8b5cf6', glow:'rgba(139,92,246,0.8)',   x:91, shape:'usbc'     },
]

function PortShape({ shape, color, glow, connected }: { shape: PortDef['shape']; color: string; glow: string; connected: boolean }) {
  const style: React.CSSProperties = {
    filter: connected ? `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 16px ${color})` : undefined,
    opacity: connected ? 1 : 0.35,
  }
  switch (shape) {
    case 'rect-wide': return <rect x="1" y="3" width="20" height="12" rx="1.5" fill={`${color}40`} stroke={color} strokeWidth="1.5" style={style}/>
    case 'rect-sq':   return <rect x="3" y="2" width="16" height="14" rx="1.5" fill={`${color}40`} stroke={color} strokeWidth="1.5" style={style}/>
    case 'oval':      return <rect x="2" y="4" width="18" height="10" rx="5" fill={`${color}40`} stroke={color} strokeWidth="1.5" style={style}/>
    case 'round':     return <circle cx="11" cy="9" r="7" fill={`${color}40`} stroke={color} strokeWidth="1.5" style={style}/>
    case 'usbc':      return <rect x="3" y="4" width="16" height="10" rx="5" fill={`${color}40`} stroke={color} strokeWidth="1.5" style={style}/>
  }
}

export default function IODevices() {
  const { setModule, ioDevices, connectDevice, disconnectDevice, addTerminalLine } = useOSStore()
  const [hovered, setHovered] = useState<string|null>(null)
  const [selected, setSelected] = useState<string|null>(null)

  const getDevice = (id: string) => ioDevices.find(d => d.id === id)

  const handleToggle = (id: string) => {
    const dev = getDevice(id)
    if (!dev) return
    if (dev.connected) {
      disconnectDevice(id)
      addTerminalLine(`[  ${(Date.now()/1000).toFixed(2)}] ${dev.port.toLowerCase()}: device disconnected`)
    } else {
      connectDevice(id)
    }
  }

  const selPort = PORTS.find(p => p.id === selected)
  const selDev  = selected ? getDevice(selected) : null

  return (
    <motion.div className="absolute left-0 right-0 bottom-0 z-40 flex flex-col overflow-hidden"
      style={{ top:36, background:'radial-gradient(ellipse at 50% 80%, #0d1520 0%, #060a10 100%)' }}
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
      exit={{ opacity:0, y:20 }} transition={{ duration:0.3 }}>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 flex-shrink-0"
        style={{ background:'rgba(5,10,20,0.9)', borderBottom:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(10px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background:'linear-gradient(135deg,#10b981,#06b6d4)', boxShadow:'0 0 20px rgba(16,185,129,0.4)' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="5" width="16" height="10" rx="2" stroke="white" strokeWidth="1.5" fill="none"/>
              <rect x="5" y="8" width="3" height="4" rx="0.5" stroke="white" strokeWidth="1" fill="rgba(255,255,255,0.2)"/>
              <rect x="12" y="8" width="3" height="4" rx="0.5" stroke="white" strokeWidth="1" fill="rgba(255,255,255,0.2)"/>
            </svg>
          </div>
          <div>
            <h2 className="text-white font-display font-bold text-lg">I/O Device Manager</h2>
            <p className="text-emerald-400/50 text-xs font-mono">{ioDevices.filter(d=>d.connected).length} of {ioDevices.length} ports active</p>
          </div>
        </div>
        <motion.button
          id="io-devices-close"
          onClick={() => setModule(null)}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold font-mono flex-shrink-0"
          style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.45)', color:'#f87171' }}
          whileHover={{ scale:1.04, background:'rgba(239,68,68,0.28)' }}
          whileTap={{ scale:0.96 }}>
          <X size={13}/> CLOSE
        </motion.button>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden p-6 gap-6">

        {/* ── Laptop bottom-edge port view ── */}
        <div className="flex-1 flex flex-col items-center justify-center relative">
          {/* Laptop chassis */}
          <div className="relative" style={{ width: 700, maxWidth: '100%' }}>
            {/* Bottom chassis bar */}
            <div className="relative h-24 rounded-2xl overflow-hidden"
              style={{
                background:'linear-gradient(180deg, #1a1d2e 0%, #0f1018 50%, #0a0c14 100%)',
                border:'1px solid rgba(255,255,255,0.1)',
                boxShadow:'0 20px 60px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)',
              }}>
              {/* Subtle brushed-metal texture */}
              <div className="absolute inset-0 opacity-5"
                style={{ backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.5) 2px,rgba(255,255,255,0.5) 3px)' }}/>

              {/* Ports row */}
              <div className="absolute inset-0 flex items-center">
                {PORTS.map(port => {
                  const dev = getDevice(port.id)
                  const connected = dev?.connected
                  const isHov = hovered === port.id
                  const isSel = selected === port.id
                  return (
                    <motion.button
                      key={port.id}
                      id={`port-${port.id}`}
                      className="absolute flex flex-col items-center cursor-pointer"
                      style={{ left:`${port.x}%`, transform:'translateX(-50%)' }}
                      onHoverStart={() => setHovered(port.id)}
                      onHoverEnd={() => setHovered(null)}
                      onClick={() => setSelected(port.id === selected ? null : port.id)}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {/* Port SVG */}
                      <svg width="22" height="18" viewBox="0 0 22 18">
                        <PortShape shape={port.shape} color={port.color} glow={port.glow} connected={!!connected}/>
                        {/* Inner pins for USB-A */}
                        {(port.shape === 'rect-wide') && (
                          <>
                            <line x1="4" y1="7" x2="4" y2="11" stroke={port.color} strokeWidth="1" opacity={connected?0.8:0.2}/>
                            <line x1="8" y1="7" x2="8" y2="11" stroke={port.color} strokeWidth="1" opacity={connected?0.8:0.2}/>
                          </>
                        )}
                      </svg>

                      {/* Glow ring when connected */}
                      {connected && (
                        <motion.div className="absolute inset-0 rounded"
                          style={{ boxShadow:`0 0 20px ${port.glow}` }}
                          animate={{ opacity:[0.6,1,0.6] }} transition={{ duration:1.5, repeat:Infinity }}/>
                      )}

                      {/* Selection indicator */}
                      {isSel && (
                        <motion.div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                          style={{ background: port.color }} layoutId="portSel"/>
                      )}
                    </motion.button>
                  )
                })}
              </div>

              {/* Laptop vent slots on the right */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1">
                {Array.from({length:5}).map((_,i) => <div key={i} className="w-8 h-0.5 rounded-full bg-white/5"/>)}
              </div>
            </div>

            {/* Port labels below */}
            <div className="relative h-20 mt-2">
              {PORTS.map(port => {
                const dev = getDevice(port.id)
                const connected = dev?.connected
                return (
                  <motion.div key={port.id}
                    className="absolute flex flex-col items-center cursor-pointer"
                    style={{ left:`${port.x}%`, transform:'translateX(-50%)', top:0 }}
                    onClick={() => setSelected(port.id === selected ? null : port.id)}
                    animate={{ opacity: hovered===port.id||selected===port.id ? 1 : 0.5 }}
                  >
                    {/* Vertical line */}
                    <div className="w-px h-4 mb-1" style={{ background: connected ? port.color : 'rgba(255,255,255,0.15)' }}/>
                    <span className="text-[9px] font-bold font-mono text-center whitespace-nowrap"
                      style={{ color: connected ? port.color : 'rgba(255,255,255,0.35)',
                        textShadow: connected ? `0 0 8px ${port.color}` : 'none' }}>
                      {port.label}
                    </span>
                    {connected && (
                      <motion.span className="text-[8px] font-mono mt-0.5" style={{ color: port.color, opacity:0.7 }}
                        initial={{ opacity:0 }} animate={{ opacity:0.7 }}>
                        ACTIVE
                      </motion.span>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ── Bottom panel: port detail ── */}
        <AnimatePresence>
          {selPort && selDev && (
            <motion.div className="flex-shrink-0 rounded-2xl overflow-hidden"
              style={{ background:'rgba(255,255,255,0.04)', border:`1px solid ${selPort.color}30` }}
              initial={{ opacity:0, y:20, height:0 }} animate={{ opacity:1, y:0, height:'auto' }}
              exit={{ opacity:0, y:20, height:0 }} transition={{ duration:0.25 }}>
              <div className="flex items-stretch gap-0">
                {/* Color accent bar */}
                <div className="w-1 flex-shrink-0" style={{ background:`linear-gradient(180deg,${selPort.color},transparent)` }}/>
                <div className="flex-1 p-4 flex items-center gap-6">
                  {/* Port icon large */}
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background:`${selPort.color}15`, border:`1px solid ${selPort.color}30`, boxShadow:`0 0 20px ${selPort.color}20` }}>
                    <svg width="36" height="28" viewBox="0 0 22 18">
                      <PortShape shape={selPort.shape} color={selPort.color} glow={selPort.glow} connected={!!selDev.connected}/>
                    </svg>
                  </div>
                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-sm mb-0.5">{selPort.label}</h3>
                    <p className="text-white/40 text-xs">{selPort.spec}</p>
                    {selDev.connected && <p className="text-xs mt-1 font-mono" style={{ color:selPort.color }}>Mounted at {selDev.mountPath}</p>}
                  </div>
                  {/* Stats grid */}
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-xs">
                    {[['Port',selDev.port],['Speed',selDev.speed],['Status',selDev.connected?'Connected':'Empty']].map(([l,v]) => (
                      <div key={l}>
                        <span className="text-white/30 block text-[10px]">{l}</span>
                        <span className="font-mono" style={{ color: l==='Status' ? (selDev.connected ? '#22c55e' : 'rgba(255,255,255,0.4)') : 'rgba(255,255,255,0.65)' }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  {/* Connect button */}
                  <motion.button id={`connect-${selPort.id}`}
                    onClick={() => handleToggle(selPort.id)}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold flex-shrink-0"
                    style={{
                      background: selDev.connected ? 'rgba(239,68,68,0.15)' : `${selPort.color}20`,
                      border: `1px solid ${selDev.connected ? 'rgba(239,68,68,0.35)' : selPort.color+'40'}`,
                      color: selDev.connected ? '#ef4444' : selPort.color,
                      boxShadow: selDev.connected ? 'none' : `0 0 20px ${selPort.color}25`,
                    }}
                    whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}>
                    {selDev.connected ? 'Disconnect' : 'Connect Device'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Port grid */}
        <div className="grid grid-cols-4 gap-3 flex-shrink-0">
          {PORTS.map(port => {
            const dev = getDevice(port.id)
            return (
              <motion.div key={port.id}
                className="flex items-center gap-2.5 p-3 rounded-xl cursor-pointer"
                style={{
                  background: selected===port.id ? `${port.color}12` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${selected===port.id ? port.color+'30' : 'rgba(255,255,255,0.07)'}`,
                }}
                onClick={() => setSelected(port.id === selected ? null : port.id)}
                whileHover={{ scale:1.02 }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: dev?.connected ? port.color : 'rgba(255,255,255,0.15)',
                    boxShadow: dev?.connected ? `0 0 6px ${port.color}` : 'none' }}/>
                <div className="flex-1 min-w-0">
                  <div className="text-white/70 text-[10px] font-medium truncate">{port.label}</div>
                  <div className="text-white/25 text-[9px] font-mono">{port.spec.split('·')[0].trim()}</div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
