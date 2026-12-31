# Jagath Krishnan

This edition is self-contained. For the interactive portrait use Node.js 24 and run `node server.cjs` from this directory. The preview binds to http://127.0.0.1:5175/. No installation step or API key is required.

Opening index.html directly provides a static fallback if the browser restricts pixel sampling. To set an absolute social preview URL for a hosted Node instance, set SITE_URL to the full public site root including the trailing slash. On static hosting use an absolute URL for assets/share.jpg in the og:image tag.

## Explore

Open a cover to read the case study. Choose a stage in Architecture to see what it does. The left and right arrow keys move between projects while the reader is open. Press Escape to return to the gallery.

Switch to Index for the compact list, or swipe through the covers on a phone. The internship section shows IIT Delhi and TVS. The tech stack lists skills and tools with links to three case studies.

The Timeline view uses repository creation dates. The Experience section and résumé use the July 2026 résumé supplied by Jagath. The published contact details use the email address chosen for this site. The name in script is a decorative typesetting treatment.

## Motion

Hold the portrait on the first slide to view its particles. Use the arrows, swipe horizontally or press the Left and Right keys to change the cover photograph. Cover photos transition in three panels. Drag the achievement cards horizontally or use the arrows to browse them. The cover and sculptures start still when the device requests reduced motion.

## Editing

- index.html contains the profile, two archive links, skills, contact links and the privacy policy.
- content.js contains four featured project descriptions and journal entries based on the public GitHub repositories. They are a curated snapshot, not a live feed.
- studio.js handles transitions, gallery, case studies and clipboard. studio.css contains typography, layout and reduced-motion styles.
- The opening, press-and-hold effect and profile use the illustrated profile in assets/side-profile.png. It approximates the side view from photo references. The original portraits are excluded from the site and ZIP.

- edition.js handles the sampled particle portrait, clock and link motion.
- All three résumé links download the original `jagathkrishnan_resume_final.docx`. Its contact details are preserved separately from the site's email links.

## Illustration

Saved as assets/side-profile.png using the built-in image generation tool. Text prompt used for the silhouette

> Create a personalized photographic silhouette based very specifically on the same young man shown in the three supplied portrait references. He wants a plausible approximation of himself in side view for his portfolio masthead. Use the front outdoor portrait as main reference for his head proportions and hair, the candid laughing three-quarter view for cheek fullness, forehead, short chin beard, glasses, hair, nose and collar shape, the selfie for hair texture and the rectangular glasses. Turn him to an exact 90 degree left-facing profile with lips resting closed, gaze forward, chin level, relaxed, not smiling. Do not reproduce any of the original poses or backgrounds. Preserve HIS natural proportions, natural fullness from the cheek to the rounded jaw, small amount of unshaven stubble below the chin, his naturally rounded nose, lip contour, his short straight-ish thick hair brushed across the top of the head with uneven natural loose wisps falling towards the forehead, tidier shorter sides, slim rectangular eyeglasses and the open collar of his casual shirt. Keep the natural shape of his neck and sloped shoulders. Avoid a model's sharp jawline, high pompadour, dramatic curls, hood, suit or high collar. 
> Style: dramatic backlit black silhouette on an absolutely plain pure white studio background. Ultra dark and anonymous, only the OUTER outline must read. Face, temples, eyes, ears, and shirt all in opaque near-total black shadow, NO visible facial details or recognizable skin. Thin white negative spaces at the glasses bridge and through the rim where they extend past his profile, restrained hair strand detail along the silhouette edge, a subtle edge texture of his short chin beard. Impeccable natural photographic quality like a high-end fashion campaign. No cartoon. No text. 
> Composition: square image, a single bust facing LEFT. Show his entire head with the highest hair about 8% down from the top edge. Tip of nose about 23% from the left edge of the image and back of head about 76% from left. Bottom of his chin about 60 percent down the frame. His upper chest and shoulders extend off the bottom edge. Keep the surrounding field pure white with no vignetting or shading for website multiply compositing. No border, no logos.

## Photography

Photographs are included under the [Unsplash license](https://unsplash.com/license).

- gallery.jpg — [Barney Goodman](https://unsplash.com/photos/long-concrete-walkway-with-windows-and-a-distant-person-LpR5I1Iydys)
- structure.jpg — [Sébastien Lavalaye](https://unsplash.com/photos/abstract-architectural-detail-with-repeating-curved-shapes-WSvuTQGg6sg)
- exposure.jpg — [Liana S](https://unsplash.com/photos/blurred-double-exposure-of-reaching-person-2sD3klyCbBw)
- stair.jpg — [Edmundo Oliver](https://unsplash.com/photos/black-and-white-industrial-staircase-against-textured-wall-PdCSadL_sGQ)
- passage.jpg — [Kristina Latypova](https://unsplash.com/photos/a-person-sits-at-the-top-of-outdoor-stairs-mFXXhNwRzCU)
- lake.jpg — [Kevin Lien](https://unsplash.com/photos/man-in-black-jacket-standing-on-the-edge-of-a-mountain-ejqaPfsvmxo)

Caveat, Anton, Instrument Serif and DM Sans are distributed with their licenses in assets.
