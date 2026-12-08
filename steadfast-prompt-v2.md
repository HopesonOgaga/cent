Build a complete, scroll-driven, immersive landing page for a personal finance app, INCLUDING a modern header and footer. It must feel premium, modern fintech / crypto-grade: think the clean confidence of rollups.com and the cinematic scroll-driven 3D world of igloo.inc. It must NOT feel like a plain template. Every animation must work on MOBILE as well as desktop (client requirement).

## Stack
- React + TypeScript (.tsx), strict mode, no `any`. Tailwind CSS.
- GSAP + ScrollTrigger, using @gsap/react `useGSAP` for setup/cleanup. Use `gsap.matchMedia()` to tune values per breakpoint, NOT to switch animations off on mobile.
- Three.js via @react-three/fiber + @react-three/drei for the 3D star field.
- Lenis smooth scrolling synced to ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker`). Enable touch-friendly settings (`syncTouch: true`, sensible `touchMultiplier`) so scroll animations stay smooth on phones. Use `ScrollTrigger.config({ ignoreMobileResize: true })` so the mobile address bar doesn't break pins.
- One component per section. Assemble them in `Landing.tsx` with `<Header />` at the top and `<Footer />` at the bottom.
- Put all copy (headlines, features, stats, nav links, footer links, FAQ) in a typed `content.ts`.
- Typed hooks/utils: `useScrollProgress.ts`, `useAutoplayVideo.ts`, `splitText.ts`, `useLenis.ts`.

## Product & audience
Steadfast is a personal finance app: budgeting, saving, simple money tracking, bill reminders and secure transfers. It serves two audiences:
1. Older adults: they want clarity, safety, large readable text, and the reassurance that a real person can help.
2. First-timers managing money digitally: they want to feel guided, not judged.

Brand idea: the black horse stands for strength, steadiness, loyalty and trust. The tone is warm, plain-spoken and confident, with short sentences. The look should feel high-tech and premium (crypto-grade polish), but the WORDS stay plain: no jargon, no hype, no lorem ipsum.

## Colour palette (strict)
- `#FFFFFF` white: main background
- `#F7F3EA` milk: alternate section backgrounds, cards, header glass tint, footer
- `#0E0E0C` ink: ALL text, lines, icons and primary buttons. Also used as the background of media frames and ONE "night" chapter, so the black-horse photos (shot on pure black) sit inside dark rounded windows instead of floating on white.
- Opacity variants are allowed. Body text must be full-opacity ink (AAA contrast). No other hues.

## Typography
- Display: a modern grotesk ("Inter Tight" or "Clash Display"), very large (clamp up to ~11vw), tight tracking, for headlines.
- Body/UI: "Atkinson Hyperlegible". Minimum 18px (20px preferred), line-height 1.6, max ~65 characters per line.
- Numbers, labels, tickers: a monospace ("Geist Mono" or "JetBrains Mono"), uppercase with letter-spacing for small labels only. This gives the fintech feel.
- Split headlines into lines/words with a small typed helper. Keep the real text accessible (aria-label on headings, sr-only copy on paragraphs, aria-hidden on split spans).

## Signature effect: 3D star field on scroll (desktop AND mobile)
- One persistent, fixed, full-screen R3F `<Canvas>` behind all content (pointer-events none, z-index below text).
- A deep 3D star field: instanced points at varying depths, soft round sprites, gentle twinkle.
- Scroll drives the camera. As the user scrolls, the camera flies forward through the stars (z-dolly from scroll progress) with a slight drift and rotation. On a fast scroll, stars stretch into short streaks (velocity-based, from Lenis velocity), then settle.
- Colour by chapter. On white/milk sections the stars are fine ink-graphite specks at low opacity, subtle and never behind body text at a strength that hurts contrast. In the night chapter the scene background fades to ink and the stars turn milk-white and brighter. Lerp the colours smoothly with scroll.
- Mobile: same effect with fewer stars (~1,200 vs ~4,000 on desktop), DPR capped at 1.5, no post-processing. It must still visibly move with scroll.
- Performance: `frameloop="always"`, but pause when the tab is hidden. Use one geometry and one material, and update positions in a shader or a single buffer, not per-star React objects. Lazy-load the canvas after first paint.

