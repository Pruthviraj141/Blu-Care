# BluCare+ Animation, UI & Theme Architecture Guide

A complete, reusable technical reference of every animation, library, CSS pattern, and UI craft decision used in **BluCare+**. You can copy these patterns directly into any React + Vite + Tailwind CSS project.

---

## 1. Libraries & Sources Used

| Tool / Library | Package / Source | Purpose in BluCare+ |
| :--- | :--- | :--- |
| **Motion** | `motion/react` ([motion.dev](https://motion.dev)) | Blur-fade-slide text & message entrances, spring drawers, layout pills, toasts |
| **React Bits (`BlurText`)** | `src/components/reactbits/BlurText.jsx` ([reactbits.dev](https://reactbits.dev)) | Word-by-word blur-to-sharp entrance animation (`"Doctor-Guided Health Check & Advice"`) |
| **GSAP + ScrollTrigger + SplitText** | `gsap`, `@gsap/react` ([gsap.com](https://gsap.com)) | Home page hero typography reveals, scroll-triggered section entrances, parallax |
| **assistant-ui** | `@assistant-ui/react` ([github.com/assistant-ui/assistant-ui](https://github.com/assistant-ui/assistant-ui)) | Production AI chat primitives & threading patterns |
| **Lucide React** | `lucide-react` ([lucide.dev](https://lucide.dev)) | Clean, consistent medical & navigation icons |
| **Linear / Vercel Button Craft** | Custom CSS (`.tactile-btn`) | Hairline borders + top-edge inset highlights (anti-AI-slop tactile buttons) |
| **View Transitions API** | Native Browser API + `react-dom` `flushSync` | Pixel-accurate radial circular theme switch from tap coordinates |

---

## 2. How the Chat Welcome & Message Animations Work

### A. `BlurText` Component (`motion/react`)
Used on `"Doctor-Guided Health Check & Advice"` and modeled after [React Bits BlurText](https://reactbits.dev/text-animations/blur-text):
- Splits text into `words` (or `chars`).
- Each word animates independently with a staggered delay (`delay={65}` ms per word, `stepDuration={0.55}` s):
  - **Initial:** `filter: blur(10px)`, `opacity: 0`, `y: 18px`
  - **Animate:** `filter: blur(0px)`, `opacity: 1`, `y: 0`
  - **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (smooth expo-out deceleration)

### B. Matching Blur-Fade-Slide on All Chat Objects
Every element on the chat page uses the exact same curve so the whole screen feels unified:
```jsx
<motion.div
  initial={{ filter: 'blur(10px)', opacity: 0, y: 18 }}
  animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
  transition={{
    duration: 0.85,
    delay: 0.05 + idx * 0.09,
    ease: [0.22, 1, 0.36, 1],
  }}
>
  {children}
</motion.div>
```
- **Re-triggering on New/Previous Chats:** Wrapping the welcome screen and the message stream in a container with `key={currentSession?.id || sessionId || 'new'}` forces React to replay the staggered entrance cleanly whenever you switch or open a conversation.
- **Cascading Previous Chats:** `ChatMessage` accepts `index` and applies `delay: Math.min(index * 0.055, 0.35)` so previous chats cascade smoothly instead of popping in all at once.

### C. ChatGPT-Style Word-by-Word Streaming (`StreamingMessage.jsx`)
When a reply returns from the FastAPI backend:
1. `rawText.split(/(\s+)/)` splits the text while preserving spaces/newlines.
2. A `26ms` `setInterval` advances 2 tokens per tick into `streamingText`, rendered by `StreamingMessage` with a subtle pulsing cursor.
3. Once complete, the final message commits cleanly to state and `localStorage`.

---

## 3. Pixel-Accurate Radial Theme Transition (`TopHeader.jsx` & `Navbar.jsx`)

Uses the native **View Transitions API** (`document.startViewTransition`) + `flushSync`:

```js
const toggleTheme = (e) => {
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTheme(nextTheme);
    return;
  }

  const rect = e?.currentTarget?.getBoundingClientRect?.();
  const x = e?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
  const y = e?.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  document.documentElement.classList.add('theme-transitioning');

  const transition = document.startViewTransition(() => {
    flushSync(() => {
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('blucare_theme', nextTheme);
      setTheme(nextTheme);
    });
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 1050, easing: 'cubic-bezier(0.25, 1, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  });

  transition.finished.finally(() => {
    document.documentElement.classList.remove('theme-transitioning');
  });
};
```

**Why `html.theme-transitioning` is critical:** Disabling `transition: none !important;` on all child elements while the View Transition runs prevents CSS `transition-colors` from fighting the GPU snapshot, eliminating lag on mobile.

---

## 4. Non-AI-Slop Button Craft & Matte-Black Medical Palette

### Tactile Hairline Button (`.tactile-btn`)
Inspired by Linear & Vercel — uses a 1px hairline border + top-edge `inset` highlight + subtle vertical gradient:
```css
.tactile-btn {
  background: linear-gradient(180deg, #118A96 0%, #0C6B74 100%);
  color: #FFFFFF;
  border: 1px solid rgba(10, 92, 100, 0.45);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.28), 0 1px 3px 0 rgba(12, 107, 116, 0.28);
}

[data-theme="dark"] .tactile-btn {
  background: linear-gradient(180deg, #2D8E85 0%, #216E67 100%);
  color: #F4F7F7;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.18), 0 1px 3px 0 rgba(0, 0, 0, 0.45);
}
```

### Matte-Black Clinical Tokens (`[data-theme="dark"] .workspace-root`)
- **Base (`--bg-app`):** `#0D0D0F` (Matte obsidian — avoids pure `#000000` OLED smearing)
- **Elevated Surface (`--bg-surface`):** `#18181B`
- **Primary Text (`--text-primary`):** `#F2F5F7` (Anti-glare off-white, >14:1 contrast)
- **Secondary Text (`--text-secondary`):** `#C2CBD3` (Legible cool slate)
- **Clinical Accent (`--clinical-teal`):** `#3CAEA3` (Restrained sage-teal)

---

## 5. Mobile-First & Keyboard-Safe Patterns
- `h-dvh` + `interactive-widget=resizes-content` in `index.html` prevents Android keyboard gaps.
- `text-base sm:text-sm` (16px on mobile) on `<textarea>` prevents iOS Safari auto-zoom on focus.
- `window.visualViewport` resize listener auto-scrolls the chat stream when the mobile keyboard opens.
- `force3D: true` on GSAP animations (animating only `transform` and `opacity`, avoiding `filter: drop-shadow` on 40+ split-text characters) keeps home-page scroll animations at 60fps on mobile.
