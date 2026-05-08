# EduOS — Student Lecture Guide (English / العربية)

This guide walks through **every source file** in the EduOS web project: what it does, how it connects, functions, important logic, state, UI, and **why** the code is structured that way. Complex logic is explained in more detail; repetitive UI (SVG, Tailwind classes) is summarized.

---

## Part 0 — Big picture: how the “OS simulation” works | الصورة الكبيرة

### English

**EduOS does not run a real operating system.** It is a **single-page React application** that **looks and behaves** like a desktop OS for teaching:

1. **Screens** (`boot` → `bootsequence` → `login` → `desktop` → optional `shutdown`) are just different React components. The global store field `screen` decides which one `App.tsx` renders.
2. **Processes** are **JavaScript objects** in an array (`processes`). Opening a “app” from the dock **pushes** a new object. There is no real CPU execution.
3. **Memory** is **derived**: total used MB = sum of `memoryMB` on those objects. The heap/stack **graphics** are mostly fixed layouts + animations for pedagogy.
4. **File system** is a **tree** stored in one object: `fileSystem: Record<string, FileNode>`. Directories have `children`; files have `content`. Paths like `/home/student` are parsed by walking this tree.
5. **Terminal** reads a command string, splits into `cmd` + `args`, and runs a `switch`. It calls the **same store actions** as the GUI file manager.
6. **Persistence**: `zustand/middleware/persist` writes a **JSON subset** of the store to `localStorage` under the key `eduos-state`.

### العربية

**EduOS لا يشغّل نظام تشغيل حقيقيًا.** هو تطبيق **React** صفحة واحدة يُحاكي سطح مكتب لتعليم المفاهيم:

1. **الشاشات** مجرد مكوّنات؛ الحقل `screen` في المخزن يحدد أي مكوّن يُعرض.
2. **العمليات** مصفوفة من **كائنات** في الذاكرة؛ فتح تطبيق من الـ Dock يضيف كائنًا جديدًا — لا تنفيذ حقيقي على المعالج.
3. **الذاكرة** تُحسب من **مجموع** `memoryMB`؛ الرسومات التعليمية للـ heap/stack ثابتة إلى حد كبير.
4. **نظام الملفات** شجرة في كائن واحد `fileSystem`؛ المجلدات فيها `children` والملفات فيها `content`.
5. **الطرفية** تحلل الأمر وتستدعي دوال المخزن نفسها التي يستخدمها مدير الملفات.
6. **الاستمرارية** عبر حفظ جزء من الحالة في `localStorage` باسم `eduos-state`.

---

## Files not used by the running app | ملفات غير مستخدمة

| File | Role |
|------|------|
| `src/main.ts`, `src/counter.ts`, `src/style.css` | Default **Vite vanilla** template. **`index.html` loads `src/main.tsx`**, not `main.ts`. Safe to ignore or delete for clarity. |
| `vite.config.ts` | Enables **Tailwind v4** plugin and **automatic JSX** runtime for React. |
| `index.html` | HTML shell: `#root` mount point, fonts, page title/meta for EduOS. |

---

## `index.html`

1. **What it does:** Static HTML entry; loads Google fonts; defines `<div id="root">` where React mounts.
2. **Connections:** `script type="module" src="/src/main.tsx"` starts the app.
3. **Functions:** None (declarative markup).
4. **Important logic:** N/A.
5. **State:** N/A.
6. **UI:** Document title and meta description for SEO/accessibility.
7. **Why:** Standard Vite + React pattern; fonts linked once globally.

**عربي:** نقطة دخول HTML ثابتة؛ يحمّل `main.tsx` ويضع التطبيق داخل `#root`.

---

## `vite.config.ts`

1. **What it does:** Vite build configuration.
2. **Connections:** Used by `npm run dev` / `build`; processes all `src/**/*.tsx`.
3. **Functions:** `defineConfig({...})` returns config object.
4. **Logic:** `tailwindcss()` integrates Tailwind v4; `esbuild.jsx: 'automatic'` means you do not need `import React` in every file.
5. **State:** N/A.
6. **UI:** N/A.
7. **Why:** Minimal config keeps the project easy to teach.

**عربي:** إعدادات البناء؛ Tailwind كإضافة؛ JSX التلقائي يبسّط الملفات.

---

## `src/main.tsx`

