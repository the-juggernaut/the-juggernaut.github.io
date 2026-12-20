# Working on the portfolio

This is a static GitHub Pages site. The HTML and CSS are served directly. TypeScript compiles to browser modules in `compiled/`. Commit the generated modules with their source because Pages serves the repository root on `main`.

## Local development

Use Node.js 22 or newer, npm and Python 3. Install Google Chrome to run the browser checks.

```sh
npm ci
npm run serve
```

Open [the local site](http://127.0.0.1:8000/). The server builds once at startup. Run `npm run watch` in another terminal while editing TypeScript. Refresh the page to see changes.

## Where to edit

- Each page has its own `index.html`. Shared styles, theme colors and the homepage layout live in `style.css`. Work and Interests have additional stylesheets in their own directories.
- `src/clock.ts` loads the shared theme switch and updates Bengaluru time. The switch follows the device until the visitor makes a choice. Clear the `portfolio-theme` local storage key to follow the device again.
- `src/interests/flock.ts` connects browser events to the simulation and renderer. The controller owns the animation loop. Hidden tabs suspend it, and reduced motion starts it paused.
- `simulation.ts` computes interactions once per pair before moving any birds. `bird.ts` handles steering and wrapping. Time is in seconds, positions are in CSS pixels, and grouping 50 is the original behavior. `sky.ts` handles the sun and moon. `renderer.ts` reads colors when the theme changes.
- `work/activity.json` is a snapshot. Its contributions array contains one count per UTC day from start through end inclusive. The chart uses all contributions. The commits array is retained as historical data. Publish only aggregate counts.
- Work demos share a survey model. To release a demo, remove its button's disabled attribute and Coming soon label together in `work/index.html`. The module loads when clicked. Test that edits still carry over between demos.

## Before pushing

```sh
npm run format
npm run format:check
npm run check
npm test
npm run test:browser
git diff --check
git status --short
```

The unit tests rebuild the site. Browser checks require a running server and cover both themes, narrow and wide screens, chart navigation, sky colors and reduced motion. Review the diff, including new files under `compiled/`. If you rename a source module, remove its obsolete generated file as well.

After GitHub Pages finishes deploying, verify the public site with `npm run test:browser -- https://the-juggernaut.github.io/`.
