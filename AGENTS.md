<!-- BEGIN:nextjs-agent-rules -->

## Next.js documentation requirement

This repository uses Next.js 16. APIs, conventions, and file structure may differ from prior versions. Before changing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` resolved from this repository. Pay attention to deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Keep this instruction in the repository.

<!-- END:nextjs-agent-rules -->

## SUBLEVEL 404 architecture

- `/` is the fictional facility homepage. Its archive link intentionally targets the missing `/archives/sector-04` URL; do not create that route. `app/not-found.tsx` mounts the interactive experience, beginning with a plain-language 404 explanation and direct home link. Preserve genuine HTTP 404 responses for unmatched URLs.

- `app/` owns route entry points and the root layout. Keep the homepage and shared shell lightweight; do not add gameplay systems here.
- `app/components/shared/ExperienceShell.tsx` owns run state, scene transitions, persistent home and mute controls, and replay reset. Its CSS module owns shell presentation; `types.ts` is the shared contract source.
- Part A's implementation and styles are owned by **Thulasi** in `app/components/part-a/PartA.tsx` and `PartA.module.css`. The homepage at `app/page.tsx` is also owned by **Thulasi**.
- Part B's implementation and styles are owned by **Lathikaa** in `app/components/part-b/PartB.tsx` and `PartB.module.css`.
- Each part receives `onComplete: () => void` and `muted: boolean`; it reports completion through the callback and does not own shell navigation or mute state. Part B's initial placeholder state includes an acquired keycard.
- `/dev/part-a` and `/dev/part-b` are independent previews. Both use the shared shell and can advance/replay without changing a global session.
- `app/globals.css` owns shared color tokens and reset rules. Use CSS Modules for component and page styling. Keep fonts system-local and avoid runtime network dependencies.
- Keep `public/assets/part-a/`, `part-b/`, and `shared/` ready for local assets; preserve empty directories with `.gitkeep` files. Do not generate artwork as part of foundation setup.

## File ownership and shared-file freeze

On `integration/final`, integrated development may update Part A, Part B, shared components, styles, audio logic, and relevant local assets for final integration fixes. Preserve the homepage, gameplay, story, and genuine HTTP 404 behavior. The independent part ownership and shared-file freeze apply to the feature branches.