1. **What it does:** **Bootstraps React**: creates a root on `#root` and renders `<App />` inside `StrictMode`.
2. **Connections:** Imports global CSS `index.css`; `App` pulls in all screens/modules indirectly.
3. **Functions:** None named; top-level `createRoot(...).render(...)`.
4. **Logic:** `StrictMode` double-invokes certain effects in development to help find bugs (expected React behavior).
5. **State:** N/A at this layer.
6. **UI:** Delegates entirely to `App`.
7. **Why:** This is the smallest possible entry file—industry standard.

**عربي:** يشغّل React على `#root` ويستورد الأنماط العامة.

---

## `src/App.tsx`

1. **What it does:** **Top-level router** for full-screen OS phases; starts a **1-second timer** for the whole OS “clock.”
2. **Connections:** Subscribes to `useOSStore`; renders one of five screen components; all screens call `setScreen` to move the flow forward/back.
3. **Functions:**
   - **`App` (default export):** Reads `screen` and `tick` from the store. `useEffect` registers `setInterval(tick, 1000)` and clears it on unmount. Renders a black full-viewport div with `AnimatePresence mode="wait"` so one screen exits before the next enters.
4. **Important logic:** Only **one** screen component exists in the tree at a time (conditional rendering). Keys (`key="boot"`, etc.) help Framer Motion track identity for exit animations.
5. **State management:** Reads `screen` (which view) and invokes `tick` (updates `clockTime` in the store every second).
6. **UI components:** `AnimatePresence`, conditional screen components—no layout chrome here.
7. **Why:** Keeping routing in one parent mirrors a simple **finite state machine** (FSM) for “OS power states”—easy for students to trace.

**عربي:** يوجّه الشاشات الخمس؛ مؤقت كل ثانية يحدّث `clockTime` لعرض الوقت في شريط المهام وشاشة الدخول.

---

## `src/index.css`

1. **What it does:** Global styles: Tailwind import, CSS reset, full-height layout, scrollbar styling, reusable utility classes (glass, glow, scanline, animations).
2. **Connections:** Imported once from `main.tsx`; used by all components via `className`.
3. **Functions:** N/A (CSS only).
4. **Important logic:** `@layer base` forces `html, body, #root { height: 100% }` so full-screen OS UI fills the viewport.
5. **State:** N/A.
6. **UI:** Visual theme (retro / glassmorphism).
7. **Why:** Central theme avoids repeating long inline styles; scanline/noise sells the “OS / terminal” aesthetic.

**عربي:** أنماط عامة + Tailwind؛ يضمن ملء الشاشة بالكامل.

---

## `src/store/useOSStore.ts` (the “kernel” in JavaScript)

### 1) What the file does

It is the **single source of truth** for the simulated OS: navigation, processes, FS, I/O devices, terminal log, apps, scheduler algorithm, etc.

### 2) How it connects

Every screen and module imports `useOSStore` and selects slices (`s => s.processes`) or actions (`s => s.addFile`). **No prop drilling** for global OS data.

### 3) Types and interfaces (simple summary)

- **`OSScreen`:** union of allowed screen names.
- **`ModuleType`:** which educational overlay is open, or `null`.
- **`SchedulerAlgo`:** FCFS, RoundRobin, SJF, Priority.
- **`OSProcess`:** one simulated process: id, name, CPU%, memory, priority, burst, arrival/start timestamps, state.
- **`FileNode`:** file or directory; dirs have `children` map.
- **`IODevice`:** port metadata + `connected` + optional `mountPath`.
- **`OSState`:** all fields + **action functions** (methods).

### 4) Important logic — `getNodeAtPath` (line-by-line idea)

```ts
function getNodeAtPath(fs, path): Record<string, FileNode> | null
```

- Strip leading `/`, split on `/`, drop empty segments → list of directory names to traverse.
- Start at **root object** `fs` (top-level keys: `home`, `etc`, `bin`, …).
- For each segment: if that key is missing or **not** a directory, return `null`.
- Otherwise descend into `children` (default `{}` if missing).
- Return the **directory’s children map** (the folder’s contents), not the folder node itself—so callers can `dir[name] = newFile`.

**Why this pattern:** Unix paths are naturally a **linked tree walk**; returning the children `Record` makes `addFile`/`addDir`/`removeNode` a single consistent API.

### 4b) Store creation — `create()(...)` pipeline

```ts
export const useOSStore = create<OSState>()(
  persist(
    immer((set, get) => ({ ...initial state..., actions })),
    { name: 'eduos-state', partialize: ... }
  )
)
```

