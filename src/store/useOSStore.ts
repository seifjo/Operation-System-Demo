// ============================================================
//  useOSStore.ts  —  THE BRAIN OF EDUOS
//  This is the most important file in the project.
//  It stores ALL the data for the entire OS simulation.
//  Any component can read from or write to this store.
// ============================================================

// `create` builds the store, `persist` saves it to localStorage
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
// `immer` lets us write `state.x = y` instead of `{...state, x: y}`
import { immer } from 'zustand/middleware/immer'

// ── TYPE DEFINITIONS ─────────────────────────────────────────
// TypeScript "types" describe the shape of our data objects.
// Think of them as contracts — every object of this type MUST
// have these exact fields.

// Which screen is currently visible in the app
export type OSScreen = 'boot' | 'bootsequence' | 'login' | 'desktop' | 'shutdown'

// Which educational module panel is open (null = none)
export type ModuleType = 'process' | 'memory' | 'files' | 'io' | null

// Which CPU scheduling algorithm is selected in ProcessManager
export type SchedulerAlgo = 'FCFS' | 'RoundRobin' | 'SJF' | 'Priority'

// ── DATA INTERFACES ───────────────────────────────────────────
// An interface is like a blueprint — it says "every OSProcess
// object must have these fields with these types"

export interface OSProcess {
  id: string            // Unique identifier e.g. "proc-1714000-ab3f"
  name: string          // Display name e.g. "VS Code"
  icon: string          // Emoji icon e.g. "💻"
  color: 'red' | 'yellow' | 'green' // Token color in Process Manager
  cpuUsage: number      // CPU % this process is using (0–100)
  memoryMB: number      // RAM in megabytes
  priority: number      // Lower = higher priority (for Priority scheduling)
  burstTime: number     // How long this process needs to run (for SJF)
  arrivalTime: number   // When the process arrived (timestamp)
  startTime: number     // When it started executing (timestamp)
  state: 'running' | 'waiting' | 'ready' // Current process state
}

export interface FileNode {
  name: string               // File or folder name e.g. "readme.txt"
  type: 'file' | 'dir'      // Is this a file or a directory?
  content?: string           // File contents (undefined for directories)
  permissions?: string       // Unix permissions e.g. "rw-r--r--"
  children?: Record<string, FileNode> // Sub-items (only for directories)
  createdAt: number          // Creation timestamp (Date.now())
}

export interface IODevice {
  id: string           // e.g. "hdmi-1"
  type: string         // e.g. "HDMI 2.1"
  port: string         // e.g. "HDMI"
  connected: boolean   // Is something plugged in?
  speed: string        // e.g. "48 Gbps"
  mountPath?: string   // Where it's mounted e.g. "/dev/hdmi0"
}

// ── STORE INTERFACE ───────────────────────────────────────────
// This describes ALL the data AND functions in our store.
// Think of it as the full API of the OS kernel.

export interface OSState {
  // ── STATE (data) ──────────────────────────────────────────
  screen: OSScreen           // Which screen is showing right now
  module: ModuleType         // Which module panel is open
  isLocked: boolean          // Is the screen locked?
  terminalOpen: boolean      // Is the floating terminal window open?
  terminalPos: { x: number; y: number } // Terminal window position
  processes: OSProcess[]     // List of all running processes
  schedulerAlgo: SchedulerAlgo // Selected CPU scheduling algorithm
  memoryTotal: number        // Total RAM in MB (8192 = 8GB)
  fileSystem: Record<string, FileNode> // The virtual filesystem tree
  currentPath: string        // Current directory in file manager
  ioDevices: IODevice[]      // All I/O port devices
  terminalHistory: string[]  // All lines printed in the terminal
  clockTime: number          // Current time (updated every second)
  wallpaper: string          // Wallpaper setting (unused for now)
  username: string           // Logged-in username
  openApps: string[]         // Names of apps launched from the dock