## HEADER (modern, not plain)
- A floating glass pill nav, centred, with a 16px gap from the top: milk background at 70% opacity, `backdrop-blur`, hairline ink/10 border, soft shadow.
- Left: wordmark "Steadfast" with a small minimal horse-head monogram (simple SVG line mark). Centre: links (How it works, Security, Pricing, Help). Right: "Log in" text link and a "Get started" ink pill button.
- On scroll down it hides (slides up); on scroll up it reappears. After the hero it shrinks slightly and gets more opaque.
- Active-section indicator: a small ink dot slides under the current nav link as you scroll (via ScrollTrigger).
- Mobile: a compact pill with logo and an animated hamburger (two lines morph into an X). It opens a full-screen milk menu with large staggered links (mask slide-up), the support phone number, and a "Get started" button. Lock scroll while it is open (stop Lenis), trap focus, close on Escape.
- Include a skip link ("Skip to content") as the first focusable element.

## Sections (scroll story)

1. HERO: "Money, held steady."
   - White background, stars faintly visible. A huge headline revealed line-by-line (mask slide-up). A one-line subheading. A primary ink button ("Get started — it's free") and a secondary link ("See how it works").
   - Right / below: `horse3.jpg` inside a tall rounded ink window. It starts at scale 1.15 and dark, and emerges to full brightness over ~2.5s. Floating around it: 2–3 glass "app UI" chips in milk glass (e.g. "Bills paid ✓", "Saved this month $214", "Fraud check: all clear") that bob gently and parallax at different speeds.
   - On scroll, the window scales toward the viewer and the text drifts up and fades. Show a "Scroll to explore" mono label with an animated line.

2. TICKER STRIP
   - A full-width, infinitely scrolling mono marquee on milk with plain-language trust facts separated by small stars: "Bank-level encryption ✦ Real people on the phone ✦ No hidden fees ✦ Free to start ✦". Its speed responds to scroll velocity, and its direction flips when you scroll up.

3. REASSURANCE: "You're not alone" (video)
   - `horsevid.mp4` AUTOPLAYS (muted, loop, playsInline) on all devices.
   - Scroll-IN effect: the video starts as a rounded card (inset ~8%, radius 32px) and expands to full-bleed as the section reaches the top.
   - Scroll-OUT effect: as you scroll past, it scales down to ~0.85, the corners round back to 32px, it dims slightly and parallaxes up. It should feel like it is "zooming away" into the page.
   - Overlay message, revealed word-by-word (opacity 15% → 100% on scroll): the herd metaphor. You never manage your money alone; help is always close. Put the text on a milk glass panel so contrast stays AAA over the video.
   - A visible Pause/Play button (WCAG 2.2.2). A user's pause is remembered and never overridden.

4. STRENGTH: "Built strong, kept safe" (night chapter)
   - The page background transitions from white to ink as you enter. The stars turn milk-white and brighten (this is the 3D canvas chapter change).
   - `horse.jpg` (rearing over fire) with gentle parallax and a soft breathing glow over the fire.
   - Three security cards in dark glass (ink/60 + blur, milk text, hairline borders) with line icons (lucide-react): bank-level encryption, fraud alerts, real human support by phone. Each has a plain one-line explanation. The cards tilt subtly toward the pointer on desktop; on mobile they reveal with a staggered rise.
   - Three stat counters in mono that count up in view (invented placeholders: members helped, average saved in year one, support wait time). Mark them clearly in content.ts as placeholders to replace.
   - On exit, the background transitions back to white.

5. SIMPLE BY DESIGN: feature tour, 5 steps
   - Desktop: pin the section and move a horizontal track as you scroll vertically.
   - Mobile: NOT a plain stack. Use pinned "stacking cards": each card sticks and the next slides up over it, while the previous one scales down slightly and darkens. Scroll-driven on both.
   - Panels are numbered 01–05. Each pairs an image (`horseb.jpg`, `horse1.jpg` graded, crops of `horse3.jpg`) inside an ink window with ONE feature: "See where your money goes", "Bill reminders before they're due", "Save without thinking", "Large text & easy mode", "Learn as you go".
   - Add a small mock phone-UI snippet per panel (built in HTML/CSS, not images), e.g. a spending ring, a bill reminder notification, a savings progress bar, a text-size toggle, a lesson card. This sells the fintech feel.
   - Image clip-path reveal (inset 100% → 0%) plus inner parallax. A progress bar and a "Step 2 of 5" indicator on both desktop and mobile.
   - `horse1.jpg` has a RED background. Grade it to grayscale (filter: grayscale(1) contrast(1.1)) so it fits the monochrome palette.

