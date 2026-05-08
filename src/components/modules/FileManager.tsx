import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, ChevronDown, Search, Settings, Home, FolderOpen, FilePlus, FolderPlus } from 'lucide-react'
import { useOSStore, type FileNode } from '../../store/useOSStore'

const FILE_ICONS: Record<string, { bg: string; color: string; label: string }> = {
  html: { bg:'rgba(239,68,68,0.15)',   color:'#ef4444', label:'</>' },
  css:  { bg:'rgba(6,182,212,0.15)',   color:'#06b6d4', label:'</>' },
  js:   { bg:'rgba(245,158,11,0.15)',  color:'#f59e0b', label:'JS'  },
  ts:   { bg:'rgba(59,130,246,0.15)',  color:'#3b82f6', label:'TS'  },
  json: { bg:'rgba(34,197,94,0.15)',   color:'#22c55e', label:'{}'  },
  md:   { bg:'rgba(148,163,184,0.15)', color:'#94a3b8', label:'MD'  },
  py:   { bg:'rgba(168,85,247,0.15)',  color:'#a855f7', label:'PY'  },
  txt:  { bg:'rgba(255,255,255,0.08)', color:'#94a3b8', label:'TXT' },
  png:  { bg:'rgba(236,72,153,0.15)',  color:'#ec4899', label:'IMG' },
  sh:   { bg:'rgba(34,197,94,0.15)',   color:'#22c55e', label:'SH'  },
}
const FOLDER_COLOR = '#06b6d4'

