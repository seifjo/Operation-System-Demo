import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Minus, Square } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'

export default function Terminal() {
  const {
    terminalOpen, setTerminalOpen, terminalPos, setTerminalPos,
    terminalHistory, addTerminalLine, clearTerminal,
    fileSystem, currentPath, setCurrentPath,
    addFile, addDir, removeNode, updateFileContent,
    setModule,
  } = useOSStore()

  const [input, setInput] = useState('')
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [cmdHistory, setCmdHistory] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [size] = useState({ w: 680, h: 420 })
  const [minimized, setMinimized] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [terminalHistory])

  useEffect(() => {
    if (terminalOpen && !minimized) inputRef.current?.focus()
  }, [terminalOpen, minimized])

  // Drag handling
  const startDrag = (e: React.MouseEvent) => {
    setDragging(true)
    setDragOffset({ x: e.clientX - terminalPos.x, y: e.clientY - terminalPos.y })
  }
  useEffect(() => {
    if (!dragging) return
    const move = (e: MouseEvent) => setTerminalPos({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y })
    const up = () => setDragging(false)
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
  }, [dragging, dragOffset, setTerminalPos])

  const prompt = () => {
    const parts = currentPath.replace(/^\//, '').split('/')
    const shortPath = parts.length > 2 ? `~/${parts.slice(-1)[0]}` : currentPath
    return `student@eduos:${shortPath}$`
  }

  // Helper: get node at path
  const getNodeAtPath = (path: string) => {
    const parts = path.replace(/^\//, '').split('/').filter(Boolean)
    let cur: Record<string, any> = fileSystem
    for (const p of parts) {
      if (cur[p]?.children) cur = cur[p].children
      else if (cur[p]) return cur[p]
      else return null
    }
    return cur
  }

  const getCurrentChildren = (): Record<string, any> => {
    const parts = currentPath.replace(/^\//, '').split('/').filter(Boolean)
    let cur: Record<string, any> = fileSystem
    for (const p of parts) {
      if (cur[p]?.children) cur = cur[p].children
      else return {}
    }
    return cur
  }

  const resolvePath = (target: string): string => {
    if (target.startsWith('/')) return target
    if (target === '..') {
      const parts = currentPath.replace(/^\//, '').split('/').filter(Boolean)
      parts.pop()
      return '/' + parts.join('/')
    }
    if (target === '.') return currentPath
    // handle multiple ..
    const parts = currentPath.replace(/^\//, '').split('/').filter(Boolean)
    for (const seg of target.split('/')) {
      if (seg === '..') parts.pop()
      else if (seg !== '.') parts.push(seg)
    }
    return '/' + parts.join('/')
  }

  const runCommand = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) { addTerminalLine(`${prompt()} `); return }

    setCmdHistory(h => [trimmed, ...h])
    setHistoryIdx(-1)
    addTerminalLine(`${prompt()} ${trimmed}`)

    const [cmd, ...args] = trimmed.split(/\s+/)
    const arg1 = args[0] || ''
    const arg2 = args[1] || ''

    switch (cmd) {
      case 'clear': clearTerminal(); break

      case 'help':
        addTerminalLine('EduOS Terminal - Available Commands')
        addTerminalLine('=====================================')
        addTerminalLine('FILE SYSTEM:')
        addTerminalLine('  ls [-l|-a|-la]  List directory contents (-l: long, -a: all)')
        addTerminalLine('  pwd             Print working directory')
        addTerminalLine('  cd <dir>        Change directory')
        addTerminalLine('  mkdir <dir>     Create a directory')
        addTerminalLine('  rmdir <dir>     Remove an empty directory')
        addTerminalLine('  touch <file>    Create an empty file')
        addTerminalLine('  rm <file>       Remove a file')
        addTerminalLine('  cp <src> <dst>  Copy a file')
        addTerminalLine('  mv <src> <dst>  Move/rename a file')
        addTerminalLine('  chmod <p> <f>   Change file permissions')
        addTerminalLine('  find <name>     Find a file by name')
        addTerminalLine('')
        addTerminalLine('TEXT PROCESSING:')
        addTerminalLine('  cat <file>      Concatenate and print files')
        addTerminalLine('  head <file>     Output the first part of files')
        addTerminalLine('  tail <file>     Output the last part of files')
        addTerminalLine('  grep <p> <f>    Print lines matching a pattern')
        addTerminalLine('  wc <file>       Print newline, word, and byte counts')
        addTerminalLine('  echo <text>     Display a line of text')
        addTerminalLine('  nano <file>     Terminal text editor')
        addTerminalLine('')
        addTerminalLine('SYSTEM & PROCESSES:')
        addTerminalLine('  ps              Report a snapshot of current processes')
        addTerminalLine('  top             Display Linux tasks')
        addTerminalLine('  free            Display amount of free and used memory')
        addTerminalLine('  df              Report file system disk space usage')
        addTerminalLine('  uptime          Tell how long the system has been running')
        addTerminalLine('  who / whoami    Show who is logged on')
        addTerminalLine('  uname           Print system information')
        addTerminalLine('  neofetch        CLI system information tool')
        addTerminalLine('  date / cal      Display date and calendar')
        addTerminalLine('')
        addTerminalLine('NETWORK:')
        addTerminalLine('  ping <host>     Send ICMP ECHO_REQUEST to network hosts')
        addTerminalLine('  ifconfig / ip   Configure/show network interface')
        addTerminalLine('  hostname        Show or set the system host name')
        addTerminalLine('')
        addTerminalLine('UTILITIES:')
        addTerminalLine('  history         Command History')
        addTerminalLine('  clear           Clear the terminal screen')
        addTerminalLine('  man <cmd>       Format and display the on-line manual pages')
        addTerminalLine('  sudo <cmd>      Execute a command as superuser')
        addTerminalLine('  exit            Exit the terminal')
        addTerminalLine('')
        break

      case 'pwd':
        addTerminalLine(currentPath)
        break

      case 'ls': {
        const showHidden = arg1 === '-la' || arg1 === '-al' || arg1 === '-a'
        const showLong = arg1 === '-la' || arg1 === '-al' || arg1 === '-l'
        const children = getCurrentChildren()
        const entries = Object.entries(children)
        if (entries.length === 0 && !showHidden) { addTerminalLine('(empty)'); break }
        
        let toShow = entries
        if (!showHidden) {
          toShow = entries.filter(([n]) => !n.startsWith('.'))
        }

        if (showLong) {
          addTerminalLine('total ' + toShow.length)
          if (showHidden) {
            addTerminalLine(`drwxr-xr-x  2 student student    0 ${fmtDate()} .`)
            addTerminalLine(`drwxr-xr-x  2 student student    0 ${fmtDate()} ..`)
          }
          toShow.forEach(([name, node]) => {
            const perm = node.type === 'dir' ? 'drwxr-xr-x' : (node.permissions || '-rw-r--r--')
            const size = node.content?.length || 0
            addTerminalLine(`${perm}  1 student student ${String(size).padStart(4)} ${fmtDate()} ${node.type === 'dir' ? '\x1b[34m' : ''}${name}`)
          })
        } else {
          let output = []
          if (showHidden) output.push('.', '..')
          output.push(...toShow.map(([n, nd]) => nd.type === 'dir' ? n + '/' : n))
          addTerminalLine(output.join('  '))
        }
        break
      }

      case 'cd': {
        if (!arg1 || arg1 === '~') { setCurrentPath('/home/student'); break }
        const target = resolvePath(arg1)
        const node = getNodeAtPath(target)
        if (node && typeof node === 'object' && !('content' in node)) {
          setCurrentPath(target)
        } else {
          addTerminalLine(`cd: ${arg1}: No such file or directory`)
        }
        break
      }

      case 'touch': {
        if (!arg1) { addTerminalLine('touch: missing file operand'); break }
        addFile(currentPath, arg1, '')
        break
      }

      case 'mkdir': {
        if (!arg1) { addTerminalLine('mkdir: missing operand'); break }
        addDir(currentPath, arg1)
        break
      }

      case 'rm': {
        if (!arg1) { addTerminalLine('rm: missing operand'); break }
        const children = getCurrentChildren()
        if (!children[arg1]) { addTerminalLine(`rm: cannot remove '${arg1}': No such file or directory`); break }
        if (children[arg1].type === 'dir') { addTerminalLine(`rm: cannot remove '${arg1}': Is a directory. Use rmdir.`); break }
        removeNode(currentPath, arg1)
        break
      }

      case 'rmdir': {
        if (!arg1) { addTerminalLine('rmdir: missing operand'); break }
        const children = getCurrentChildren()
        if (!children[arg1]) { addTerminalLine(`rmdir: failed to remove '${arg1}': No such file or directory`); break }
        if (children[arg1].type !== 'dir') { addTerminalLine(`rmdir: failed to remove '${arg1}': Not a directory`); break }
        const subKids = Object.keys(children[arg1].children || {})
        if (subKids.length > 0) { addTerminalLine(`rmdir: failed to remove '${arg1}': Directory not empty`); break }
        removeNode(currentPath, arg1)
        break
      }

      case 'echo':
        addTerminalLine(args.join(' ').replace(/^["']|["']$/g, ''))
        break

      case 'cat': {
        if (!arg1) { addTerminalLine('cat: missing file operand'); break }
        const children = getCurrentChildren()
        const f = children[arg1]
        if (!f) { addTerminalLine(`cat: ${arg1}: No such file or directory`); break }
        if (f.type === 'dir') { addTerminalLine(`cat: ${arg1}: Is a directory`); break }
        const lines = (f.content || '').split('\n')
        lines.forEach((l: string) => addTerminalLine(l))
        break
      }

      case 'cp': {
        if (!arg1 || !arg2) { addTerminalLine('cp: missing file operand'); break }
        const children = getCurrentChildren()
        if (!children[arg1]) { addTerminalLine(`cp: cannot stat '${arg1}': No such file or directory`); break }
        if (children[arg1].type === 'dir') { addTerminalLine(`cp: -r not specified; omitting directory '${arg1}'`); break }
        addFile(currentPath, arg2, children[arg1].content || '')
        break
      }

      case 'mv': {
        if (!arg1 || !arg2) { addTerminalLine('mv: missing file operand'); break }
        const children = getCurrentChildren()
        if (!children[arg1]) { addTerminalLine(`mv: cannot stat '${arg1}': No such file or directory`); break }
        if (children[arg1].type === 'dir') {
            addDir(currentPath, arg2)
        } else {
            addFile(currentPath, arg2, children[arg1].content || '')
        }
        removeNode(currentPath, arg1)
        break
      }

      case 'head': {
        if (!arg1) { addTerminalLine('head: missing file operand'); break }
        const children = getCurrentChildren()
        const f = children[arg1]
        if (!f || f.type === 'dir') { addTerminalLine(`head: ${arg1}: No such file`); break }
        const lines = (f.content || '').split('\n').slice(0, 10)
        lines.forEach((l: string) => addTerminalLine(l))
        break
      }

      case 'tail': {
        if (!arg1) { addTerminalLine('tail: missing file operand'); break }
        const children = getCurrentChildren()
        const f = children[arg1]
        if (!f || f.type === 'dir') { addTerminalLine(`tail: ${arg1}: No such file`); break }
        const allLines = (f.content || '').split('\n')
        const lines = allLines.slice(Math.max(allLines.length - 10, 0))
        lines.forEach((l: string) => addTerminalLine(l))
        break
      }

      case 'wc': {
        if (!arg1) { addTerminalLine('wc: missing file operand'); break }
        const children = getCurrentChildren()
        const f = children[arg1]
        if (!f || f.type === 'dir') { addTerminalLine(`wc: ${arg1}: No such file`); break }
        const text = f.content || ''
        const lines = text.split('\n').length
        const words = text.split(/\s+/).filter(Boolean).length
        const chars = text.length
        addTerminalLine(`  ${lines}  ${words} ${chars} ${arg1}`)
        break
      }

      case 'grep': {
        if (!arg1 || !arg2) { addTerminalLine('Usage: grep <pattern> <file>'); break }
        const children = getCurrentChildren()
        const f = children[arg2]
        if (!f || f.type === 'dir') { addTerminalLine(`grep: ${arg2}: No such file`); break }
        const lines = (f.content || '').split('\n')
        const matches = lines.filter((l: string) => l.includes(arg1))
        matches.forEach((l: string) => addTerminalLine(l))
        break
      }

      case 'nano': {
        if (!arg1) { addTerminalLine('nano: missing file operand'); break }
        const children2 = getCurrentChildren()
        if (!children2[arg1]) addFile(currentPath, arg1, '')
        addTerminalLine(`  nano: "${arg1}" — use the File Manager to edit file contents.`)
        addTerminalLine(`  (In-terminal editing not supported in EduOS GUI mode.)`)
        break
      }

      case 'chmod': {
        if (!arg1 || !arg2) { addTerminalLine('Usage: chmod <permissions> <file>'); break }
        const children = getCurrentChildren()
        if (!children[arg2]) { addTerminalLine(`chmod: cannot access '${arg2}': No such file or directory`); break }
        updateFileContent(currentPath, arg2, children[arg2].content || '')
        addTerminalLine(`chmod: mode of '${arg2}' changed to ${arg1}`)
        break
      }

      case 'ps': {
        const procs = useOSStore.getState().processes
        addTerminalLine('  PID  NAME             CPU%   MEM')
        procs.forEach(p => {
          addTerminalLine(`  ${p.id.slice(-4)}  ${p.name.padEnd(16)} ${String(p.cpuUsage).padStart(3)}%   ${p.memoryMB}MB`)
        })
        if (procs.length === 0) addTerminalLine('  (no processes)')
        break
      }

      case 'top': {
        const procs = useOSStore.getState().processes
        addTerminalLine('top - 10:00:00 up 1 day,  1 user,  load average: 0.00, 0.01, 0.05')
        addTerminalLine('Tasks: 120 total,   1 running, 119 sleeping,   0 stopped,   0 zombie')
        addTerminalLine('%Cpu(s):  1.0 us,  0.5 sy,  0.0 ni, 98.0 id,  0.0 wa,  0.0 hi,  0.5 si,  0.0 st')
        addTerminalLine('MiB Mem :   8192.0 total,   6000.0 free,   1200.0 used,    992.0 buff/cache')
        addTerminalLine('')
        addTerminalLine('  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND')
        procs.forEach(p => {
            addTerminalLine(` ${p.id.slice(-4).padStart(4)} student   20   0  200000  ${String(p.memoryMB*1000).padStart(5)}   4000 S   ${p.cpuUsage.toFixed(1)}   ${((p.memoryMB/8192)*100).toFixed(1)}   0:00.00 ${p.name.substring(0,10)}`)
        })
        break
      }

      case 'uptime':
        addTerminalLine(' 10:00:00 up 1 day,  2:30,  1 user,  load average: 0.00, 0.01, 0.05')
        break

      case 'free': {
        const total = useOSStore.getState().memoryTotal
        const used = useOSStore.getState().processes.reduce((acc, p) => acc + p.memoryMB, 0) + 1200
        const free = total - used
        addTerminalLine('               total        used        free      shared  buff/cache   available')
        addTerminalLine(`Mem:           ${total}        ${used}        ${free}           0         400        ${free}`)
        addTerminalLine(`Swap:          2048           0        2048`)
        break
      }

      case 'df':
        addTerminalLine('Filesystem     1K-blocks    Used Available Use% Mounted on')
        addTerminalLine('/dev/nvme0n1p1 511995904 2304000 509691904   1% /')
        addTerminalLine('tmpfs            4096000      12   4095988   1% /dev/shm')
        break

      case 'ping':
        if (!arg1) { addTerminalLine('ping: usage error: Destination address required'); break }
        addTerminalLine(`PING ${arg1} (8.8.8.8) 56(84) bytes of data.`)
        addTerminalLine(`64 bytes from 8.8.8.8: icmp_seq=1 ttl=118 time=14.2 ms`)
        addTerminalLine(`64 bytes from 8.8.8.8: icmp_seq=2 ttl=118 time=15.1 ms`)
        addTerminalLine(`64 bytes from 8.8.8.8: icmp_seq=3 ttl=118 time=14.8 ms`)
        break

      case 'cal':
        addTerminalLine('      May 2026')
        addTerminalLine('Su Mo Tu We Th Fr Sa')
        addTerminalLine('                1  2')
        addTerminalLine(' 3  4  5  6  7  8  9')
        addTerminalLine('10 11 12 13 14 15 16')
        addTerminalLine('17 18 19 20 21 22 23')
        addTerminalLine('24 25 26 27 28 29 30')
        addTerminalLine('31')
        break

      case 'who':
        addTerminalLine('student  tty1         2026-05-01 10:00')
        break

      case 'sudo':
        addTerminalLine(`[sudo] password for student:`)
        addTerminalLine(`student is not in the sudoers file.  This incident will be reported.`)
        break

      case 'man':
        if (!arg1) { addTerminalLine('What manual page do you want?'); break }
        addTerminalLine(`man: Manual page for ${arg1}`)
        addTerminalLine(`NAME: ${arg1} - simulated command in EduOS`)
        addTerminalLine(`DESCRIPTION: This is a lightweight educational simulation. Advanced flags are not supported.`)
        break

      case 'ifconfig':
      case 'ip':
        addTerminalLine('eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500')
        addTerminalLine('        inet 192.168.1.100  netmask 255.255.255.0  broadcast 192.168.1.255')
        addTerminalLine('        inet6 fe80::a00:27ff:fe4e:66a1  prefixlen 64  scopeid 0x20<link>')
        addTerminalLine('        ether 08:00:27:4e:66:a1  txqueuelen 1000  (Ethernet)')
        addTerminalLine('')
        addTerminalLine('lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536')
        addTerminalLine('        inet 127.0.0.1  netmask 255.0.0.0')
        addTerminalLine('        inet6 ::1  prefixlen 128  scopeid 0x10<host>')
        addTerminalLine('        loop  txqueuelen 1000  (Local Loopback)')
        break

      case 'find': {
        if (!arg1) { addTerminalLine('find: missing operand'); break }
        // Simple mock search in current directory only
        const children = getCurrentChildren()
        const found = Object.keys(children).filter(k => k.includes(arg1))
        if (found.length === 0) {
           addTerminalLine(`find: '${arg1}': No such file or directory`)
        } else {
           found.forEach(f => addTerminalLine(`./${f}`))
        }
        break
      }

      case 'exit':
        setTerminalOpen(false)
        break

      case 'neofetch': {
        addTerminalLine('        ███████╗██████╗ ██╗   ██╗ ██████╗ ███████╗')
        addTerminalLine('        ██╔════╝██╔══██╗██║   ██║██╔═══██╗██╔════╝')
        addTerminalLine('        █████╗  ██║  ██║██║   ██║██║   ██║███████╗')
        addTerminalLine('        ██╔══╝  ██║  ██║██║   ██║██║   ██║╚════██║')
        addTerminalLine('        ███████╗██████╔╝╚██████╔╝╚██████╔╝███████║')
        addTerminalLine('        ╚══════╝╚═════╝  ╚═════╝  ╚═════╝ ╚══════╝')
        addTerminalLine('')
        addTerminalLine('  OS: EduOS 1.0.0 LTS (Educational)')
        addTerminalLine('  Kernel: 6.1.0-eduos')
        addTerminalLine('  Shell: edush 3.2.1')
        addTerminalLine('  CPU: Intel Core i7-13700K (16) @ 5.4GHz')
        addTerminalLine('  GPU: NVIDIA RTX 4080')
        addTerminalLine('  Memory: 8192 MB DDR5-4800')
        addTerminalLine('  Uptime: Just booted')
        addTerminalLine('')
        break
      }

      case 'whoami':
        addTerminalLine('student')
        break

      case 'uname':
        addTerminalLine('EduOS 6.1.0-eduos #1 SMP x86_64 GNU/Linux')
        break

      case 'date':
        addTerminalLine(new Date().toString())
        break

      case 'history':
        cmdHistory.forEach((c, i) => addTerminalLine(`  ${i + 1}  ${c}`))
        break

      default:
        addTerminalLine(`${cmd}: command not found. Type 'help' for available commands.`)
    }
    addTerminalLine('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runCommand(input)
      setInput('')
    } else if (e.key === 'ArrowUp') {
      const idx = Math.min(historyIdx + 1, cmdHistory.length - 1)
      setHistoryIdx(idx)
      setInput(cmdHistory[idx] || '')
      e.preventDefault()
    } else if (e.key === 'ArrowDown') {
      const idx = Math.max(historyIdx - 1, -1)
      setHistoryIdx(idx)
      setInput(idx === -1 ? '' : cmdHistory[idx] || '')
      e.preventDefault()
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      clearTerminal()
    }
  }

  if (!terminalOpen) return null

  return (
    <motion.div
      className="absolute z-50 flex flex-col rounded-xl overflow-hidden"
      style={{
        left: terminalPos.x,
        top: terminalPos.y,
        width: size.w,
        height: minimized ? 36 : size.h,
        background: 'rgba(8,12,28,0.96)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 25px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)',
      }}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{ duration: 0.25, type: 'spring', stiffness: 300 }}
    >
      {/* Title bar */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 cursor-move select-none flex-shrink-0"
        style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        onMouseDown={startDrag}
      >
        {/* Traffic lights */}
        <motion.button onClick={() => setTerminalOpen(false)} className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center group" whileHover={{ scale: 1.2 }}>
          <X size={7} className="opacity-0 group-hover:opacity-100 text-red-900" />
        </motion.button>
        <motion.button onClick={() => setMinimized(m => !m)} className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 flex items-center justify-center group" whileHover={{ scale: 1.2 }}>
          <Minus size={7} className="opacity-0 group-hover:opacity-100 text-yellow-900" />
        </motion.button>
        <motion.button className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400" whileHover={{ scale: 1.2 }} />

        <div className="flex-1 text-center">
          <span className="text-white/40 text-xs font-mono">Terminal — student@eduos:{currentPath}</span>
        </div>
      </div>

      {/* Terminal body */}
      {!minimized && (
        <div
          className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-5 cursor-text"
          onClick={() => inputRef.current?.focus()}
          style={{ background: 'rgba(5,8,18,0.98)' }}
        >
          {terminalHistory.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap break-all">
              <TerminalLine line={line} />
            </div>
          ))}

          {/* Input line */}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-green-400 select-none flex-shrink-0">{prompt()}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent outline-none text-white/90 caret-green-400"
              spellCheck={false}
              autoComplete="off"
            />
            <span className="text-green-400 animate-blink">█</span>
          </div>
          <div ref={endRef} />
        </div>
      )}
    </motion.div>
  )
}

function TerminalLine({ line }: { line: string }) {
  // Color coding
  if (line.includes('$')) {
    const [prmpt, ...rest] = line.split('$')
    return (
      <span>
        <span className="text-green-400">{prmpt}$</span>
        <span className="text-white/80"> {rest.join('$')}</span>
      </span>
    )
  }
  if (line.startsWith('[') && line.includes(']')) return <span className="text-yellow-400/80">{line}</span>
  if (line.startsWith('  ') && line.includes('%')) return <span className="text-white/70">{line}</span>
  if (line.startsWith('        ')) return <span className="text-cyan-400/80">{line}</span>
  if (line.startsWith('  ')) return <span className="text-white/60">{line}</span>
  if (line.toLowerCase().includes('error') || line.toLowerCase().includes('not found') || line.toLowerCase().includes('cannot')) {
    return <span className="text-red-400">{line}</span>
  }
  if (line.toLowerCase().includes('available commands') || line.toLowerCase().includes('saved')) {
    return <span className="text-green-300/80">{line}</span>
  }
  return <span className="text-white/70">{line}</span>
}

function fmtDate() {
  return new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