- **`immer`:** you write **mutable-looking** updates (`state.screen = s`) but Immer produces an immutable update for React.
- **`persist`:** on each change, serializes `partialize(state)` to `localStorage`.
- **`partialize`:** **only** saves: processes, fileSystem, currentPath, ioDevices, terminalHistory, openApps, schedulerAlgo. **Not** saved: `screen` (always starts at `'boot'` in code), `terminalOpen`, etc.—so refresh feels like rebooting into boot flow while **keeping user data** inside the simulation.

### 4c) Actions — short per-function

| Action | Behavior |
|--------|----------|
| `setScreen` / `setModule` / `setLocked` / `setTerminalOpen` / `setTerminalPos` | Simple field writes. |
| `addProcess` | Merges input with generated `id`, `startTime`, `arrivalTime` (`Date.now()`), pushes to `processes`. |
| `removeProcess` | Filters out by `id`. |
| `setSchedulerAlgo` | Sets algorithm enum for Process Manager UI. |
| `setCurrentPath` | Current working directory for terminal + file manager. |
| `addFile` / `addDir` | Resolve parent dir via `getNodeAtPath`; insert node. |
| `removeNode` | `delete dir[name]` if exists. |
| `updateFileContent` | Sets `content` on a file node. |
| `connectDevice` | Marks device connected, sets `mountPath`, may add a **file** under `/dev` in the VFS, appends fake “usb mount” line to `terminalHistory`. |
| `disconnectDevice` | Clears flags; does **not** remove `/dev` node (simplification). |
| `addTerminalLine` / `clearTerminal` | Push line / reset history array. |
| `openApp` | Dedupes and pushes app id string. |
| `closeApp` | Removes id from `openApps` and **removes all processes whose `name` matches** (ties dock apps to process table). |
| `tick` | `clockTime = Date.now()` — drives UI clocks. |

### 5) State management summary

**Zustand** = small API (`useOSStore(selector)`), minimal boilerplate vs Redux. **Immer** = readable mutations. **Persist** = course lab survives refresh.

### 6) UI

This file has **no JSX**—pure logic (clean separation).

### 7) Why this code style

One store file matches **“monolithic kernel state”** mental model for teaching: everything OS-like passes through one module. For a larger app you might split slices (`useProcessStore`, etc.)—here unity helps students.

**عربي:** الملف هو «نواة وهمية» — كل شيء يمر عبر `useOSStore`. `getNodeAtPath` يمشي على المسار مثل نظام يونكس. `persist` يحفظ جزءًا من الحالة في `localStorage`.

---

## `src/components/screens/BootScreen.tsx`

1. **What:** Fake “power on” screen with animated button.
2. **Connections:** Calls `setScreen('bootsequence')` after delay; only runs when `screen === 'boot'`.
3. **Functions:** `handlePower`: guards double-click with `clicked`; sets timeout 1800ms then next screen.
4. **Logic:** Local `useState` for animation phase only—**not** persisted.
5. **State:** Uses **only** `setScreen` from global store.
6. **UI:** Framer Motion stars, glowing power SVG, pulsing label.
7. **Why:** Separating boot from boot **sequence** lets students see two distinct OS concepts: **user power event** vs **firmware/kernel log** (even if both are fake).

**عربي:** شاشة التشغيل؛ حالة محلية للزر؛ الانتقال لـ `bootsequence`.

---

## `src/components/screens/BootSequence.tsx`

1. **What:** Animated progress + scrolling **fake kernel log** lines.
2. **Connections:** After ~8.2s calls `setScreen('login')`.
3. **Functions:** One `useEffect`: (a) interval advances `progress` toward 100%; (b) staggered `setTimeout` per log line; (c) final timeout to login. Cleanup clears interval/timeouts.
4. **Logic:** `LOG_LINES` is static educational text (BIOS, ACPI, scheduler, drivers)—not read from a real machine.
5. **State:** Local `progress`, `logs` arrays only.
6. **UI:** Progress bar, monospace green log text, scanlines.
7. **Why:** Mimics real boot **narrative** for engagement; keeps heavy logic out of `App.tsx`.

**عربي:** سجل إقلاع وهمي + شريط تقدم؛ ينتهي بفتح شاشة الدخول.

---

## `src/components/screens/LoginScreen.tsx`