6. FREEDOM: "Room to run" (video)
   - `horsevid1.mp4` autoplays and is revealed through an expanding clip-path circle (8% → full screen) while pinned. This works on mobile too, with a shorter pin.
   - The headline splits apart: the left half slides left and the right half slides right as the circle opens.
   - Scroll-out: as the section leaves, the video shrinks back into a rounded card and slides up with a slight blur.
   - Message: financial freedom at any age, whether you're starting out or enjoying retirement.
   - Pause/Play button.

7. TWO PATHS: audience split
   - Two cards on milk: "New to managing money?" and "Prefer things simple and clear?" Each has 3 benefit lines and its own button. A soft glow border follows the cursor on desktop; the cards lift on hover/focus. On mobile they reveal with a scroll-linked rise and scale.

8. FAQ: plain answers
   - An accordion with 5 questions (Is my money safe? Can I talk to a real person? Is it really free? What if I'm not good with technology? Can my family help me?). Smooth height animation, keyboard accessible, `aria-expanded`.

9. CLOSING CTA
   - Milk background with the stars drifting. A huge statement headline, one line of support copy, a large ink button (min 56px tall, milk text) and "Talk to a real person" with a phone icon and the number.

## FOOTER (modern, not plain)
- Ink background, milk text. The stars continue faintly into it.
- Top row: a newsletter / "Get money tips by email" input with an inline ink-on-milk submit button and a visible label (not placeholder-only).
- Middle: 4 link columns (Product, Help, Company, Legal), the support phone number and hours, social icons (lucide-react), and app store badges as styled buttons.
- Bottom: a GIANT "Steadfast" wordmark spanning the full width. It reveals letter-by-letter as the footer scrolls into view (mask slide-up), with a subtle parallax.
- Last line: © year, "Back to top" button (smooth scroll via Lenis), and regulatory disclaimer placeholder text.

## Video rules (all videos)
- `autoPlay muted loop playsInline preload="metadata"`, with a poster frame. Call `.play()` again when entering the viewport (IntersectionObserver) and pause when off-screen to save battery.
- Every video has a visible Pause/Play button (min 48×48px, labelled).
- Scroll-in expand and scroll-out shrink effects, as described per section, on desktop AND mobile.
- Call `ScrollTrigger.refresh()` after video metadata loads.

## Interaction & accessibility
- Native cursor. Subtle hovers. Easing: `power3.out` / `expo.out`. Calm and premium, nothing bouncy.
- All buttons/links: min 48×48px, visible ink focus ring with `outline-offset`, keyboard reachable.
- If JS fails, all content is visible. Set the hidden start states in JS, never in CSS.
- `prefers-reduced-motion: reduce` is the ONLY case where motion is turned off: freeze the star field (static), disable pins, scrub and parallax, and use simple fades. Videos show the poster with a play button. This is an accessibility requirement and does not conflict with the client's "animations on mobile" requirement. Normal mobile users get the full experience.
- Semantic HTML: header/nav/main/footer landmarks, one h1, correct h2/h3 order, sections with `aria-labelledby`, alt text on every image.

## Responsive & performance
- Mobile is a first-class experience: every section has a designed mobile animation (stacking cards, shorter pins, circle reveal, video expand/shrink, star flight).
- Use `100svh`/`100dvh`. Test at 375px, 768px, 1280px and 1920px.
- Lazy-load below-the-fold images and the 3D canvas. Target 60fps on mid-range phones; cap DPR.
- Clean up everything (GSAP context, Lenis, R3F) on unmount. No TypeScript errors in strict mode.

## Assets (in /public/media/)
- `horse3.jpg`: black horse head emerging from black, amber eye (hero)
- `horse.jpg`: black horse rearing over a low fire with smoke (strength)
- `horse1.jpg`: horse head on a RED background (grade to grayscale)
- `horseb.jpg`: horse chest and mane, rim-lit on black
- `horsevid.mp4`: herd galloping at dawn across a plain, 15s, 1280×720
- `horsevid1.mp4`: top-down drone shot of horses running over wet grass, 19s, 1280×720
- Posters: `horsevid-poster.jpg`, `horsevid1-poster.jpg`

## Deliverables
- `Header.tsx`, `Footer.tsx`, all section components, `StarField.tsx` (R3F), `Landing.tsx`, `content.ts`.
- Hooks/utils: `useLenis.ts`, `useScrollProgress.ts` (shared scroll progress and velocity for the 3D scene), `useAutoplayVideo.ts`, `splitText.ts`.
- `tailwind.config.ts` extended with the 3 colours (white, milk, ink) and 3 fonts.
- A short npm install list.
