import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'

const PROG_COLORS = [
  { name:'Program A', color:'#ef4444', glow:'rgba(239,68,68,0.8)'   },
  { name:'Program B', color:'#3b82f6', glow:'rgba(59,130,246,0.8)'  },
  { name:'Program C', color:'#22c55e', glow:'rgba(34,197,94,0.8)'   },
  { name:'Program D', color:'#a855f7', glow:'rgba(168,85,247,0.8)'  },
  { name:'Program E', color:'#f59e0b', glow:'rgba(245,158,11,0.8)'  },
  { name:'Program F', color:'#06b6d4', glow:'rgba(6,182,212,0.8)'   },
]

// Deterministic pseudo-random layout for heap blocks
const HEAP_BLOCKS = [
  { w:80, h:60, x:5,   y:10,  prog:0 },
  { w:55, h:40, x:100, y:5,   prog:1 },
  { w:100,h:35, x:170, y:20,  prog:2 },
  { w:45, h:70, x:290, y:5,   prog:3 },
  { w:70, h:45, x:350, y:20,  prog:4 },
  { w:90, h:55, x:30,  y:85,  prog:5 },
  { w:60, h:40, x:135, y:65,  prog:0 },
  { w:55, h:65, x:210, y:55,  prog:1 },
  { w:80, h:35, x:280, y:75,  prog:2 },
  { w:50, h:50, x:375, y:60,  prog:3 },
]

