# Demos

Six complete, interactive interfaces built with the library. They open on their own pages;
use a Chromium-based browser for the full effect.

| Demo | Route | What to try |
|---|---|---|
| [**Desktop**](/demos/macos.html) | WebGPU (widgets) + CSS (dock, Control Center, menus, dialogs) | Dock magnification, Control Center, menus (hover across the menu bar), right-click the desktop, Spotlight (⌃Space). Apps: Finder, Notes, Calculator, Settings, Photos, Music. Windows: drag, resize, zoom, tile, full screen. Also dark mode and wallpapers. |
| [**Lumen magazine**](/demos/article.html) | CSS over live DOM | Sliding nav pill, search, subscribe, share, text settings, listen mode, a dark photo essay |
| [**Tempo music app**](/demos/music.html) | CSS over live DOM | Sidebar views, search, back/forward, playback, right-click songs, light/dark |
| [**Photos on iPhone**](/demos/photos.html) | CSS over live DOM | Select mode, iOS menus, grid density, Collections, bottom search. The viewer has a share sheet, info, filters and delete. |
| [**Atlas Maps**](/demos/maps.html) | WebGPU over a canvas map | Pan and zoom, search, place cards, directions with a route, map styles |
| [**Glass controls**](/demos/controls.html) | CSS over live DOM | Switch and slider knobs that become lenses, liquid segmented controls, menus, alerts, sheets |

## Developer tools

- [**Lab**](/lab/): every parameter, 13 test surfaces and debug views (SDF, normals,
  refraction offset). Copy the result as JSON.
- [**WebGPU example**](/examples/gpu.html) and [**CSS example**](/examples/css.html): the
  smallest working setups.

The demos use a small glass UI kit, `demos/shared/ui.js` (menus, popovers, dialogs, action
sheets, toasts). It isn't part of the package, but you are welcome to copy it.
