# Template Development Guide

## Adding a New Reusable Template

1. Open `frontend/src/data/templates.ts`.
2. Append a new entry to `VIDEO_TEMPLATES`:

```ts
{
  id: 'my-custom-template',
  name: 'My Custom Explainer',
  category: 'Networking',
  description: 'Short description shown in the Templates drawer.',
  theme: 'cloud',
  accent: '#38bdf8',
  defaultDuration: 30,
  icon: '🛰️',
  scenes: [
    mkScene({
      id: 'm1',
      badge: 'NETWORK',
      title: 'Opening Hook',
      visualType: 'title',
      startTime: 0,
      duration: 6,
      object3d: 'network-sphere',
    }),
    // ...more scenes
  ],
}
```

## Adding a New Deterministic Visual Component

1. Create a React component in `remotion/src/components/MyVisual.tsx`.
2. **Rules for deterministic rendering**:
   - Drive every animation strictly from `useCurrentFrame()` and `useVideoConfig()`.
   - Use `spring()`, `interpolate()`, or `gsapEase()` from `../lib/timing`.
   - Never use `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, or `Math.random()`.
3. Add the new visual key to `SceneVisualType` in `remotion/src/types.ts`.
4. Add a `case 'my-visual':` branch in `remotion/src/compositions/StudioVideo.tsx`.
5. Add `'my-visual'` to `VISUAL_TYPES` in `frontend/src/components/Inspector.tsx`.
6. Verify with `cd remotion && npx tsc --noEmit` and `cd frontend && npm run build`.
