# Design and performance direction

## Product character
R-Alpha Education should feel like a credible education publication and student service, not a generic AI product template. Use editorial typography, deliberate whitespace, direct language, useful navigation and a restrained forest/cream palette.

## Interface rules
- No fake metrics, fabricated testimonials, invented vacancy cards or artificial activity indicators.
- No gradients, glassmorphism, floating AI orbs, decorative dashboard widgets or excessive motion.
- Use real page destinations and clear descriptions of what is live versus planned.
- Keep official source links visible and explain that source directories are not live vacancy listings.
- Prioritise keyboard navigation, semantic headings, readable contrast and responsive layouts.

## Performance rules
- Server Components by default; no client-side state unless a real interaction requires it.
- No UI component library, icon package, animation library, remote font dependency or autoplay media.
- CSS-only layout and simple text symbols.
- Avoid large image assets and unnecessary third-party scripts.
- Respect reduced-motion preferences and keep mobile layouts usable at narrow widths.

## Release truth
The current release is a static informational frontend. Authentication, database persistence, role permissions, live classes, quizzes, admin publishing, saved items and notifications must not be represented as operational until implemented and tested.