1. **What:** PIN pad UI; demo auth.
2. **Connections:** Reads `username` from store; `setScreen('desktop')` on success.
3. **Functions:** `handleKey`: handles `DEL`, max 4 digits, compares to `CORRECT_PIN === '1234'`. `Clock` subcomponent reads `clockTime` from store.
4. **Logic:** Wrong PIN triggers shake animation + reset after 800ms.
5. **State:** Local `pin`, `error`, `success`; global `username`, `clockTime`, `setScreen`.
6. **UI:** Glass card, keypad grid, success flash overlay.
7. **Why:** PIN is hardcoded for **classroom predictability**—production would use secure auth + server.

**عربي:** رمز PIN تجريبي `1234`؛ لا أمان حقيقي — مناسب للتعليم فقط.

---

## `src/components/screens/Desktop.tsx`

1. **What:** Main “logged-in” view: wallpaper, taskbar, zone tiles, optional module overlays, terminal, dock.
2. **Connections:** Reads `module`, `terminalOpen`; composes all major subcomponents.
3. **Functions:** `Wallpaper` inner component: pure presentational layers (gradients, stars, scanline).
4. **Logic:** `AnimatePresence` around modules and terminal so they mount/unmount with exit animations when `module` becomes `null` or terminal closes.
5. **State:** Subscribes to two store fields; passes nothing—children pull from store themselves.
6. **UI:** Layered absolute layout (`taskbar` top padding `pt-9`, dock bottom `pb-24`).
7. **Why:** Desktop is a **composition root**—each concern is its own file for student navigation.

**عربي:** سطح المكتب يجمع الطبقات: خلفية، شريط، مناطق، نوافذ، طرفية.

---

## `src/components/screens/ShutdownScreen.tsx`

1. **What:** Shutdown animation; returns to boot.
2. **Connections:** `setScreen('boot')` after 4s.
3. **Functions:** `useEffect` schedules `setPhase` steps; cleanup clears timeouts.
4. **Logic:** `messages.slice(0, phase + 1)` reveals lines progressively; black overlay fades in late.
5. **State:** Local `phase` only.
6. **UI:** Power icon, text lines.
7. **Why:** Completes the **lifecycle story** (power on → shutdown → boot again).

**عربي:** إغلاق وهمي ثم العودة لشاشة الإقلاع.

---

## `src/components/desktop/Taskbar.tsx`

1. **What:** Top bar: brand, kernel label, open app pills, static “CPU 12%”, live clock.
2. **Connections:** `clockTime`, `openApps` from store.
3. **Functions:** None—formats time/date from `clockTime` inline.
4. **Logic:** Clock string uses `padStart` for zero-filled hours/minutes/seconds.
5. **State:** Read-only slices.
6. **UI:** Flex row, glass styling.
7. **Why:** CPU% is **decorative** (real CPU would need OS APIs unavailable in browser)—acceptable in a **simulator** labeled for education.

**عربي:** شريط علوي؛ الوقت حقيقي من `tick`؛ نسبة المعالج للعرض فقط.

---

## `src/components/desktop/DesktopZones.tsx`

1. **What:** Four clickable tiles opening Process / Memory / Files / I/O modules.
2. **Connections:** `setModule(zone.id)` on click.
3. **Functions:** `StatusDots` — tiny animated indicators; icon components `CPUIcon`, etc. — static SVG.
4. **Logic:** `zones` array is declarative config (data-driven UI)—easy to add a fifth module later.
5. **State:** Only `setModule` used.
6. **UI:** Grid 2×2, hover scale/glow.
7. **Why:** **Config array + map** avoids copy-paste JSX—teaches good React patterns.

**عربي:** أربع بطاقات تفتح `module` المناسب في المخزن.

---

## `src/components/dock/Dock.tsx`

1. **What:** macOS-style dock: fake apps, terminal toggle, lock, shutdown.
2. **Connections:** `openApp`, `closeApp`, `addProcess`, `setLocked`, `setScreen`, `setTerminalOpen`, `terminalOpen`, `openApps`.
3. **Functions:**
   - **`handleAppClick`:** If app already open → `closeApp` (also removes matching processes in store). Else → `openApp` + **`addProcess`** with preset `memMB`, `cpuUsage`, `priority`, random `burstTime`.
   - **`DockAction`:** Reusable dock button with tooltip.
   - **Icon components:** Pure SVG.
4. **Important logic:** **Process creation path for students:** Dock is the **main user-driven** creator of `OSProcess` rows (Process Manager visualizes them). `burstTime` uses `Math.random()` so Gantt/scheduler demos vary slightly between sessions.
5. **State:** Heavy read/write here—dock is a **control panel** for global OS simulation.
6. **UI:** Tooltips via `AnimatePresence`, hover enlarge icons.
7. **Why:** Tying `openApps` and `processes` models **“launching an application spawns a process”**—core OS teaching point.

