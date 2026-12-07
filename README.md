# Gabriel Klein — Portfolio

Static portfolio built with HTML, CSS and vanilla JavaScript. No package manager, framework, build step or server-side code is required.

## Visual design refresh

The current version uses a refined dark navy / indigo / aqua visual system, glass-style panels, stronger project cards, responsive spacing, animated ambient lighting, hover highlights and staged scroll reveals. Motion effects automatically respect the visitor's `prefers-reduced-motion` setting. The original interactive project demos, language switcher and light/dark theme remain part of the page.

## Files

- `index.html` — page structure and SEO metadata
- `assets/css/style.css` — design system, layout and responsive styles
- `assets/js/` — translations, shared behavior, visual interactions, project demos and `motion.js` enhancements
- `assets/images/gabriel.webp` — profile photo provided for the portfolio
- `assets/cv/` — one-page CV in English and Portuguese

## Preview locally

Open `index.html` in a browser, or run a simple static server from this folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish

Upload the **contents of this folder** to the root of a static hosting project. Suitable options include GitHub Pages, Netlify or Cloudflare Pages. There is no build command; the publish directory is the project root.

## Before sharing the live URL

1. Once the final domain or hosting URL exists, add a canonical URL and an `og:url` tag in `index.html`.
2. Change `og:image` to the absolute public URL of `assets/images/gabriel.webp`. Social preview crawlers generally need an absolute image URL.
3. Confirm the current employment status and dates, education status and language proficiency in the page and CV PDFs before sending applications.
4. Add a GitHub link only after choosing the public GitHub profile or repositories you want recruiters to see. No GitHub URL was supplied, so none was guessed or inserted.

## Privacy and project demos

The interactive demos use generated fictional people, products and task records. The internal GEX manual and actual company materials are not included. Review the public content and obtain any required permission before publishing work-related descriptions.

## Contact buttons

The contact area uses four responsive action buttons: LinkedIn, e-mail, English CV and Portuguese CV. The CV buttons download the PDFs from `assets/cv/`.

## CV files

- `assets/cv/Gabriel-Klein-CV-EN.pdf`
- `assets/cv/Gabriel-Klein-CV-PT.pdf`

Both CVs were drafted from the experience, education and skills already described in the portfolio. No phone number, certification, quantified result or extra internship duties were invented.
