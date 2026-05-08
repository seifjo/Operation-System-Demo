// ============================================================
//  ProcessManager.tsx  —  CPU SCHEDULING VISUALIZER MODULE
//  This is a great example of a complete module in EduOS.
//
//  What it teaches:
//  - How CPU scheduling algorithms work (FCFS, Round Robin, SJF, Priority)
//  - How processes are assigned to CPU cores and threads
//  - How a Gantt chart represents process execution over time
//
//  How it works in code:
//  - Reads processes from the Zustand store
//  - Sorts them based on the selected algorithm
//  - Distributes them across 4 CPU "slots" (Core 0/1, Thread 0/1)
//  - Animates a Gantt chart at the bottom
// ============================================================

// useState = store local (this component only) data
// useEffect = run code when data changes
import { useState, useEffect } from 'react'

// motion = animated HTML elements, AnimatePresence = animate removals
import { motion, AnimatePresence } from 'framer-motion'

// X = close icon from Lucide icon library
import { X } from 'lucide-react'

// Import store types and the store hook
import { useOSStore, type SchedulerAlgo, type OSProcess } from '../../store/useOSStore'

// ── CONSTANTS ─────────────────────────────────────────────────

// All available scheduling algorithm IDs
const ALGOS: SchedulerAlgo[] = ['FCFS', 'RoundRobin', 'SJF', 'Priority']

// Human-readable labels for each algorithm ID
const ALGO_LABELS: Record<SchedulerAlgo, string> = {
  FCFS:       'First-Come, First Served', // Simplest: whoever arrived first runs first
  RoundRobin: 'Round Robin',              // Each process gets a fixed time slice
  SJF:        'Shortest Job First',       // Shortest burst time runs first
  Priority:   'Priority Scheduling',     // Lowest priority number runs first
}

// Color definitions for the process "tokens" (the colored squares)
// Each color has a background, a glow color, and text color
const TOKEN_COLORS = {
  red:    { bg: '#ef4444', glow: 'rgba(239,68,68,0.7)',   text: '#fff' },
  yellow: { bg: '#f59e0b', glow: 'rgba(245,158,11,0.7)',  text: '#000' },
  green:  { bg: '#22c55e', glow: 'rgba(34,197,94,0.7)',   text: '#000' },
}

// Colors for the Gantt chart bars (cycles through these)
const GANTT_COLORS = ['#ef4444','#22c55e','#f59e0b','#3b82f6','#8b5cf6','#06b6d4']