**Note:** `removeProcess` and `processes` are imported in destructuring but **unused**—harmless dead code; could be removed in a cleanup PR.

**عربي:** الـ Dock ينشئ العمليات عند فتح تطبيق ويحذفها عند الإغلاق؛ يربط بين `openApps` و`processes`.

---

## `src/components/modules/ProcessManager.tsx`

1. **What:** Educational CPU scheduler view: algorithm tabs, wait queue, 4 “core/thread” panels, Gantt-like strip.
2. **Connections:** Reads/writes `processes`, `schedulerAlgo`, `setSchedulerAlgo`, `removeProcess`, `setModule`.
3. **Functions:**
   - `useEffect` + `setInterval` local `tick` every 1s (independent from global `tick`—drives **which process looks “running”** per slot).
   - Second `useEffect`: copies `processes` and **sorts** copy based on `algo` (FCFS by `arrivalTime`, SJF by `burstTime`, Priority by `priority`; RoundRobin leaves array order as-is for this slice).
4. **Important logic — slot assignment:** `slots = [0,1,2,3].map(i => sorted.filter((_,j) => j % 4 === i))` → process index `j` goes to slot `j % 4`. That is **not** a real multicore scheduler; it is a **visual partition** of the ordered list.
5. **Active process per slot:** `activeIdx = tick % Math.max(1, procs.length)` cycles which token glows—**round-robin-like animation**, not a full RR quantum simulator.
6. **Gantt area:** 20 time columns; picks process `procs[ti % len]` to color each column—pedagogical strip chart.
7. **Why:** Real schedulers need queues, time quanta, preemption—this UI **simplifies** to teach **ordering** and **multiprogramming imagery** without a semester-long simulator.

**عربي:** الفرز يعلّم FCFS/SJF/Priority؛ التوزيع على 4 خانات رسومي؛ الوميض يعلّم مفهوم التناوب البصري وليس جدولة حقيقية كاملة.

---

## `src/components/modules/MemoryManager.tsx`

1. **What:** Shows RAM usage ring, “stack region” list, “heap region” scatter blocks, DIMM sidebar.
2. **Connections:** `processes`, `memoryTotal`, `setModule`.
3. **Functions:** Computes `usedMB`, `freeMB`, `usedPct` with `reduce`.
4. **Important logic — stack:** `stackBlocks` maps first 6 processes to colored rows with fake addresses `0xFE00 + i*0x12`—**mnemonic only**.
5. **Important logic — heap:** `HEAP_BLOCKS` constant array defines rectangles; `activeHeap = HEAP_BLOCKS.filter(b => b.prog < processes.length)` shows more blocks as more processes exist. Label “MB” on block uses `(w*h/600)`—**purely visual scaling**, not real allocation math.
6. **State:** Read-only except close.
7. **Why:** True heap simulation needs malloc/free and fragmentation models—here the goal is **vocabulary** (stack vs heap, used vs free) tied to **live process count**.

**عربي:** الاستخدام الفعلي الوحيد الحسابي هو مجموع `memoryMB`؛ باقي الرسم تعليمي.

---

## `src/components/modules/FileManager.tsx` (summary)

1. **What:** GUI file explorer + tree + search + create dialogs + mini terminal.
2. **Connections:** `fileSystem`, `currentPath`, `setCurrentPath`, `addFile`, `addDir`, `removeNode`, `updateFileContent`, `setModule`.
3. **Functions (conceptual):** `getContents` walks tree like `getNodeAtPath` but inline; `nav` opens dirs or selects files; `handleCreate` calls store; `handleTermCmd` parses a **subset** of shell commands for the embedded terminal pane.
4. **Logic:** Split listing into folders vs files for ordering; `expanded` Set tracks tree open nodes in UI only (not persisted separately—OK).
5. **State:** Mix of global FS + local UI state (`selected`, `search`, `expanded`, dialogs).
6. **UI:** Large Tailwind + Lucide icons; file type icons by extension map `FILE_ICONS`.
7. **Why:** Duplicating a small shell inside File Manager lets students compare **GUI** vs **CLI** paths to the same store—classic OS pedagogy.

**عربي:** يعيد استخدام نفس شجرة الملفات في الواجهة الرسومية وطرفية مصغرة.

---

## `src/components/modules/IODevices.tsx`

