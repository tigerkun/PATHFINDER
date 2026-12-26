# Pathfinder design reference review

## Direction

Pathfinder uses a blueprint-inspired career workspace. The landing page tells the career journey through an original spatial diagram. Product screens retain readable, compact surfaces and use blue for navigation, progress and evidence hierarchy. Motion is brief, optional and never required to complete a task.

## References and decisions

| Reference | What we inspected | Pathfinder application |
| --- | --- | --- |
| [GSAP](https://github.com/greensock/GSAP) | Timeline and plugin-based animation, including scroll orchestration. Its standard license is linked in the repository. | Use coordinated timing on the landing illustration. No GSAP dependency was added for these simple effects. Reassess for a dedicated long-form story. |
| [animate.css](https://github.com/animate-css/animate.css) | Reusable CSS animation classes and reduced-motion support. | Use small local entrance animations and the existing reduced-motion rules. Avoid global animation classes on controls. |
| [tsParticles](https://github.com/tsparticles/tsparticles) and [particles.js](https://github.com/VincentGarreau/particles.js) | Configurable canvas particle scenes. tsParticles documents modular loading. | Retain the existing capped background renderer. A second canvas would compete with content and increase rendering work. |
| [Awesome Web Animation](https://github.com/sergey-pimenov/awesome-web-animation) | A directory of CSS, SVG, canvas and animation tools including Motion and Lottie. | Choose CSS and SVG for the diagram. Reserve runtime-based animation for interactions that need it. |
| [Award Winning Website](https://github.com/adrianhajdin/award-winning-website) | Scroll storytelling, clipped shapes and hover depth. | Apply visual sequencing to the landing page and restrained depth to module icons. Keep forms and results directly usable. |
| [website_designs](https://github.com/chrislemke/website_designs) | The 3D Immersive, Blueprint Technical and Bauhaus guides illustrate depth, grids and geometric hierarchy. | Use a blue grid scene, connected tiles, numbered modules and clear dividers. The illustration is original. |
| [design-inspiration](https://github.com/emmabostian/design-inspiration) | Reference links for typography, patterns and visual assets. | Keep locally served fonts and the existing palette. Use a subtle grid in shared headers. |
| [347 design inspiration sites](https://github.com/noahelhadedy/347-design-inspiration-sites) | A directory of galleries and product-design references. | Use consistent hierarchy and scan-friendly section layouts across the dashboard, job results and learning tracks. |
| [AW 2025 Portfolio](https://github.com/AntoineW/AW-2025-Portfolio) | Astro portfolio with GSAP and Lenis, published under CC BY-NC 4.0. | Adopt the principle of a dominant visual composition. No portfolio assets or code were copied. |
| [8B templates](https://8b.com/templates/design-md/) | Templates document tokens, layout and motion in DESIGN.md files. | Record decisions here and reuse the existing Swiss tokens. No template was imported. |

## Boundaries

The illustration is decorative and all actions remain available as ordinary links. Motion respects the operating-system reduced-motion setting. Print views retain their specialized styling. The application continues to use its existing motion and background infrastructure. No external design documents were modified.
