// ============================================================
//  App.tsx  —  THE ENTRY POINT / ROUTER
//  This is the root component of the entire app.
//  It reads which screen to show from the store, then renders it.
//  Think of it like a TV remote — the store says "channel 3",
//  and App.tsx switches to that channel.
// ============================================================

// useEffect = run code after the component renders (like "on mount")
import { useEffect } from 'react'

// AnimatePresence = lets components animate when they're removed from DOM
// motion = gives HTML elements animation superpowers
import { AnimatePresence, motion } from 'framer-motion'

// Our global store — this is where screen state lives
import { useOSStore } from './store/useOSStore'

// Import every possible screen component
import BootScreen      from './components/screens/BootScreen'      // Power button screen
import BootSequence    from './components/screens/BootSequence'    // Kernel logs screen
import LoginScreen     from './components/screens/LoginScreen'     // PIN pad screen
import Desktop         from './components/screens/Desktop'         // Main OS desktop
import ShutdownScreen  from './components/screens/ShutdownScreen'  // Goodbye screen

// ── THE ROOT COMPONENT ────────────────────────────────────────
export default function App() {
  // Read `screen` from the store — this tells us which screen to show.
  // When `screen` changes anywhere in the app, this component re-renders.
  const screen = useOSStore(s => s.screen)

  // Read the `tick` action — we'll call this every second to update the clock
  const tick = useOSStore(s => s.tick)

  // useEffect runs once when the component mounts (loads for the first time).
  // setInterval calls `tick()` every 1000ms (1 second) to update the clock.
  // The return function (cleanup) clears the interval when App unmounts.
  useEffect(() => {
    const id = setInterval(tick, 1000) // Start the clock
    return () => clearInterval(id)     // Stop the clock if App is removed
  }, [tick]) // Only re-run this effect if `tick` changes (it won't)

  return (
    // Root container: fills the entire browser window, black background,
    // no text selection (so it feels like a real OS)
    <div className="relative w-full h-full overflow-hidden bg-black select-none">

      {/*
        AnimatePresence watches its children.
        When a child is added → it plays its `initial` → `animate` animation.
        When a child is removed → it plays its `exit` animation BEFORE removing.
        mode="wait" means: wait for exit animation to finish before showing next screen.
      */}
      <AnimatePresence mode="wait">

        {/* Show BootScreen only when screen === 'boot' */}
        {/* key="boot" helps AnimatePresence know which screen is which */}
        {screen === 'boot'         && <BootScreen     key="boot"    />}

        {/* Show kernel log scrolling sequence */}
        {screen === 'bootsequence' && <BootSequence   key="bootseq" />}

        {/* Show PIN login screen */}
        {screen === 'login'        && <LoginScreen    key="login"   />}

        {/* Show the full desktop with modules, dock, taskbar */}
        {screen === 'desktop'      && <Desktop        key="desktop" />}

        {/* Show shutdown / farewell animation */}
        {screen === 'shutdown'     && <ShutdownScreen key="shutdown"/>}

      </AnimatePresence>
    </div>
  )
}