export default function MemoryManager() {
  const setModule   = useOSStore(s => s.setModule)
  const processes   = useOSStore(s => s.processes)
  const memoryTotal = useOSStore(s => s.memoryTotal)

  const usedMB  = processes.reduce((s,p) => s + p.memoryMB, 0)
  const freeMB  = memoryTotal - usedMB
  const usedPct = Math.min(100,(usedMB/memoryTotal)*100)

  // Stack blocks — one per process, ordered
  const stackBlocks = processes.slice(0, 6).map((p,i) => ({
    label: `${p.name.toUpperCase().padEnd(12)} — 0x${(0xFE00 + i*0x12).toString(16).toUpperCase()}`,
    color: PROG_COLORS[i % PROG_COLORS.length].color,
    glow:  PROG_COLORS[i % PROG_COLORS.length].glow,
    mb:    p.memoryMB,
  }))

  // Which heap blocks to show
  const activeHeap = HEAP_BLOCKS.filter(b => b.prog < processes.length)

  return (
    <motion.div className="absolute left-0 right-0 bottom-0 z-40 flex flex-col overflow-hidden"
      style={{ top:36, background:'radial-gradient(ellipse at 60% 40%, #0a0518 0%, #04020f 100%)' }}
      initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }}
      exit={{ opacity:0, scale:0.97 }} transition={{ duration:0.3 }}>

      {/* PCB circuit bg */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="pcb" width="60" height="60" patternUnits="userSpaceOnUse">
            <line x1="0" y1="30" x2="60" y2="30" stroke="#8b5cf6" strokeWidth="0.4"/>
            <line x1="30" y1="0" x2="30" y2="60" stroke="#8b5cf6" strokeWidth="0.4"/>
            <circle cx="30" cy="30" r="2" fill="none" stroke="#8b5cf6" strokeWidth="0.5"/>
            <circle cx="0"  cy="30" r="1.2" fill="#8b5cf6"/>
            <circle cx="60" cy="30" r="1.2" fill="#8b5cf6"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pcb)"/>
      </svg>
      <div className="absolute inset-0 pointer-events-none scanline opacity-20"/>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-purple-900/50"
        style={{ background:'rgba(4,2,15,0.9)', backdropFilter:'blur(10px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background:'linear-gradient(135deg,#8b5cf6,#06b6d4)', boxShadow:'0 0 20px rgba(139,92,246,0.5)' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="7" width="16" height="8" rx="2" stroke="white" strokeWidth="1.5"/>
              <rect x="5" y="9" width="2" height="4" rx="0.5" fill="white" opacity="0.7"/>
              <rect x="9" y="9" width="2" height="4" rx="0.5" fill="white"/>
              <rect x="13" y="9" width="2" height="4" rx="0.5" fill="white" opacity="0.5"/>
              <line x1="6" y1="15" x2="6" y2="18" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="10" y1="15" x2="10" y2="18" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="14" y1="15" x2="14" y2="18" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h2 className="text-white font-display font-bold text-lg">Memory Manager</h2>
            <p className="text-purple-400/60 text-xs font-mono">{usedMB} MB used · {freeMB} MB free · DDR5-4800</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Usage ring */}
          <div className="relative w-12 h-12">
            <svg width="48" height="48" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="18" fill="none" stroke="rgba(139,92,246,0.15)" strokeWidth="4"/>
              <motion.circle cx="24" cy="24" r="18" fill="none" stroke="#8b5cf6" strokeWidth="4"
                strokeLinecap="round" strokeDasharray={`${2*Math.PI*18}`}
                animate={{ strokeDashoffset: 2*Math.PI*18*(1-usedPct/100) }}
                style={{ rotate:-90, transformOrigin:'center', filter:'drop-shadow(0 0 6px #8b5cf6)' }}
                transition={{ duration:1 }}/>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-purple-300 text-[9px] font-mono font-bold">{Math.floor(usedPct)}%</span>
            </div>
          </div>
          <motion.button
            id="memory-manager-close"
            onClick={() => setModule(null)}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold font-mono flex-shrink-0"
            style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.45)', color:'#f87171' }}
            whileHover={{ scale:1.04, background:'rgba(239,68,68,0.28)' }}
            whileTap={{ scale:0.96 }}>
            <X size={13}/> CLOSE
          </motion.button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex gap-4 p-6 overflow-hidden relative z-10">

        {/* Central panel: Stack + Heap */}
        <div className="flex-1 flex flex-col gap-3">

          {/* ── STACK REGION ── */}
          <div className="rounded-2xl overflow-hidden flex-shrink-0"
            style={{ border:'1px solid rgba(139,92,246,0.3)', background:'rgba(10,5,30,0.85)' }}>
            <div className="flex items-center justify-between px-4 py-2"
              style={{ background:'rgba(139,92,246,0.1)', borderBottom:'1px solid rgba(139,92,246,0.2)' }}>
              <span className="text-purple-300/80 text-xs font-mono font-bold tracking-wider">↓ STACK REGION — ORDERED BLOCKS</span>
              <span className="text-purple-400/40 text-[10px] font-mono">512 MB reserved</span>
            </div>
            <div className="p-3 space-y-1.5">
              <AnimatePresence>
                {stackBlocks.length > 0 ? stackBlocks.map((b,i) => (
                  <motion.div key={b.label}
                    className="flex items-center gap-3 h-9 rounded-lg px-4 relative overflow-hidden"
                    style={{ background:`${b.color}18`, border:`1px solid ${b.color}40` }}
                    initial={{ x:-40, opacity:0 }} animate={{ x:0, opacity:1 }}
                    exit={{ x:40, opacity:0 }} transition={{ delay:i*0.05 }}>
                    {/* Fill bar */}
                    <motion.div className="absolute inset-0 origin-left"
                      style={{ background:`${b.color}12` }}
                      animate={{ scaleX: [0.6,1,0.6] }} transition={{ duration:3, repeat:Infinity, delay:i*0.4 }}/>
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background:b.color, boxShadow:`0 0 8px ${b.color}` }}/>
                    <span className="text-white/80 text-xs font-mono flex-1">{b.label}</span>
                    <span className="text-white/35 text-[10px] font-mono">{b.mb} MB</span>
                  </motion.div>
                )) : (
                  <div className="text-purple-400/20 text-xs font-mono text-center py-4">No stack frames — launch apps</div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── HEAP REGION ── */}
          <div className="flex-1 rounded-2xl overflow-hidden"
            style={{ border:'1px solid rgba(6,182,212,0.25)', background:'rgba(5,12,22,0.85)', minHeight:180 }}>
            <div className="flex items-center justify-between px-4 py-2"
              style={{ background:'rgba(6,182,212,0.08)', borderBottom:'1px solid rgba(6,182,212,0.15)' }}>
              <span className="text-cyan-300/80 text-xs font-mono font-bold tracking-wider">↑ HEAP REGION — SCATTERED BLOCKS</span>
              <span className="text-cyan-400/40 text-[10px] font-mono">{usedMB} MB allocated</span>
            </div>
            <div className="relative w-full" style={{ height:180 }}>
              <AnimatePresence>
                {activeHeap.map((blk,i) => {
                  const prog = PROG_COLORS[blk.prog % PROG_COLORS.length]
                  return (
                    <motion.div key={i}
                      className="absolute rounded-lg flex items-center justify-center text-[8px] font-mono font-bold"
                      style={{
                        left:blk.x, top:blk.y, width:blk.w, height:blk.h,
                        background:`${prog.color}18`,
                        border:`2px solid ${prog.color}`,
                        boxShadow:`0 0 12px ${prog.glow}, inset 0 0 12px ${prog.color}10`,
                        color: prog.color,
                      }}
                      initial={{ scale:0, opacity:0 }}
                      animate={{ scale:1, opacity:1 }}
                      exit={{ scale:0, opacity:0 }}
                      transition={{ delay:i*0.06, type:'spring', stiffness:300 }}>
                      {(blk.w * blk.h / 600).toFixed(0)} MB
                    </motion.div>
                  )
                })}
              </AnimatePresence>
              {activeHeap.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-cyan-400/15 text-xs font-mono">
                  Heap empty — open apps to allocate memory
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-52 flex flex-col gap-4 flex-shrink-0">
          {/* RAM stick visual */}
          <div className="rounded-2xl overflow-hidden"
            style={{ border:'1px solid rgba(139,92,246,0.35)', background:'rgba(8,4,22,0.9)' }}>
            <div className="px-3 py-2 text-purple-300/60 text-[9px] font-mono tracking-wider border-b border-purple-900/40">
              DDR5 DIMM — 8 GB
            </div>
            {/* Gold contacts */}
            <div className="flex gap-0.5 px-2 py-1" style={{ background:'linear-gradient(90deg,#92400e,#b45309,#92400e)' }}>
              {Array.from({length:20}).map((_,i) => <div key={i} className="flex-1 h-4 bg-yellow-300/70 rounded-sm"/>)}
            </div>
            {/* Chips */}
            <div className="p-3 space-y-1.5">
              {['K4ZAF325BM-GJNE','MT40A512M16LY','HMAA4GR7CJR8N'].map((chip,i) => (
                <div key={i} className="h-7 rounded flex items-center justify-center"
                  style={{ background:'rgba(139,92,246,0.1)', border:'1px solid rgba(139,92,246,0.2)' }}>
                  <span className="text-purple-300/40 text-[8px] font-mono">{chip.slice(0,14)}</span>
                </div>
              ))}
            </div>
            <div className="px-3 pb-2 text-center">
              <span className="text-purple-400/30 text-[8px] font-mono">4800 MHz · CL40 · Dual Channel</span>
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-xl p-3 space-y-2" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
            {[['Total','8192 MB'],['Used',`${usedMB} MB`],['Free',`${freeMB} MB`],['Kernel','256 MB'],['Stack','512 MB']].map(([l,v]) => (
              <div key={l} className="flex justify-between text-xs">
                <span className="text-white/30">{l}</span>
                <span className="text-white/60 font-mono">{v}</span>
              </div>
            ))}
          </div>

          {/* Color legend */}
          <div className="rounded-xl p-3" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="text-white/30 text-[9px] font-mono tracking-wider mb-2">PROGRAM COLOR LEGEND</div>
            <div className="space-y-1.5">
              {PROG_COLORS.map((p,i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background:p.color, boxShadow:`0 0 6px ${p.glow}` }}/>
                  <span className="text-white/40 text-[10px] font-mono">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
