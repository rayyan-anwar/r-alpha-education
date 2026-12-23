# R-Alpha Education Design System

**Version:** 1.0  
**Direction:** Editorial education, calm confidence, low-bandwidth by default.

This is an original R-Alpha system. It takes cues from restrained editorial hierarchy and minimal interface chrome, not another product's branding.

## Design principles

1. **Content first:** students arrive to find a useful next step, not to admire interface effects.
2. **Trust is visible:** distinguish official sources, verified records, tentative information and editorial notes.
3. **Quiet confidence:** forest green, warm ivory, ink and muted moss. No decorative gradients, glass panels or heavy animation.
4. **Mobile first:** readable type, short navigation labels, stacked layouts and comfortable touch targets.
5. **Low data:** CSS and system fonts; avoid large images, remote fonts, animation libraries and unnecessary client JavaScript.
6. **Accessible by default:** semantic landmarks, visible focus, descriptive links, form labels, reduced-motion support and non-colour status cues.

## Theme boundaries

- The public homepage uses the forest-green and warm-ivory editorial theme.
- Signed-in learning workspace pages use the midnight, slate and muted-gold theme.
- Workspace theme tokens must be scoped to pages containing the workspace navigation. Never apply workspace background, typography or header overrides globally to the public homepage.
- Typography follows the system stack declared in this document. Do not download remote Google Fonts for the core interface.

## Foundations

### Colour tokens

| Token | Light value | Use |
|---|---|---|
| `--color-bg` | `#f8f8f3` | Main page canvas |
| `--color-surface` | `#ffffff` | Forms and utility panels |
| `--color-ink` | `#202820` | Primary text |
| `--color-muted` | `#687268` | Secondary text |
| `--color-brand` | `#203b30` | Primary action and dark bands |
| `--color-accent` | `#74875d` | Links, emphasis and progress |
| `--color-wash` | `#edf0e8` | Quiet callouts |
| `--color-border` | `#dfe4da` | Dividers and control borders |
| `--color-danger` | `#9c342c` | Errors, always paired with text |

### Typography

- UI and body: `Arial, Helvetica, sans-serif`.
- Editorial display: `Georgia, "Times New Roman", serif`.
- Hero: fluid 58–112px, weight 500, compact line height.
- Section heading: fluid 38–58px, weight 500.
- Body: 13–15px on marketing pages; 16px minimum for dense learning content.
- Utility labels: 9–11px, uppercase only for metadata, not paragraphs.
- Do not load remote fonts. Use system fallbacks for fast first paint.

### Spacing and shape

- Base rhythm: 4px; structural steps: 8, 12, 16, 24, 32, 48, 72.
- Content width: 1120px maximum; mobile gutters 20px.
- Cards: square or restrained 2–4px corners; no excessive pill cards.
- Borders: 1px hairlines; shadows only when elevation is needed to clarify layering.
- Touch targets: aim for 44px; never below WCAG 2.2 minimum target sizing without a valid exception.

## Components

### Navigation
- Brand mark left, primary destinations in a horizontally scrollable mobile row.
- Active route must be identifiable by text/underline, not colour alone.
- Keyboard focus must remain visible.
- Keep all eight destinations reachable on small screens; do not compress labels into unreadable icons.

### Buttons and links
- Primary: forest background, white text, clear action verb.
- Secondary: underlined text link or neutral border.
- External links identify their destination and use safe `target="_blank"` plus `rel="noreferrer"` where needed.
- Do not use links for actions or buttons for navigation.

### Forms
- Every field has a persistent visible label.
- Validation appears beside the relevant field and is announced when practical.
- Preserve user-entered values after validation errors.
- Explain what is optional; do not rely on placeholder text as a label.

### Status and trust
- Status always includes text such as Published, Tentative, Expired or Under review.
- Opportunity records show issuing authority, original notice URL, eligibility, publication date, deadline, current status and last verification time.
- A source directory must never be presented as a list of active vacancies.

### Empty and error states
- State what is missing, why, and the next useful action.
- Never invent dates or sample live opportunities to fill an empty state.
- Retry controls must be real actions, not decorative buttons.

## Responsive behaviour

- Mobile: one-column content, horizontally scrollable nav, no sideways page overflow.
- Tablet: two-column layouts only where each column remains readable.
- Desktop: 1120px content frame, generous editorial whitespace and 3-column detail grids where content supports them.
- Test at 320px, 360px, 768px and 1280px widths.

## Motion

- Motion is optional and never required to understand state.
- Keep transitions short and subtle.
- Respect `prefers-reduced-motion`.
- No autoplay, parallax, scroll-jacking or animation dependencies.

## Accessibility release checks

- Heading levels form a logical outline.
- All interactive controls work with keyboard only.
- Focus indicator is visible on every interactive element.
- Text contrast target: 4.5:1 for normal text, 3:1 for large text and UI boundaries.
- Inputs have labels; errors are specific; status is not conveyed by colour alone.
- Verify zoom/reflow at 200% and reduced-motion mode.
- Complete a manual screen-reader pass before public production release.

## Governance

- Change semantic tokens before adding one-off colours.
- Reuse existing components and styles; avoid adding dependencies for visual polish.
- Every new page must include metadata, shared header/footer and responsive behaviour.
- Update this document when a design token or component rule changes.
