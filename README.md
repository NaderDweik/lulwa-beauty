# Lulwa Beauty Lounge

Hair, colour, nails, brows and bridal in Sweifieh — your whole look in one booking.

**Live demo:** [English](https://naderdweik.github.io/lulwa-beauty/) · [العربية](https://naderdweik.github.io/lulwa-beauty/ar/)

> **Concept project.** Lulwa Beauty Lounge is a fictional business, not a real client. This site was designed and built as a portfolio piece by Nibnee.

![Lulwa Beauty Lounge, English version](screenshots/en.webp)

<details>
<summary>Arabic version</summary>

![Lulwa Beauty Lounge, Arabic version](screenshots/ar.webp)

</details>

## The brief (fictional)

Bookings arrived as Instagram DMs and voice notes. Clients never knew how long a combination would take or what it would cost, stylists’ calendars clashed, and bridal inquiries were scattered across chats.

## The solution

A soft, bilingual site built around a service-basket booking builder: add services with length-based prices, see the running time and total, pick a stylist who actually offers them, and choose only from slots long enough to fit — plus a live gift card designer and a bridal inquiry flow.

## Features

- Service basket with live time & price totals
- Hair-length variants that change price and duration
- Stylist matching by specialty, or “any available”
- Time slots computed to fit the whole basket
- Digital gift card designer with live preview
- Bridal packages and inquiry form

## Pages

Home · Services & bridal · Team · Gift cards · Book · My bookings

## Built with

- [Astro](https://astro.build) and TypeScript
- [GSAP](https://gsap.com) for animation
- English (`/`) and right-to-left Arabic (`/ar`)

## Run it locally

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static build in dist/
```

## Code layout

- `src/site/`: the website itself: page sections, content in both languages, and artwork
- `src/layouts/Shell.astro`: HTML shell, photo credits and language switch
- `src/pages/`: the English and Arabic routes

Photos are from [Unsplash](https://unsplash.com), loaded from its CDN, with photographers credited in the site footer.
