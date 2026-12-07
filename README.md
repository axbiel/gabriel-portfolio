# Gabriel Klein — Portfolio

Static portfolio built with HTML, CSS and vanilla JavaScript. No package manager, framework, build step or server-side code is required.

## Visual design refresh

The current version uses a refined dark navy / indigo / aqua visual system, glass-style panels, stronger project cards, responsive spacing, animated ambient lighting, hover highlights and staged scroll reveals. Motion effects automatically respect the visitor's `prefers-reduced-motion` setting. The original interactive project demos, language switcher and light/dark theme remain part of the page.

## Files

- `index.html` — page structure and SEO metadata
- `assets/css/style.css` — design system, layout and responsive styles
- `assets/css/ops-lab.css` — interactive, responsive styling for the additional operations demos
- `assets/js/` — translations, shared behavior, visual interactions, project demos, the fictional operational lab and `motion.js` enhancements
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


## Additional interactive project demos

Four self-contained interfaces are included in the portfolio: a product catalog workspace, an agent-performance dashboard, a searchable knowledge center and a guided operations playbook. Every product, SKU, agent ID, performance value, article, and checklist entry is invented sample content. The dashboards are client-side demonstrations only: no live company system, database, private endpoint, external panel, or corporate data is connected. No project tab redirects visitors to the original internal tools.

The two uploaded internal HTML files were used only to understand the broad types of interfaces (catalog management, knowledge search, process documentation and progress tracking). Their source content, credentials, business product details, customer communication templates and private operating procedures are not copied into the public portfolio.


## Product launch pipeline demo

The interactive Operations Lab includes a fifth module: a fictional multi-channel launch readiness tracker. Product names, IDs, channels, dates, statuses, milestones and metrics are synthetic examples created for this portfolio. The uploaded workbook was used only to understand the general data structure and workflow categories; no source rows, product names, URLs, people, owners or internal values were copied. No company systems or external dashboards are connected.