export default function FileManager() {
  const { setModule, fileSystem, currentPath, setCurrentPath, addFile, addDir, removeNode, updateFileContent } = useOSStore()
  const [selected, setSelected]   = useState<FileNode | null>(null)
  const [expanded, setExpanded]    = useState<Set<string>>(new Set(['/home','/home/student']))
  const [search, setSearch]        = useState('')
  const [termLines, setTermLines]  = useState<string[]>([
    'user@eduos:~$ ls -la',
    'total 6',
    'drwxr-xr-x  6 student staff   192 Jan 18 10:14 .',
    'drwxr-xr-x 28 student staff   896 Jan 18 10:14 ..',
    '-rw-r--r--  1 student staff   256 Jan 18 10:14 readme.txt',
  ])
  const [termInput, setTermInput]  = useState('')
  const [createDialog, setCreateDialog] = useState<'file' | 'dir' | null>(null)
  const [newName, setNewName]      = useState('')
  const dialogInputRef             = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (createDialog && dialogInputRef.current) {
      setTimeout(() => dialogInputRef.current?.focus(), 80)
    }
  }, [createDialog])

  const handleCreate = () => {
    const name = newName.trim()
    if (!name) return
    if (createDialog === 'file') {
      addFile(currentPath, name, '')
      setTermLines(l => [...l, `user@eduos$ touch ${name}`, `created file: ${name}`, ''])
    } else {
      addDir(currentPath, name)
      setTermLines(l => [...l, `user@eduos$ mkdir ${name}`, `created dir:  ${name}`, ''])
    }
    setNewName('')
    setCreateDialog(null)
  }

  const pathParts = currentPath.replace(/^\//, '').split('/').filter(Boolean)

  const getContents = (): Record<string, FileNode> => {
    let cur: Record<string, FileNode> = fileSystem
    for (const p of pathParts) {
      if (cur[p]?.children) cur = cur[p].children!
      else return {}
    }
    return cur
  }

  const contents = getContents()
  const filtered = Object.entries(contents).filter(([n]) => n.toLowerCase().includes(search.toLowerCase()))
  const folders  = filtered.filter(([,nd]) => nd.type==='dir')
  const files    = filtered.filter(([,nd]) => nd.type==='file')

  const nav = (name: string, nd: FileNode) => {
    if (nd.type === 'dir') { setCurrentPath(currentPath+'/'+name); setSelected(null) }
    else setSelected(nd)
  }
  const goUp = () => { const p = pathParts.slice(0,-1); setCurrentPath('/'+p.join('/')) }

  const handleTermCmd = (cmd: string) => {
    const [c,...args] = cmd.trim().split(/\s+/)
    const parts2 = currentPath.replace(/^\//, '').split('/').filter(Boolean)
    const short = parts2.slice(-1)[0] || '~'
    const prompt = `user@eduos:~/${short}$`
    const nl = [`${prompt} ${cmd}`]
    switch(c) {
      case 'ls': nl.push(...Object.keys(contents).map(n => `  ${n}`)); break
      case 'ls -la': nl.push('total '+ Object.keys(contents).length, ...Object.entries(contents).map(([n,nd]) => `${nd.permissions||'drwxr-xr-x'} 1 student staff 256 Jan 18 10:14 ${n}`)); break
      case 'pwd': nl.push(currentPath); break
      case 'touch': if(args[0]){addFile(currentPath,args[0],''); nl.push(`created ${args[0]}`)}; break
      case 'mkdir': if(args[0]){addDir(currentPath,args[0]); nl.push(`created dir ${args[0]}`)}; break
      case 'cd':
        if(!args[0]||args[0]==='~'){setCurrentPath('/home/student'); nl.push('')}
        else if(args[0]==='..'){goUp(); nl.push('')}
        else if(contents[args[0]]?.type==='dir'){setCurrentPath(currentPath+'/'+args[0]); nl.push('')}
        else nl.push(`cd: ${args[0]}: no such directory`)
        break
      case 'rm': if(args[0]&&contents[args[0]]){removeNode(currentPath,args[0]); nl.push(`removed ${args[0]}`)} else nl.push(`rm: ${args[0]||'?'}: not found`); break
      case 'clear': setTermLines([]); setTermInput(''); return
      default: nl.push(`${c}: command not found`)
    }
    nl.push('')
    setTermLines(prev => [...prev, ...nl].slice(-50))
  }

  return (
    <motion.div className="absolute left-0 right-0 bottom-0 z-40 flex flex-col overflow-hidden"
      style={{ top:36, background:'#0d1117' }}
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
      exit={{ opacity:0, y:20 }} transition={{ duration:0.3 }}>

      {/* ── Title bar ── */}
      <div className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background:'#161b22', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
        {/* Traffic lights */}
        <div className="flex gap-1.5 flex-shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-500/40"/>
          <div className="w-3 h-3 rounded-full bg-yellow-500/40"/>
          <div className="w-3 h-3 rounded-full bg-green-500/40"/>
        </div>
        <div className="w-px h-4 bg-white/10"/>
        {/* Sidebar toggle */}
        <button className="text-white/30 hover:text-white/60 transition-colors">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="1" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.2"/><rect x="8" y="1" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.2"/></svg>
        </button>
        {/* Breadcrumb */}
        <div className="flex items-center gap-1 flex-1 ml-2">
          <Home size={12} className="text-white/40"/>
          {pathParts.map((p,i) => (
            <span key={i} className="flex items-center gap-1">
              <ChevronRight size={10} className="text-white/25"/>
              <motion.button onClick={() => setCurrentPath('/'+pathParts.slice(0,i+1).join('/'))}
                className="text-xs hover:text-white transition-colors"
                style={{ color: i===pathParts.length-1 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)' }}>
                {p}
              </motion.button>
            </span>
          ))}
        </div>
        {/* Search */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.08)' }}>
          <Search size={11} className="text-white/30"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="bg-transparent outline-none text-white/60 text-xs w-28" />
        </div>
        <Settings size={14} className="text-white/25 hover:text-white/50 cursor-pointer transition-colors"/>
        <motion.button
          id="file-manager-close"
          onClick={() => setModule(null)}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold flex-shrink-0"
          style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.45)', color:'#f87171' }}
          whileHover={{ scale:1.04, background:'rgba(239,68,68,0.28)' }}
          whileTap={{ scale:0.96 }}>
          <X size={13}/> CLOSE
        </motion.button>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex overflow-hidden min-h-0">

        {/* Sidebar */}
        <div className="w-52 flex-shrink-0 overflow-y-auto border-r border-white/[0.06]"
          style={{ background:'#0d1117' }}>
          <div className="px-3 py-3">
            <div className="text-white/30 text-[10px] uppercase tracking-wider px-2 mb-2 font-semibold">FILESYSTEM</div>
            <TreeNode name="/" node={{ name:'/', type:'dir', children:fileSystem, createdAt:0 }} path=""
              expanded={expanded} toggle={p => setExpanded(s => { const n=new Set(s); n.has(p)?n.delete(p):n.add(p); return n })}
              onNav={setCurrentPath} currentPath={currentPath} depth={0}/>
          </div>
        </div>

        {/* Main area */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          {/* Toolbar */}
          <div className="flex items-center gap-2 px-4 py-2 flex-shrink-0"
            style={{ background:'#161b22', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
            {pathParts.length>0 && <motion.button onClick={goUp} className="text-xs text-white/40 hover:text-white/80 px-2 py-1 rounded hover:bg-white/5" whileHover={{ x:-2 }}>← Back</motion.button>}
            <div className="flex-1 text-xs text-white/30 font-mono">{Object.keys(contents).length} items</div>
            <motion.button id="fm-new-file"
              onClick={() => { setNewName(''); setCreateDialog('file') }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background:'rgba(6,182,212,0.1)', border:'1px solid rgba(6,182,212,0.25)', color:'#06b6d4' }}
              whileHover={{ scale:1.04, background:'rgba(6,182,212,0.18)' }} whileTap={{ scale:0.97 }}>
              <FilePlus size={13}/> New File
            </motion.button>
            <motion.button id="fm-new-folder"
              onClick={() => { setNewName(''); setCreateDialog('dir') }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background:'rgba(139,92,246,0.1)', border:'1px solid rgba(139,92,246,0.25)', color:'#a78bfa' }}
              whileHover={{ scale:1.04, background:'rgba(139,92,246,0.18)' }} whileTap={{ scale:0.97 }}>
              <FolderPlus size={13}/> New Folder
            </motion.button>
          </div>

          {/* File grid + list */}
          <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-4 pb-2">
            {/* Folder row */}
            {folders.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-4">
                  {folders.map(([name,nd]) => (
                    <motion.div key={name} className="flex flex-col items-center gap-1.5 cursor-pointer group w-20"
                      whileHover={{ scale:1.06 }} onDoubleClick={() => nav(name,nd)} onClick={() => setSelected(nd)}
                      style={{ opacity: selected?.name===name ? 1 : 0.85 }}>
                      <div className="w-16 h-12 rounded-xl flex items-center justify-center relative"
                        style={{ background: selected?.name===name ? `rgba(6,182,212,0.18)` : 'rgba(6,182,212,0.08)', border:`1px solid ${selected?.name===name ? 'rgba(6,182,212,0.5)' : 'rgba(6,182,212,0.2)'}` }}>
                        <FolderIcon selected={selected?.name===name}/>
                        <button onClick={e => { e.stopPropagation(); removeNode(currentPath,name) }}
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded flex items-center justify-center text-white/0 group-hover:text-red-400/70 text-xs hover:bg-red-500/20">×</button>
                      </div>
                      <span className="text-white/70 text-[10px] text-center leading-tight font-medium">{name}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Files grid */}
            {files.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-4">
                  {files.map(([name,nd]) => {
                    const ext = name.split('.').pop() || 'txt'
                    const fi = FILE_ICONS[ext] || FILE_ICONS.txt
                    return (
                      <motion.div key={name} className="flex flex-col items-center gap-1.5 cursor-pointer group w-20"
                        whileHover={{ scale:1.06 }} onClick={() => setSelected(nd)}
                        style={{ opacity: selected?.name===name ? 1 : 0.8 }}>
                        <div className="w-16 h-12 rounded-xl flex items-center justify-center relative font-mono font-bold text-sm"
                          style={{ background: selected?.name===name ? `${fi.bg}` : fi.bg, border:`1px solid ${fi.color}40`,
                            color: fi.color, boxShadow: selected?.name===name ? `0 0 14px ${fi.color}40` : 'none' }}>
                          {fi.label}
                          <button onClick={e => { e.stopPropagation(); removeNode(currentPath,name) }}
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded flex items-center justify-center text-white/0 group-hover:text-red-400/70 text-xs">×</button>
                        </div>
                        <span className="text-white/60 text-[10px] text-center leading-tight truncate w-full text-center">{name}</span>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* List view */}
            {Object.keys(contents).length > 0 && (
              <div className="rounded-xl overflow-hidden mt-2" style={{ border:'1px solid rgba(255,255,255,0.06)' }}>
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ background:'rgba(255,255,255,0.04)' }}>
                      {['File Name','Type','Size','Modified'].map(h => (
                        <th key={h} className="px-4 py-2 text-left text-white/35 font-medium text-[10px] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(contents).map(([name,nd],i) => {
                      const ext = name.split('.').pop() || ''
                      const fi = FILE_ICONS[ext]
                      return (
                        <tr key={name} className="hover:bg-white/[0.03] cursor-pointer border-t border-white/[0.04]"
                          onClick={() => setSelected(nd)}>
                          <td className="px-4 py-2 text-white/70 flex items-center gap-2">
                            {nd.type==='dir' ? <FolderIcon small/> : <span className="text-[9px] font-mono font-bold px-1 rounded" style={{ background:fi?.bg||'rgba(255,255,255,0.08)', color:fi?.color||'#94a3b8' }}>{fi?.label||ext}</span>}
                            {name}
                          </td>
                          <td className="px-4 py-2 text-white/35">{nd.type==='dir' ? 'Folder' : ext.toUpperCase()||'File'}</td>
                          <td className="px-4 py-2 text-white/35">{nd.content ? `${nd.content.length} B` : '—'}</td>
                          <td className="px-4 py-2 text-white/35">{new Date(nd.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {Object.keys(contents).length === 0 && (
              <div className="flex flex-col items-center justify-center h-40 text-white/15">
                <FolderOpen size={36} className="mb-3"/>
                <span className="text-sm">Empty directory</span>
              </div>
            )}
          </div>

          {/* ── Embedded Terminal ── */}
          <div className="flex-shrink-0 border-t border-white/[0.06]" style={{ background:'#0a0d13', minHeight:140, maxHeight:160 }}>
            <div className="flex items-center justify-between px-3 py-1.5" style={{ borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-white/30 text-[10px] font-mono">Terminal Command Line</span>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-yellow-500/40"/>
                <div className="w-2 h-2 rounded-full bg-green-500/40"/>
              </div>
            </div>
            <div className="px-3 py-2 overflow-y-auto font-mono text-[11px]" style={{ maxHeight: 110 }}>
              {termLines.map((l,i) => (
                <div key={i}>
                  <TermLine line={l}/>
                </div>
              ))}
              <div className="flex items-center gap-1">
                <span className="text-green-400">user@eduos:~/{pathParts.slice(-1)[0]||''}$</span>
                <input value={termInput} onChange={e=>setTermInput(e.target.value)}
                  onKeyDown={e => { if(e.key==='Enter'){handleTermCmd(termInput);setTermInput('')} }}
                  className="bg-transparent outline-none text-white/80 flex-1 ml-1"/>
                <span className="text-green-400 animate-blink">█</span>
              </div>
            </div>
          </div>
        </div>

        {/* File preview */}
        <AnimatePresence>
          {selected && (
            <motion.div className="w-52 flex-shrink-0 border-l border-white/[0.06] overflow-y-auto p-4"
              style={{ background:'#0d1117' }}
              initial={{ x:40, opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:40, opacity:0 }}>
              <div className="flex flex-col items-center gap-3 mb-4">
                {selected.type==='dir' ? <FolderIcon large/> :
                  <div className="w-14 h-10 rounded-lg flex items-center justify-center font-mono font-bold"
                    style={{ background: FILE_ICONS[selected.name?.split('.').pop()||'']?.bg || 'rgba(255,255,255,0.08)', color: FILE_ICONS[selected.name?.split('.').pop()||'']?.color || '#94a3b8', fontSize:11 }}>
                    {FILE_ICONS[selected.name?.split('.').pop()||'']?.label || 'FILE'}
                  </div>
                }
                <span className="text-white/80 text-xs font-medium text-center">{selected.name}</span>
              </div>
              <div className="space-y-2 text-[10px]">
                <Row label="Type" val={selected.type==='dir'?'Folder':'File'}/>
                {selected.permissions && <Row label="Permissions" val={selected.permissions} mono/>}
                <Row label="Created" val={new Date(selected.createdAt).toLocaleDateString()}/>
                {selected.content !== undefined && (
                  <div>
                    <span className="text-white/25 block mb-1">Content</span>
                    <div className="rounded-lg p-2 font-mono text-[9px] text-green-400/70 max-h-32 overflow-y-auto" style={{ background:'rgba(0,0,0,0.4)', border:'1px solid rgba(255,255,255,0.05)' }}>
                      {selected.content || <span className="text-white/15">empty file</span>}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Create File / Folder Modal ── */}
      <AnimatePresence>
        {createDialog && (
          <motion.div
            className="absolute inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter:'blur(4px)' }}
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={() => setCreateDialog(null)}>
            <motion.div
              className="w-96 rounded-2xl overflow-hidden"
              style={{ background:'#1a1f2e', border:'1px solid rgba(255,255,255,0.12)', boxShadow:'0 24px 60px rgba(0,0,0,0.6)' }}
              initial={{ scale:0.9, y:20, opacity:0 }}
              animate={{ scale:1, y:0, opacity:1 }}
              exit={{ scale:0.9, y:20, opacity:0 }}
              transition={{ type:'spring', stiffness:400, damping:28 }}
              onClick={e => e.stopPropagation()}>

              {/* Modal header */}
              <div className="flex items-center gap-3 px-5 py-4"
                style={{ borderBottom:'1px solid rgba(255,255,255,0.07)',
                  background: createDialog === 'file'
                    ? 'linear-gradient(90deg, rgba(6,182,212,0.12), transparent)'
                    : 'linear-gradient(90deg, rgba(139,92,246,0.12), transparent)' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: createDialog === 'file' ? 'rgba(6,182,212,0.2)' : 'rgba(139,92,246,0.2)' }}>
                  {createDialog === 'file'
                    ? <FilePlus size={16} className="text-cyan-400"/>
                    : <FolderPlus size={16} className="text-violet-400"/>}
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">
                    {createDialog === 'file' ? 'Create New File' : 'Create New Folder'}
                  </h3>
                  <p className="text-white/35 text-[10px] font-mono mt-0.5">{currentPath}/</p>
                </div>
                <motion.button onClick={() => setCreateDialog(null)}
                  className="ml-auto w-7 h-7 rounded-full flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/10"
                  whileHover={{ scale:1.1 }}>
                  <X size={14}/>
                </motion.button>
              </div>

              {/* Input area */}
              <div className="px-5 py-5">
                <label className="block text-white/40 text-[10px] font-mono uppercase tracking-wider mb-2">
                  {createDialog === 'file' ? 'File name' : 'Folder name'}
                </label>
                <input
                  ref={dialogInputRef}
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCreate()
                    if (e.key === 'Escape') setCreateDialog(null)
                  }}
                  placeholder={createDialog === 'file' ? 'e.g. script.py' : 'e.g. Projects'}
                  className="w-full px-4 py-3 rounded-xl text-sm text-white font-mono outline-none transition-all"
                  style={{
                    background:'rgba(255,255,255,0.06)',
                    border: `1px solid ${createDialog === 'file' ? 'rgba(6,182,212,0.4)' : 'rgba(139,92,246,0.4)'}`,
                    boxShadow: `0 0 0 3px ${createDialog === 'file' ? 'rgba(6,182,212,0.08)' : 'rgba(139,92,246,0.08)'}`,
                  }}
                />
                {newName.trim() === '' && (
                  <p className="text-white/20 text-[10px] mt-2 font-mono">Press Enter or click Create to confirm</p>
                )}
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-3 px-5 pb-5">
                <motion.button
                  id="fm-create-confirm"
                  onClick={handleCreate}
                  disabled={!newName.trim()}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all"
                  style={{
                    background: newName.trim()
                      ? (createDialog === 'file' ? 'linear-gradient(135deg,#06b6d4,#3b82f6)' : 'linear-gradient(135deg,#8b5cf6,#06b6d4)')
                      : 'rgba(255,255,255,0.07)',
                    color: newName.trim() ? 'white' : 'rgba(255,255,255,0.2)',
                    boxShadow: newName.trim()
                      ? (createDialog === 'file' ? '0 0 20px rgba(6,182,212,0.3)' : '0 0 20px rgba(139,92,246,0.3)')
                      : 'none',
                  }}
                  whileHover={newName.trim() ? { scale:1.02 } : {}}
                  whileTap={newName.trim() ? { scale:0.97 } : {}}>
                  Create {createDialog === 'file' ? 'File' : 'Folder'}
                </motion.button>
                <motion.button
                  onClick={() => setCreateDialog(null)}
                  className="px-5 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70"
                  style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)' }}
                  whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}>
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function TermLine({ line }: { line: string }) {
  if (line.includes('$')) return <div><span className="text-green-400">{line.split('$')[0]}$</span><span className="text-white/70"> {line.split('$').slice(1).join('$')}</span></div>
  if (line.startsWith('  ')) return <div className="text-white/55">{line}</div>
  if (line.startsWith('total') || line.startsWith('drwx')) return <div className="text-white/50">{line}</div>
  if (line.toLowerCase().includes('created')) return <div className="text-green-400/70">{line}</div>
  if (line.toLowerCase().includes('not found') || line.toLowerCase().includes('no such')) return <div className="text-red-400/70">{line}</div>
  return <div className="text-white/40">{line}</div>
}

function Row({ label, val, mono }: { label:string; val:string; mono?:boolean }) {
  return (
    <div><span className="text-white/25 block">{label}</span>
    <span className={`text-white/55 ${mono?'font-mono':''}`}>{val}</span></div>
  )
}

function FolderIcon({ large, small, selected }: { large?: boolean; small?: boolean; selected?: boolean }) {
  const s = large ? 44 : small ? 14 : 36
  const color = selected ? '#06b6d4' : FOLDER_COLOR
  return (
    <svg width={s} height={s*0.85} viewBox="0 0 36 30" fill="none">
      <path d="M2 8C2 6.9 2.9 6 4 6H13L16 9H32C33.1 9 34 9.9 34 11V25C34 26.1 33.1 27 32 27H4C2.9 27 2 26.1 2 25V8Z"
        fill={`${color}25`} stroke={color} strokeWidth="1.5"/>
      <path d="M2 11H34" stroke={color} strokeWidth="0.8" opacity="0.4"/>
    </svg>
  )
}

function TreeNode({ name, node, path, expanded, toggle, onNav, currentPath, depth }: {
  name:string; node:FileNode; path:string; expanded:Set<string>; toggle:(p:string)=>void; onNav:(p:string)=>void; currentPath:string; depth:number
}) {
  if (node.type!=='dir') return null
  const fullPath = path+'/'+name
  const isExp = expanded.has(fullPath) || depth===0
  const isCurrent = currentPath === fullPath
  return (
    <div style={{ marginLeft: depth*10 }}>
      <motion.div className="flex items-center gap-1.5 px-2 py-1 rounded-md cursor-pointer text-xs transition-colors"
        style={{ background: isCurrent ? 'rgba(6,182,212,0.15)' : 'transparent', color: isCurrent ? '#06b6d4' : 'rgba(255,255,255,0.5)' }}
        onClick={() => { toggle(fullPath); onNav(fullPath) }} whileHover={{ x:2 }}>
        {Object.keys(node.children||{}).length>0
          ? (isExp ? <ChevronDown size={9}/> : <ChevronRight size={9}/>)
          : <span className="w-2.5"/>}
        <FolderIcon small selected={isCurrent}/>
        <span className="truncate">{depth===0 ? 'HOME' : name}</span>
      </motion.div>
      {isExp && node.children && Object.entries(node.children).map(([n,ch]) => (
        <TreeNode key={n} name={n} node={ch} path={fullPath} expanded={expanded} toggle={toggle} onNav={onNav} currentPath={currentPath} depth={depth+1}/>
      ))}
    </div>
  )
}
