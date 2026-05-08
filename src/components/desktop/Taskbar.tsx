import { useOSStore } from '../../store/useOSStore'

export default function Taskbar() {
  const clockTime = useOSStore(s => s.clockTime)
  const openApps = useOSStore(s => s.openApps)
  const d = new Date(clockTime)

  const time = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}:${d.getSeconds().toString().padStart(2,'0')}`
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className="absolute top-0 left-0 right-0 h-9 flex items-center justify-between px-4 z-50"
      style={{
        background: 'rgba(5,8,20,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}>
      {/* Left: OS name */}
      <div className="flex items-center gap-3">
        <span className="text-white font-display font-semibold text-sm tracking-wider" style={{ textShadow: '0 0 12px rgba(59,130,246,0.5)' }}>
          EduOS
        </span>
        <span className="text-white/20 text-xs">|</span>
        <span className="text-white/40 text-xs font-mono">kernel 6.1.0</span>
      </div>

      {/* Center: open apps */}
      <div className="flex items-center gap-2">
        {openApps.map(app => (
          <div key={app} className="flex items-center gap-1.5 px-2 py-0.5 rounded"
            style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span className="text-white/70 text-xs">{app}</span>
          </div>
        ))}
      </div>

      {/* Right: clock */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-glow" />
          <span className="text-white/40 text-xs font-mono">CPU: 12%</span>
        </div>
        <div className="text-right">
          <span className="text-white/80 text-xs font-mono">{time}</span>
          <span className="text-white/30 text-xs ml-2">{date}</span>
        </div>
      </div>
    </div>
  )
}
