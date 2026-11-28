# Gate 1 — Home / Photo Workspace Implementation

**Date:** 28 November 2026  
**Branch:** `feat/g1-home-photo-first-ux`  
**Status:** Implemented on branch; awaiting CI evidence.

## Implemented in this change

- The real entry screen now opens directly in the Photo Studio instead of the assistant workspace.
- Removed the public brand lockup from the work header.
- Removed the bottom navigation dock; secondary destinations remain in the compact drawer.
- Added a compact "Explore services" action that opens the existing drawer.
- Applied a light workspace surface with a quiet dotted texture.
- Removed the three unrelated Unsplash vehicle images from the empty state. They were not a valid same-vehicle before/after demonstration.
- Preserved the existing real image intake, local background-removal pipeline, IndexedDB original/derivative persistence, review/approval and download flow.

## Supplied visual assets review

The currently accessible project/library assets were inspected. They include generated UI comparison mockups and two unrelated interface images, but no verified matching raw vehicle pair representing the same car before and after background removal. Therefore this change does **not** mislabel a mockup or unrelated vehicle photographs as a processed before/after sample. The existing real comparison component remains available after a user imports and processes a photo.

To complete the preloaded hero sample, the matching source and processed vehicle images must be present as accessible project assets. Once available, they can be added as static optimized files and loaded without running a model on each visit.

## Service explorer

The Explore services action now opens a small catalogue. Vehicle Photo Studio is the only service presented as available; Ad Studio and Dealers & Inventory are explicitly marked as not connected. The existing limited assistant can be opened separately.

## Not claimed as connected

- Google sign-in / OAuth.
- Cloud account storage or cross-device sync.
- WhatsApp or Google Workspace connectors.
- AI video or voice providers.
- Automatic plate detection or automatic glass retouching.

These remain gated by credentials, provider review, security and acceptance tests.

## Acceptance checks

- Default route opens the Photo Studio.
- No public brand lockup or bottom navigation is rendered.
- No unrelated stock photos are represented as a before/after pair.
- Existing upload, local processing, original preservation, review and download behavior remains in place.
- TypeScript, test suite and production build must pass in CI before merge.