1. **What:** Laptop port row; connect/disconnect devices.
2. **Connections:** `ioDevices`, `connectDevice`, `disconnectDevice`, `addTerminalLine`, `setModule`. `PORTS` UI array must align with store device ids (`hdmi-1`, `usb-a-1`, …).
3. **Functions:** `PortShape` SVG switch on port geometry; `handleToggle` calls connect/disconnect and logs to terminal.
4. **Logic:** `connectDevice` in **store** also writes a node under `/dev`—links **device manager** to **VFS** like Unix device files.
5. **State:** Local `hovered`, `selected` for interaction polish.
6. **UI:** Chassis gradient, glowing connected ports, detail panel.
7. **Why:** Teaching **I/O ports** as physical metaphors; persistence means connected devices survive refresh.

**عربي:** الربط يحدّث المخزن وقد يضيف ملفًا تحت `/dev`.

---

## `src/components/modules/Terminal.tsx` (command dispatcher — detailed)

1. **What:** Draggable terminal window; parses commands; mutates FS + logs output.
2. **Connections:** Many store fields/actions; `useOSStore.getState().processes` inside `ps` to read latest without subscribing.
3. **Key functions:**
   - **`prompt()`:** Builds `student@eduos:path$` with shortened home-style path for display.
   - **`getNodeAtPath` / `getCurrentChildren` / `resolvePath`:** Mirror store FS navigation locally (duplication for self-contained terminal—**tradeoff**: easier to read one file, but if FS rules change, must update both).
   - **`runCommand`:** Splits `trimmed` into `cmd` + `args`; `switch(cmd)` handles each command; always logs prompt lines via `addTerminalLine`.
   - **`handleKeyDown`:** Enter runs command; ArrowUp/Down walk `cmdHistory`; Ctrl+L clears.
4. **Line-style logic examples:**
   - **`cd`:** Resolves path; requires target node to be directory-like object without `content` field (heuristic).
   - **`rm` vs `rmdir`:** Checks type and for `rmdir` ensures empty children.
   - **`ps`:** Reads live processes from store and prints abbreviated table.
5. **State:** Local drag state, input, cmd history index; global for FS + history lines.
6. **UI:** `TerminalLine` helper colorizes errors / prompts / banners.
7. **Why:** A big `switch` is easiest for **students to extend** with new `case` commands—clear control flow vs parser combinator library.

**عربي:** الطرفية مجرد `switch` على الأوامر؛ تكرار مساعدي المسار مقابل سهولة القراءة.

---

## Cross-topic answers (exam-style) | أسئلة شاملة

### How are processes created?

**English:** Primarily in **`Dock.handleAppClick`** via `addProcess({...})`. The store assigns `id`, `arrivalTime`, `startTime`. Students can also think of **Process Manager** as killing processes (`removeProcess`) but not creating them from scratch in UI.

**العربية:** الإنشاء من الـ Dock عند فتح تطبيق؛ المعرف والأزمنة يُولَّد في `addProcess`.

### How does memory visualization work?

**English:** **Numeric truth** = sum of `memoryMB`. **Pictures** = stack rows from process list + filtered `HEAP_BLOCKS` + SVG ring using `usedPct`.

**العربية:** الأرقام من العمليات؛ الرسوم توضيحية.

### How is the file system implemented?

**English:** Nested `Record<string, FileNode>` with `children` maps; navigation by path walk. Mutations go through store actions so Terminal and FileManager stay consistent.

**العربية:** شجرة كائنات؛ التعديل عبر دوال المخزن فقط.

### How do terminal commands work?

**English:** Parse → `switch` → call store + `addTerminalLine` for stdout/stderr style text.

**العربية:** تحليل ثم `switch` ثم دوال المخزن.

### How does persistence work?

**English:** `persist` middleware + `partialize` + key `eduos-state` in `localStorage`. Not everything is saved—design choice for UX (fresh boot screen) vs data retention (FS, processes, etc.).

**العربية:** جزء من الحالة يُحفظ محليًا؛ الشاشة الابتدائية تبقى `boot` في الكود.

---

## Why React + Zustand + Framer for this course project

- **React:** Component boundaries match OS subsystems (screens/modules).
- **Zustand:** Small mental model; `persist` one line to save lab progress.
- **Framer Motion:** Makes the simulator feel “alive” for demos without teaching animation frameworks separately.

**عربي:** React لتقسيم الواجهة، Zustand لبساطة الحالة، Framer للحركة في العروض التعليمية.

---

_End of lecture guide — نهاية دليل المحاضرة_
