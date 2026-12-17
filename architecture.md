# Keepsake architecture and design

## Product architecture
The initialized React 19 + Vite + Tailwind client renders a responsive SPA via Wouter at `/`. Build a client-side interactive demonstration using React state and local sample data. Server and MySQL are available in the starter, but this prototype does not claim account-backed persistence, uploads, invitations, or scheduled reveals. Keep implementation in focused source files and use the existing Lucide icon package.

## Design direction
Candidate aesthetics: archival editorial keepsake (0.072), botanical modern heirloom (0.061), quiet gallery minimalism (0.083). Chosen: archival editorial keepsake.

**Design Movement:** Contemporary heirloom editorial inspired by printed family albums and considered independent magazines.
**Core Principles:** Human before social; calm clarity; tactile but restrained detail; usable at every size.
**Color Philosophy:** Warm ivory and cream feel like archival paper; deep forest green gives trust and intimacy; sage softens structure; champagne gold marks small celebratory moments; charcoal anchors text.
**Layout Paradigm:** Wide editorial composition with offset columns, horizontal photographic sequences, and generous breathing room rather than an admin dashboard grid.
**Signature Elements:** Fine looping memory string with tiny warm lights; clipped instant-photo frames; stamped month labels and delicate gold rules.
**Interaction Philosophy:** Select, reveal, and filter with clear state changes and quiet feedback; focus on moments, not gamification.
**Animation:** Short eased fades/slides for reveal, gentle light shimmer and image lift on hover; respect reduced motion and avoid constant movement.
**Typography System:** Editorial serif (Georgia fallback) for hero/display; system sans for interface. Large generous headlines, restrained labels and readable body copy.
**Brand Essence:** A shared digital heirloom for people who want their moments to stay close; warm, thoughtful, enduring.
**Brand Voice:** Intimate, clear, never saccharine. “A year, held close.” “Gather the moments you’ll return to.”
**Wordmark & Logo:** Refined KEEPSAKE serif wordmark with a tiny four-point star/luminescent keepsake mark.
**Signature Brand Color:** Forest green `#193B2F`.

## Platform constraints
This is a prototype in the managed preview environment. No custom auth, database schema, image upload flow, scheduled jobs, 3D renderer, or real invitation backend is implied. Use publicly available lifestyle photos already copied into `public/images`; keep user-facing navigation and prototype flows responsive.
