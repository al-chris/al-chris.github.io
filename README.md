# Al-Chris portfolio

A type-led portfolio, built with plain HTML, CSS and JavaScript. No build step.

## Structure

```
index.html            Page markup and text
design-system.html    Live reference for colour, type, space, motion and components
css/tokens.css        Design tokens: every colour, size and duration
css/styles.css        Layout and components, built only from the tokens
js/script.js          Skills data, project list, scroll and type animation
js/projects.json      Project data
js/vendor/            GSAP 3.15.1 (with ScrollTrigger and SplitText) and Lenis 1.3.29
images/rig/           64 frames of the ball-on-plate rig, rendered from al-chris/Ball_Balance
```

Preview through a server (`python -m http.server`); opening the file directly blocks the project data.

## Editing

- **Projects:** add an entry to `js/projects.json` with `title`, `category` (`ai`, `hardware`, `simulation`,
  `web` or `mobile`), `stack`, `description`, and `live` and/or `code` links. Filters and counts update themselves.
- **Skills:** edit `SKILLS` at the top of `js/script.js`. Font weight follows the number.
- **Colours:** change them in `css/tokens.css`. A section picks its tone with `data-to` in `index.html`.

Visitors who prefer reduced motion get a static version of the whole page.

## Deployment

GitHub Pages serves the `main` branch. The custom domain is set in `CNAME`.

## License

MIT License