  // ── ACTIONS (functions that change state) ─────────────────
  setScreen: (s: OSScreen) => void        // Navigate to a screen
  setModule: (m: ModuleType) => void      // Open/close a module (null=close)
  setLocked: (v: boolean) => void         // Lock or unlock the screen
  setTerminalOpen: (v: boolean) => void   // Show/hide the terminal
  setTerminalPos: (pos: { x: number; y: number }) => void // Move terminal
  addProcess: (p: Omit<OSProcess, 'id' | 'startTime' | 'arrivalTime'>) => void // Spawn a process
  removeProcess: (id: string) => void     // Kill a process by ID
  setSchedulerAlgo: (a: SchedulerAlgo) => void // Change scheduling algorithm
  setCurrentPath: (p: string) => void    // Navigate file manager to path
  addFile: (path: string, name: string, content?: string) => void // Create a file
  addDir: (path: string, name: string) => void  // Create a folder
  removeNode: (path: string, name: string) => void // Delete file or folder
  updateFileContent: (path: string, name: string, content: string) => void // Edit file
  connectDevice: (deviceId: string) => void    // Plug in an I/O device
  disconnectDevice: (deviceId: string) => void // Unplug an I/O device
  addTerminalLine: (line: string) => void // Print a line to terminal
  clearTerminal: () => void              // Clear terminal screen
  openApp: (name: string) => void        // Launch an app from dock
  closeApp: (name: string) => void       // Close an app from dock
  tick: () => void                       // Update the clock (called every second)
}

// ── DEFAULT FILESYSTEM ────────────────────────────────────────
// This is the starting state of the virtual filesystem.
// It's a nested object that mimics a real Unix directory tree:
//   /home/student/readme.txt
//   /home/student/Documents/
//   /etc/hosts
//   /bin/
//   /dev/
//   /tmp/

const defaultFS: Record<string, FileNode> = {
  home: {
    name: 'home', type: 'dir', createdAt: Date.now(),
    children: {
      student: {
        name: 'student', type: 'dir', createdAt: Date.now(),
        children: {
          // Pre-existing files to make the filesystem feel real
          'readme.txt': {
            name: 'readme.txt', type: 'file',
            content: 'Welcome to EduOS!\nThis is your home directory.',
            permissions: 'rw-r--r--', createdAt: Date.now()
          },
          'notes.txt': {
            name: 'notes.txt', type: 'file',
            content: 'OS Notes:\n- Processes run on CPU\n- Memory is managed by OS\n- Files are stored on disk',
            permissions: 'rw-r--r--', createdAt: Date.now()
          },
          // Empty directories for the user to explore
          Documents: { name: 'Documents', type: 'dir', createdAt: Date.now(), children: {} },
          Downloads: { name: 'Downloads', type: 'dir', createdAt: Date.now(), children: {} },
        }
      }
    }
  },
  etc: {
    name: 'etc', type: 'dir', createdAt: Date.now(),
    children: {
      // Simulated system config files (read-only in real Linux)
      'hosts': {
        name: 'hosts', type: 'file',
        content: '127.0.0.1 localhost\n::1 localhost',
        permissions: 'rw-r--r--', createdAt: Date.now()
      },
      'passwd': {
        name: 'passwd', type: 'file',
        content: 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Student:/home/student:/bin/bash',
        permissions: 'rw-r--r--', createdAt: Date.now()
      },
    }
  },
  bin: { name: 'bin', type: 'dir', createdAt: Date.now(), children: {} },  // Programs folder
  dev: { name: 'dev', type: 'dir', createdAt: Date.now(), children: {} },  // Device files
  tmp: { name: 'tmp', type: 'dir', createdAt: Date.now(), children: {} },  // Temp files
}

// ── DEFAULT I/O DEVICES ───────────────────────────────────────
// These are the "ports" on the simulated laptop.
// All start as disconnected (connected: false).
const defaultDevices: IODevice[] = [
  { id: 'usb-a-1', type: 'USB-A 3.0',          port: 'USB-A',     connected: false, speed: '5 Gbps' },
  { id: 'usb-a-2', type: 'USB-A 3.0',          port: 'USB-A',     connected: false, speed: '5 Gbps' },
  { id: 'usb-c-1', type: 'USB-C Thunderbolt 4', port: 'USB-C',     connected: false, speed: '40 Gbps' },
  { id: 'hdmi-1',  type: 'HDMI 2.1',            port: 'HDMI',      connected: false, speed: '48 Gbps' },
  { id: 'eth-1',   type: 'Ethernet RJ45',        port: 'Ethernet',  connected: false, speed: '1 Gbps' },
  { id: 'sd-1',    type: 'SD Card UHS-II',       port: 'SD Card',   connected: false, speed: '312 MB/s' },
  { id: 'audio-1', type: '3.5mm Audio Jack',     port: '3.5mm',     connected: false, speed: 'Analog' },
]

