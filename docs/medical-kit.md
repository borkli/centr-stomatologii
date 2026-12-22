# Medical Website Kit

## Positioning

The first vertical kit targets private medical clinics, dental practices, diagnostics centers, cosmetic clinics, and specialist practices. The primary demo is Russian-market oriented: phone and appointment access are prominent, prices and doctors are first-class sections, and legal/medical disclaimers are treated as part of the conversion flow.

The kit is not just a finished home page. It is a reusable package that lets a freelancer quickly assemble a polished clinic website, then replace demo content with a real client's services, doctors, prices, photos, legal data, and brand color.

## Kit Scope

The medical kit should contain these reusable layers:

- Design system: typography, color tokens, spacing, radii, shadows, gradients, focus states, button states, and motion rules.
- Brand adapter: one customer primary color becomes the base for the palette, CTA color, soft surfaces, borders, and hover states.
- Layout system: single header, compact mobile dropdown, footer, section rhythm, split sections, grids, and responsive rules.
- Page templates: Home, Services, Service detail, Specialists, Specialist detail, Prices, Contacts, FAQ, and legal pages.
- Block patterns: hero, service categories, doctor preview, doctor directory, prices preview, prices directory, reviews, trust/reasons, appointment form, FAQ, and contact block.
- Interactive components: mobile menu, reusable configurable filter bar, phone formatter, service selector, service cards, doctor cards, price rows, accordions, buttons, and form shell.
- Content model plan: what starts as static demo content and what should become WordPress CPT/ACF data for a real client.
- Demo data and assets: realistic but synthetic doctors, services, prices, clinic copy, image placeholders, and replacement rules.
- Accessibility and QA checklist: keyboard navigation, focus states, contrast, mobile checks, form labels, and legal copy.
- Performance baseline: local fonts, lightweight CSS/JS, optimized images, and no unnecessary frontend framework runtime.

## Visual System

The current visual direction uses a brand-led palette. One customer brand color should become the primary color, then the supporting palette is derived around it:

- primary brand color;
- lighter medical surface color;
- warm accent for CTA emphasis;
- neutral text and border colors;
- high-contrast focus state.

The demo currently uses `#0B7F83` as the primary color.

## Recommended Pages

- Home.
- Services.
- Service detail.
- Specialists.
- Specialist detail.
- Prices.
- About clinic.
- Reviews.
- FAQ.
- Contacts.
- Appointment or request page.
- Legal pages: privacy policy, terms, medical disclaimer, license information.

## Home Page Section Order

1. Single header integrated with the hero visual language: logo, navigation, phone, hours, and compact mobile dropdown.
2. Hero with appointment CTA, phone CTA, trust chips, clinic visual, and a clear promise.
3. Service categories with a real search/filter input and equal-height cards.
4. Doctors preview with larger portraits, names, specialties, experience, nearest availability, appointment CTA, and link to the full specialists page.
5. Price preview with a real search/filter input, short disclaimer, and link to the full price page.
6. Reasons to choose, clinic process, or anxiety-reducing patient guidance.
7. Reviews or trust proof.
8. Appointment form and FAQ in a stable two-column layout.
9. Light footer with core pages, contact placeholders, and compliance links.

## Included Patterns

- `medical-hero`.
- `medical-trust-bar`.
- `medical-services`.
- `medical-specialists`.
- `medical-care-path`.
- `medical-pricing`.
- `medical-reviews-faq`.
- `medical-contact`.
- `medical-ru-hero`.
- `medical-ru-services`.
- `medical-ru-doctors`.
- `medical-ru-prices`.
- `medical-ru-contact-faq`.
- `medical-ru-doctors-directory`.
- `medical-ru-prices-directory`.

## Russian-Market Signals

Quick market scan of large Russian clinic sites shows the same repeated priorities:

- phone and online appointment must be visible immediately;
- doctors, services, diagnostics, prices, promotions, reviews, and contacts are top-level navigation candidates;
- city, address, working hours, and route information matter;
- prices need disclaimers because final medical cost can depend on consultation and treatment plan;
- personal data consent must be explicit near forms;
- licenses and legal pages should be discoverable.

## Content Model Candidates

Use WordPress pages for the first portfolio demo. For real client projects, consider custom post types or ACF-backed structures for:

- Services.
- Specialists.
- Prices.
- Reviews.
- FAQ.
- Clinic branches.
- Promotions or diagnostic programs.

Recommended progression:

1. Portfolio demo: static block patterns and page templates.
2. Small client site: reusable patterns plus editable pages.
3. Larger clinic: CPT/ACF data for services, doctors, prices, reviews, branches, and FAQ.
4. Advanced clinic: booking widget, CRM form, SEO/schema automation, and multi-branch filters.

## Plugin Assumptions

Baseline:

- Create Block Theme for local block-theme export and theme iteration.
- A form plugin or external CRM form for appointment requests.
- SEO plugin for metadata, sitemap, and schema support.

Later, depending on the client:

- ACF or native custom fields for structured services and specialists.
- Booking plugin or external booking widget.
- Review import or manually managed testimonials.
- Map integration.

## Asset Direction

For portfolio demos, use lightweight generated or licensed assets. For client work, replace placeholders with real licensed photography:

- clean reception or consultation room;
- doctor-patient interaction;
- equipment details;
- specialist portraits;
- exterior or clinic entrance.

Avoid generic stock photos that hide the actual clinic experience.

## QA Checklist

- Header navigation works on desktop and mobile.
- Primary CTA is visible above the fold.
- Text contrast passes normal reading contrast.
- Buttons and links have visible focus states.
- Service cards are readable on narrow screens.
- FAQ is keyboard-accessible through native details blocks.
- No real medical claims are shown without client approval.
- Pricing includes client-approved disclaimers.
- Photos, licenses, credentials, and doctor names are verified before launch.
