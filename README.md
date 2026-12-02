# HomeNest — Real Estate Platform

A responsive front-end real estate site built with HTML, CSS and JavaScript.

## Features
- Redesigned UI: sticky blurred navbar, arched-frame hero, refined property cards
- Working search: filter by location, property type and budget, with Buy / Rent tabs
- Save homes with the heart button (kept in browser localStorage)
- Property details dialog with an enquiry email link
- "Post property" dialog and contact form (no backend — see limitations)
- Mobile menu, empty states, toast messages
- Accessible: skip link, visible keyboard focus, ARIA labels, reduced-motion support
- Footer always sits at the bottom of the page

## Run locally
No build tools needed. Open `index.html` in a browser, or use VS Code Live Server.

## Files
- `index.html` — full page (all sections included directly)
- `javascript.js` — search, filters, dialogs, menu, saved homes
- `CSS/base.css` — design tokens, reset, buttons, dialogs
- `CSS/navbar-hero.css` — navbar and hero
- `CSS/search-footer.css` — search panel and footer
- `CSS/properties-about-contact.css` — properties, about, contact
- `member-code/` — original section sources by team member (kept in sync with `index.html`)

## Limitations
Front-end demo only. Property data lives in the HTML, and saved homes are stored in the browser. The post-property form and contact form do not send data to a server; the contact form opens your email app.
