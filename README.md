# Riya Weds Ritesh — Wedding Website

A dedicated wedding website project for Riya and Ritesh. This repository is separate from any earlier wedding website repository.

## Project details

- **GitHub repository:** [thavrania/RiyaWedsRitesh](https://github.com/thavrania/RiyaWedsRitesh)
- **Vercel project name:** `RiyaWedsRitesh`
- **Production branch:** `main`
- **Suggested deployment URL:** [riyawedsritesh.vercel.app](https://riyawedsritesh.vercel.app) — subject to Vercel domain availability.

## Application status

A dependency-free static site (HTML, CSS, JavaScript) — no build step. Vercel serves it as-is.

**Features:** royal maroon & gold theme, opening splash, hero, couple introduction, live countdown (to 17 Jan 2027, 12:00 IST), event schedule, family details, venue with map, photo gallery, RSVP (one tap opens a ready WhatsApp message to the host: "We are joining the ceremony"), WhatsApp share, soft background music, floating petals, and a mobile-first responsive layout.

### Customising

- **Photos:** drop `1.jpg` … `6.jpg` into `assets/gallery/` (shown automatically, with a lightbox). Optional portraits: `assets/riya.jpg` and `assets/ritesh.jpg`.
- **Music:** a soft ambient track is generated in the browser. To use your own, add `assets/music.mp3` (it is picked up automatically).
- **Personalised links:** append `?guest=Name`, e.g. `https://riyawedsritesh.vercel.app/?guest=Sharma%20Family`, to greet each guest by name on WhatsApp.
- **Details:** dates, host number and venue are at the top of `js/main.js`; text content is in `index.html`.

## Deploy with Vercel

1. Sign in to [Vercel](https://vercel.com/).
2. Choose **Add New → Project**.
3. Import the GitHub repository `thavrania/RiyaWedsRitesh`.
4. Set the Vercel project name to **RiyaWedsRitesh**.
5. Select **main** as the production branch.
6. Choose **Other** as the framework preset; leave build command and output directory empty.
7. Click **Deploy**.

After the repository is connected, Vercel can automatically deploy new commits pushed to the production branch.

## Local development

Serve the folder with any static server and open the printed URL:

```bash
python -m http.server 8123
```