// ── MAIN COMPONENT ────────────────────────────────────────────
export default function ProcessManager() {
  // Get the `setModule` action — calling setModule(null) closes this panel
  const setModule   = useOSStore(s => s.setModule)

  // Get the live list of all running processes from the store
  const processes   = useOSStore(s => s.processes)

  // Get the currently selected scheduling algorithm
  const algo        = useOSStore(s => s.schedulerAlgo)

  // Get the action to change the scheduling algorithm
  const setAlgo     = useOSStore(s => s.setSchedulerAlgo)

  // Get the action to kill (remove) a process
  const removeProc  = useOSStore(s => s.removeProcess)

  // `tick` is a counter that increments every second.
  // We use it to simulate which process is "currently running" (active).
  const [tick, setTick] = useState(0)

  // `sorted` is the processes list re-ordered by the current algorithm.
  // We store it separately so we can re-sort when algo or processes change.
  const [sorted, setSorted] = useState<OSProcess[]>([])

  // Start a 1-second timer when the component mounts.
  // Every second, increment `tick` by 1.
  // The cleanup function stops the timer when this component unmounts.
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 1000)
    return () => clearInterval(t)
  }, [])

  // Re-sort processes whenever the algorithm or process list changes.
  // Each algorithm sorts differently:
  useEffect(() => {
    const p = [...processes] // Copy the array (don't mutate the original)
    if (algo === 'FCFS')     p.sort((a,b) => a.arrivalTime - b.arrivalTime) // Earliest first
    if (algo === 'SJF')      p.sort((a,b) => a.burstTime   - b.burstTime)   // Shortest burst first
    if (algo === 'Priority') p.sort((a,b) => a.priority    - b.priority)    // Lowest number = highest priority
    // RoundRobin keeps original arrival order (no sort needed)
    setSorted(p)
  }, [processes, algo])

  // Distribute sorted processes across 4 CPU slots (Core 0/1 × Thread 0/1).
  // Slot 0 = Core 0 Thread 0 → gets processes at index 0, 4, 8 ...
  // Slot 1 = Core 0 Thread 1 → gets processes at index 1, 5, 9 ...
  // etc.
  // This simulates how a real multi-core CPU assigns work.
  const slots = [0,1,2,3].map(i => sorted.filter((_,j) => j % 4 === i))

  // ── RENDER ──────────────────────────────────────────────────
  return (
    // Root container: takes up all space below the taskbar (top: 36px)
    // The dark green gradient background gives a "circuit board" feel
    <motion.div className="absolute left-0 right-0 bottom-0 z-40 flex flex-col overflow-hidden"
      style={{ top: 36, background: 'radial-gradient(ellipse at 50% 30%, #071a0f 0%, #020d04 100%)' }}
      // Fade in when mounted, fade out when unmounted (AnimatePresence handles this)
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:0.3 }}>

      {/* ── Circuit-board background pattern ── */}
      {/* This SVG draws a repeating grid of lines and dots to look like a PCB */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-10" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* Define a repeating 80×80 pattern tile */}
          <pattern id="ckt" width="80" height="80" patternUnits="userSpaceOnUse">
            <line x1="0" y1="40" x2="80" y2="40" stroke="#22c55e" strokeWidth="0.5"/> {/* Horizontal line */}
            <line x1="40" y1="0" x2="40" y2="80" stroke="#22c55e" strokeWidth="0.5"/> {/* Vertical line */}
            <circle cx="40" cy="40" r="3" fill="none" stroke="#22c55e" strokeWidth="0.5"/> {/* Center circle */}
            <circle cx="0"  cy="40" r="1.5" fill="#22c55e"/> {/* Left dot */}
            <circle cx="80" cy="40" r="1.5" fill="#22c55e"/> {/* Right dot */}
            <circle cx="40" cy="0"  r="1.5" fill="#22c55e"/> {/* Top dot */}
            <circle cx="40" cy="80" r="1.5" fill="#22c55e"/> {/* Bottom dot */}
          </pattern>
        </defs>
        {/* Apply the pattern across the entire area */}
        <rect width="100%" height="100%" fill="url(#ckt)"/>
      </svg>

      {/* Scanlines overlay: subtle horizontal lines for CRT/retro feel */}
      <div className="absolute inset-0 pointer-events-none opacity-20 scanline z-0"/>

      {/* ── Algorithm selection tab bar ── */}
      {/* This is the top bar where user picks FCFS / Round Robin / SJF / Priority */}
      <div className="relative z-10 flex items-center border-b border-green-900/60 px-4"
        style={{ background:'rgba(0,18,8,0.92)', backdropFilter:'blur(10px)' }}>

        {/* Render one button for each algorithm */}
        <div className="flex gap-1 py-3">
          {ALGOS.map(a => (
            <motion.button key={a} id={`algo-${a}`} onClick={() => setAlgo(a)}
              className="relative px-5 py-2 rounded-lg text-xs font-bold tracking-wider transition-all"
              style={{
                // Active algorithm gets a bright gradient, inactive gets a faint outline
                background: algo===a ? 'linear-gradient(135deg,#22c55e,#06b6d4)' : 'rgba(34,197,94,0.06)',
                color:      algo===a ? '#000' : 'rgba(74,222,128,0.55)',
                border:     algo===a ? 'none' : '1px solid rgba(34,197,94,0.18)',
                boxShadow:  algo===a ? '0 0 22px rgba(34,197,94,0.55)' : 'none',
              }}
              whileHover={{ scale:1.05 }} whileTap={{ scale:0.96 }}>
              {/* Show "Round Robin" for the RoundRobin key */}
              {a === 'RoundRobin' ? 'Round Robin' : a}
              {/* Small diamond indicator below the active tab */}
              {algo===a && <motion.div layoutId="algoPip"
                className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-green-400"/>}
            </motion.button>
          ))}
        </div>

        {/* Show current algorithm name in full */}
        <div className="ml-6 flex-1">
          <span className="text-green-400/40 text-[10px] font-mono tracking-[0.3em]">
            ALGORITHM: {algo === 'RoundRobin' ? 'ROUND ROBIN' : algo.toUpperCase()}
          </span>
        </div>

        {/* Show the current tick count (seconds since module opened) */}
        <span className="text-green-400/40 text-[10px] font-mono mr-4">TICK: {tick}</span>

        {/* ── CLOSE BUTTON ── */}
        {/* Calls setModule(null) which tells the store "no module is open" */}
        {/* The Desktop will then stop rendering this component */}
        <motion.button
          id="process-manager-close"
          onClick={() => setModule(null)}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold font-mono flex-shrink-0"
          style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.45)', color:'#f87171' }}
          whileHover={{ scale:1.04, background:'rgba(239,68,68,0.28)' }}
          whileTap={{ scale:0.96 }}>
          <X size={13}/> CLOSE
        </motion.button>
      </div>

      {/* ── Main body: Wait Queue + Flow Tracks + CPU Cores ── */}
      <div className="flex-1 flex gap-0 overflow-hidden relative z-10 p-4 gap-4">

        {/* ── WAIT QUEUE panel ── */}
        {/* Shows all processes waiting to be scheduled */}
        <div className="w-44 flex flex-col gap-2 flex-shrink-0">
          <div className="text-green-400/60 text-[10px] font-mono tracking-[0.3em] mb-1">WAIT QUEUE</div>
          <div className="flex-1 rounded-xl p-3 relative overflow-hidden"
            style={{ background:'rgba(0,28,14,0.85)', border:'1px solid rgba(34,197,94,0.25)', boxShadow:'inset 0 0 40px rgba(34,197,94,0.04)' }}>
            {/* Render each process as a colored square token */}
            <div className="flex flex-wrap gap-2">
              <AnimatePresence>
                {sorted.map((proc,i) => {
                  const c = TOKEN_COLORS[proc.color] // Get colors for this process
                  return (
                    // Clicking a token kills that process
                    <motion.div key={proc.id} title={`${proc.name} — click to kill`}
                      onClick={() => removeProc(proc.id)}
                      className="w-8 h-8 rounded-md flex items-center justify-center text-[9px] font-bold font-mono cursor-pointer select-none"
                      style={{ background:c.bg, boxShadow:`0 0 10px ${c.glow}`, color:c.text, border:`1px solid ${c.bg}` }}
                      // Animate in when added, animate out when removed
                      initial={{ scale:0, opacity:0 }} animate={{ scale:1, opacity:1 }}
                      exit={{ scale:0, opacity:0 }} transition={{ delay: i*0.04 }}>
                      {/* Show first 2 letters of process name */}
                      {proc.name.slice(0,2).toUpperCase()}
                    </motion.div>
                  )
                })}
              </AnimatePresence>
              {/* Show "idle" when no processes are waiting */}
              {sorted.length===0 && <span className="text-green-400/15 text-[9px] font-mono w-full text-center mt-4">idle</span>}
            </div>
            {/* Process count at bottom of wait queue box */}
            <div className="absolute bottom-2 left-3 text-green-400/25 text-[9px] font-mono">{sorted.length} in queue</div>
          </div>
        </div>

        {/* ── Animated flow tracks (arrows from queue → CPU cores) ── */}
        {/* These are SVG animated dashed lines showing data flowing */}
        <div className="w-20 flex-shrink-0 flex items-center justify-center relative">
          <svg width="80" height="100%" viewBox="0 0 80 300" preserveAspectRatio="none" className="w-full h-full">
            {/* Draw 4 curved paths — one for each CPU slot */}
            {[60,110,180,230].map((y,i) => (
              <g key={i}>
                {/* Static faint grey path */}
                <path d={`M0,150 C40,150 40,${y} 80,${y}`} fill="none" stroke={`rgba(34,197,94,0.2)`} strokeWidth="1.5"/>
                {/* Animated colored dashes moving along the path */}
                <motion.path d={`M0,150 C40,150 40,${y} 80,${y}`} fill="none"
                  stroke={['#ef4444','#22c55e','#f59e0b','#3b82f6'][i]}
                  strokeWidth="2" strokeDasharray="6 10"
                  // Animate the dash offset to make it look like data is flowing
                  animate={{ strokeDashoffset:[0,-32] }}
                  transition={{ duration:0.9, repeat:Infinity, ease:'linear', delay:i*0.22 }}/>
              </g>
            ))}
          </svg>
        </div>

        {/* ── Neural Core CPU visualization ── */}
        {/* Shows 4 CPU slots (Core 0/1 × Thread 0/1) with active processes */}
        <div className="flex-1 flex flex-col gap-3">
          <div className="text-center text-green-400/50 text-[10px] font-mono tracking-[0.5em]">━ NEURAL-CORE CPU ━</div>

          {/* 2×2 grid of CPU core boxes */}
          <div className="grid grid-cols-2 gap-3 flex-1">
            {[0,1,2,3].map(slot => {
              const cIdx = Math.floor(slot/2)  // Core index: 0 or 1
              const tIdx = slot%2               // Thread index: 0 or 1
              const procs = slots[slot]         // Processes assigned to this slot
              // Which process is "currently running" this tick?
              // We use modulo to cycle through the slot's processes over time
              const activeIdx = tick % Math.max(1, procs.length)
              const active = procs[activeIdx]   // The currently executing process

              return (
                <div key={slot} className="rounded-xl p-3 flex flex-col gap-2 relative overflow-hidden"
                  style={{ background:'rgba(0,22,11,0.9)',
                    // Border glows brighter when a process is active
                    border:`1px solid ${active ? 'rgba(34,197,94,0.35)' : 'rgba(34,197,94,0.12)'}`,
                    boxShadow: active ? '0 0 30px rgba(34,197,94,0.08)' : 'none' }}>

                  {/* Corner circuit dots — decorative, looks like PCB solder points */}
                  {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([dx,dy],k) => (
                    <div key={k} className="absolute w-1.5 h-1.5 rounded-full"
                      style={{ background:'rgba(34,197,94,0.4)',
                        top: dy<0?6:'auto', bottom: dy>0?6:'auto',
                        left: dx<0?6:'auto', right: dx>0?6:'auto' }}/>
                  ))}

                  {/* Core / Thread label + active indicator dot */}
                  <div className="flex items-center justify-between">
                    <span className="text-green-400/70 text-[9px] font-mono font-bold">Core {cIdx} / Thread {tIdx}</span>
                    {/* Pulsing dot shows this slot is executing something */}
                    {active && <motion.div className="w-2 h-2 rounded-full bg-green-400"
                      animate={{ opacity:[1,0.2,1] }} transition={{ duration:0.7, repeat:Infinity }}/>}
                  </div>

                  {/* Process tokens inside this CPU slot */}
                  <div className="flex-1 min-h-14 flex flex-wrap gap-1.5 content-start">
                    <AnimatePresence>
                      {procs.map((p, pi) => {
                        const c = TOKEN_COLORS[p.color]
                        const isActive = p.id === active?.id // Is this the running process?
                        return (
                          <motion.div key={p.id}
                            className="w-7 h-7 rounded-md flex items-center justify-center text-[8px] font-bold font-mono"
                            style={{ background:c.bg, color:c.text,
                              // Active process glows more brightly
                              boxShadow: isActive ? `0 0 14px ${c.glow}, 0 0 28px ${c.glow}` : `0 0 4px ${c.glow}`,
                              // Inactive processes are dimmed (0.45 opacity)
                              opacity: isActive ? 1 : 0.45 }}
                            // Active process scales up slightly (spring animation)
                            animate={{ scale: isActive ? 1.25 : 1 }}
                            transition={{ type:'spring', stiffness:500 }}>
                            {p.name.slice(0,2).toUpperCase()}
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                    {/* Show IDLE when no processes in this slot */}
                    {procs.length===0 && <span className="text-green-400/15 text-[9px] font-mono m-auto">IDLE</span>}
                  </div>

                  {/* CPU usage bar at the bottom of the core box */}
                  {active && (
                    <div className="h-1 rounded-full overflow-hidden bg-green-900/40">
                      {/* Bar animates back and forth between cpuUsage-4% and cpuUsage% */}
                      <motion.div className="h-full rounded-full" style={{ background: TOKEN_COLORS[active.color].bg }}
                        animate={{ width:[`${active.cpuUsage-4}%`,`${active.cpuUsage}%`] }}
                        transition={{ duration:1, repeat:Infinity, repeatType:'reverse' }}/>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Gantt Chart ── */}
      {/* A Gantt chart shows which process ran on which core over time */}
      {/* Each row = one CPU slot, each cell = one time unit */}
      <div className="relative z-10 flex-shrink-0 border-t border-green-900/50"
        style={{ background:'rgba(0,10,5,0.95)', backdropFilter:'blur(8px)' }}>
        <div className="px-4 py-3">
          <div className="text-green-400/35 text-[9px] font-mono tracking-widest mb-2">GANTT CHART TIMELINE</div>
          <div className="space-y-1.5">
            {/* One row per CPU slot */}
            {['Core 0 T0','Core 0 T1','Core 1 T0','Core 1 T1'].map((label,si) => (
              <div key={label} className="flex items-center gap-3">
                {/* Row label */}
                <span className="text-green-400/40 text-[9px] font-mono w-16 flex-shrink-0">{label}</span>
                {/* 20 time-unit cells */}
                <div className="flex-1 h-5 rounded overflow-hidden flex"
                  style={{ background:'rgba(34,197,94,0.04)', border:'1px solid rgba(34,197,94,0.1)' }}>
                  {Array.from({length:20}).map((_,ti) => {
                    const procs = slots[si]
                    // Which process runs at time unit `ti`? (cycles through)
                    const p = procs[ti % Math.max(1, procs.length)]
                    // Get that process's color from the GANTT_COLORS array
                    const col = p ? GANTT_COLORS[sorted.indexOf(p) % GANTT_COLORS.length] : null
                    return (
                      // Each cell animates in from scale 0 with a small delay
                      <motion.div key={ti} className="flex-1 h-full border-r border-black/20"
                        style={{ background: col ? `${col}CC` : 'transparent' }}
                        initial={{ scaleY:0 }} animate={{ scaleY:1 }}
                        transition={{ delay: ti*0.02, duration:0.3 }}/>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