// ── HELPER: Navigate the filesystem tree ──────────────────────
// Given a path like "/home/student/Documents", walk down the
// nested fileSystem object and return the children of that folder.
// Returns null if the path doesn't exist.
function getNodeAtPath(fs: Record<string, FileNode>, path: string): Record<string, FileNode> | null {
  // Remove the leading "/" and split by "/" to get ["home","student","Documents"]
  const parts = path.replace(/^\//, '').split('/').filter(Boolean)
  let current: Record<string, FileNode> = fs // Start at root
  for (const part of parts) {
    // If the part doesn't exist or isn't a folder, path is invalid
    if (!current[part] || current[part].type !== 'dir') return null
    // Move into the folder's children
    current = current[part].children || {}
  }
  return current // Return the contents of the target folder
}

// ── CREATE THE STORE ──────────────────────────────────────────
// create() builds the Zustand store.
// persist() wraps it to auto-save to localStorage.
// immer() lets us mutate state directly (it handles immutability).
export const useOSStore = create<OSState>()(
  persist(
    immer((set, get) => ({
      // ── INITIAL STATE ────────────────────────────────────
      screen: 'boot',              // App starts at the boot screen
      module: null,                // No module open initially
      isLocked: false,             // Screen not locked
      terminalOpen: false,         // Terminal hidden
      terminalPos: { x: 80, y: 80 }, // Terminal starts near top-left
      processes: [],               // No processes running
      schedulerAlgo: 'FCFS',       // Default scheduling: First Come First Served
      memoryTotal: 8192,           // 8GB RAM
      fileSystem: defaultFS,       // Start with the default filesystem above
      currentPath: '/home/student', // File manager starts in student home
      ioDevices: defaultDevices,   // Start with all devices disconnected
      terminalHistory: [           // Terminal starts with a welcome message
        'Welcome to EduOS Terminal v1.0',
        'Type "help" for available commands.',
        '',
      ],
      clockTime: Date.now(),       // Current time in milliseconds
      wallpaper: 'default',        // Default wallpaper
      username: 'Student',         // Default username
      openApps: [],                // No apps open

      // ── ACTION IMPLEMENTATIONS ───────────────────────────

      // Navigate to a different screen (e.g. 'boot' → 'login')
      setScreen: (s) => set((state) => { state.screen = s }),

      // Open a module panel ('process', 'memory', 'files', 'io')
      // Pass null to close any open module
      setModule: (m) => set((state) => { state.module = m }),

      // Lock or unlock the screen
      setLocked: (v) => set((state) => { state.isLocked = v }),

      // Show or hide the floating terminal window
      setTerminalOpen: (v) => set((state) => { state.terminalOpen = v }),

      // Move the terminal window to a new position
      setTerminalPos: (pos) => set((state) => { state.terminalPos = pos }),

      // Spawn a new process (e.g. when user launches an app from dock)
      addProcess: (p) => set((state) => {
        const proc: OSProcess = {
          ...p, // Copy all provided fields
          // Generate a unique ID using timestamp + random chars
          id: `proc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          startTime: Date.now(),   // Record when it started
          arrivalTime: Date.now(), // Record when it arrived
        }
        state.processes.push(proc) // Add to the processes list
      }),

      // Kill a process by its ID (removes it from the list)
      removeProcess: (id) => set((state) => {
        state.processes = state.processes.filter(p => p.id !== id)
      }),

      // Change CPU scheduling algorithm in ProcessManager
      setSchedulerAlgo: (a) => set((state) => { state.schedulerAlgo = a }),

      // Navigate file manager to a different path
      setCurrentPath: (p) => set((state) => { state.currentPath = p }),

      // Create a new file at the given path with optional content
      addFile: (path, name, content = '') => set((state) => {
        const dir = getNodeAtPath(state.fileSystem, path) // Find the folder
        if (dir) {
          // Add the new file node into the folder
          dir[name] = { name, type: 'file', content, permissions: 'rw-r--r--', createdAt: Date.now() }
        }
      }),

      // Create a new empty directory at the given path
      addDir: (path, name) => set((state) => {
        const dir = getNodeAtPath(state.fileSystem, path) // Find the parent folder
        if (dir) {
          // Add the new directory node with empty children
          dir[name] = { name, type: 'dir', children: {}, permissions: 'rwxr-xr-x', createdAt: Date.now() }
        }
      }),

      // Delete a file or folder by name inside the given path
      removeNode: (path, name) => set((state) => {
        const dir = getNodeAtPath(state.fileSystem, path) // Find the parent folder
        if (dir && dir[name]) {
          delete dir[name] // Remove the entry from the folder
        }
      }),

      // Update the text content of an existing file
      updateFileContent: (path, name, content) => set((state) => {
        const dir = getNodeAtPath(state.fileSystem, path)
        if (dir && dir[name]) {
          dir[name].content = content // Overwrite the file's content
        }
      }),

      // "Plug in" an I/O device — marks it as connected and
      // creates a device file in /dev (like real Linux does)
      connectDevice: (deviceId) => set((state) => {
        const dev = state.ioDevices.find(d => d.id === deviceId) // Find the device
        if (dev) {
          dev.connected = true // Mark as connected
          // Create a mount path like /dev/hdmi0
          dev.mountPath = `/dev/${dev.port.toLowerCase().replace(/[^a-z0-9]/g, '')}0`
          // Also add a device file to the /dev directory in the filesystem
          const devDir = getNodeAtPath(state.fileSystem, '/dev')
          if (devDir) {
            devDir[`${dev.port.toLowerCase().replace(/[^a-z0-9]/g, '')}0`] = {
              name: `${dev.port.toLowerCase()}0`, type: 'file',
              content: `Device: ${dev.type}`,
              permissions: 'brw-rw----', // "b" = block device (like real Linux)
              createdAt: Date.now()
            }
          }
          // Print a kernel log line to the terminal (simulates dmesg)
          state.terminalHistory.push(
            `[  ${(Date.now() / 1000).toFixed(2)}] usb: new device mounted at ${dev.mountPath}`
          )
        }
      }),

      // "Unplug" an I/O device — just marks it as disconnected
      disconnectDevice: (deviceId) => set((state) => {
        const dev = state.ioDevices.find(d => d.id === deviceId)
        if (dev) { dev.connected = false; dev.mountPath = undefined }
      }),

      // Add a line of text to the terminal's output history
      addTerminalLine: (line) => set((state) => { state.terminalHistory.push(line) }),

      // Clear all terminal output
      clearTerminal: () => set((state) => { state.terminalHistory = [] }),

      // Open an app (add to open apps list and spawn its process)
      openApp: (name) => set((state) => {
        if (!state.openApps.includes(name)) state.openApps.push(name)
      }),

      // Close an app (remove from open apps AND kill its process)
      closeApp: (name) => set((state) => {
        state.openApps = state.openApps.filter(a => a !== name)
        state.processes = state.processes.filter(p => p.name !== name)
      }),

      // Update the clock timestamp (called by App.tsx every second)
      tick: () => set((state) => { state.clockTime = Date.now() }),
    })),
    {
      // ── PERSISTENCE CONFIG ───────────────────────────────
      name: 'eduos-state', // Key name in localStorage
      // Only save these specific fields (not screen, module, etc.)
      // This means your files and processes survive a page refresh!
      partialize: (state) => ({
        processes: state.processes,
        fileSystem: state.fileSystem,
        currentPath: state.currentPath,
        ioDevices: state.ioDevices,
        terminalHistory: state.terminalHistory,
        openApps: state.openApps,
        schedulerAlgo: state.schedulerAlgo,
      }),
    }
  )
)
