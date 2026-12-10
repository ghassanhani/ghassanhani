# Portfolio site: "Before AI, and after"

A static story site. You can scroll through it or present it scene by scene. It has no build step: upload the files and it works.

## Files to upload

```
index.html
favicon.svg
css/styles.css
js/main.js
images/          (WebP screenshots, share image, icons)
```

Don't upload this README; the site doesn't need it.

## Put it on a subdomain (e.g. portfolio.gsanhani.com)

**Netlify or Vercel (easiest):**
1. Drag the unzipped folder onto app.netlify.com/drop, or use `vercel deploy` with this folder.
2. In the project's Domains settings, add `portfolio.gsanhani.com`.
3. Where your domain's DNS lives, add a **CNAME** record: name `portfolio`, value the address the host gives you (for example `your-site.netlify.app`).
4. Wait for HTTPS to switch on (a few minutes).

**Shared hosting / cPanel:**
1. In cPanel → Domains (or Subdomains), create `portfolio.gsanhani.com`. cPanel makes a folder for it, such as `public_html/portfolio`.
2. Upload the contents of the zip into that folder, so `index.html` sits at the top of it.
3. Turn on SSL for the subdomain (cPanel → SSL/TLS Status → Run AutoSSL).

**If you use a different address**, replace `https://portfolio.gsanhani.com/` in the `<head>` of `index.html` (canonical, og:url, og:image and twitter:image). LinkedIn needs that full URL to show the share image.

## Presenting in an interview

- Press **P**, or click **Present** at the top right. The site goes fullscreen.
- **→**, **↓**, **Space** or **Page Down** (most presentation clickers send these) move to the next scene; **←** goes back. **Home** and **End** jump to the start and the end.
- **Esc** leaves presentation mode.
- Click any screenshot to open it large; arrows move between screenshots, and Esc returns to the story.
- The story has 18 scenes in 4 chapters. The timeline on the right and the bar at the bottom show where you are.

## Image slots still to fill (search the code for `TODO`)

| Slot | Where | Suggested size |
|---|---|---|
| Gymco screenshots 1–4 | `index.html`, Gymco "the product" scene (`data-todo="Gymco screenshot N"`) | Phone screens, 414 × 896 |
| Kadr screenshot | Kadr card (`data-todo="Kadr screenshot"`) | 16:10, e.g. 1440 × 900 |
| Jakdaw screenshot | Jakdaw card (`data-todo="Jakdaw screenshot"`) | 16:10, e.g. 1440 × 900 |

To fill one, save the image as WebP in `images/`. Then replace the `<div class="slot" …>…</div>` with:

```html
<button class="shot" type="button" data-lightbox aria-haspopup="dialog">
  <img src="images/gymco-1.webp" width="414" height="896" loading="lazy" decoding="async" alt="Describe the screen">
</button>
```

It joins the lightbox automatically.
