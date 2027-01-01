# John Calvin Samson, portfolio

Built with [Astro](https://astro.build) and TypeScript. The finished site is plain HTML, CSS and a little JavaScript.

## Run it
You need [Node.js](https://nodejs.org) 22.23.4 or newer (`node -v` shows yours).

```
npm install      once
npm run dev      opens a live copy at http://localhost:4321
npm run build    checks everything and writes the finished site to dist
```

## Change it
Almost everything is in **`src/content.ts`**. Your editor underlines typos and missing fields. `npm run build` stops with a plain message if a picture is missing or a skill names a project that doesn't exist.

| To do this | Edit |
|---|---|
| Add a project | Copy a block in `PROJECTS`, change its `slug`, and add a square cover to `public/covers`. Its page and link preview are made for you |
| Add screenshots or a clip | Put 16:9 images or `.mp4` files in `public/projects/<slug>`, then list them in `shots` |
| Add a skill | Add it to a group in `SKILLS`, followed by the slugs of the projects that use it |
| Add a role | Add a line to `EXPERIENCE` |
| Add the photo behind a pass | Put a photo in `public/passes`, then fill in that role's `photo` in `EXPERIENCE`: `src` is its path, such as `/passes/techtalk.webp`, and `caption` is one short line. The middle of the photo shows, almost square. A pass with no photo doesn't turn |
| Add an award | Add a line to `AWARDS`, strongest first. Up to nine are all on the home page. From the tenth on, it shows the first eight and a button to `/awards` |
| Show proof of an award | Fill in its `proof` in `AWARDS`: the `https://` address of a public post or news story, or a scan you put in a new `public/certificates` folder, such as `/certificates/predict-2026.webp`. Cover ID and student numbers first. The award becomes a link |
| Change where requests are sent | `PROFILE.formLink` is your [Formspree](https://formspree.io) form. Leave it empty and the form opens the visitor's email app instead |
| Add your résumé | Put the PDF in `public`, then write `"/resume.pdf"` in `PROFILE.resume` |
| Change the logo | `PROFILE.logo`: `"e"` note, record and keys. Older ones: `"a"` monogram, `"b"` note, `"c"` string, `"d"` cursor. The ID passes have it in their pictures (`pass.webp`, `pass-back.webp`), so those need changing too |
| Turn off the opening or the cursor | `PROFILE.opening` and `PROFILE.cursor` |
| Change the music | Replace `public/audio/gymnopedie.mp3` |

Other things left empty show a "coming soon" placeholder.

The opening plays once per visit. To see it again, add `?opening` to the address: `http://localhost:4321/?opening`

To update the résumé, replace `public/resume.pdf` and keep the same file name.

## Files
| Folder | What is in it |
|---|---|
| `src/content.ts` | All the text, links and pictures |
| `src/components` | One file for each section of the home page |
| `src/pages` | The home page, `projects/[slug]` (one page for each project), `awards` (every award) and the "not found" page |
| `src/scripts` | `film` (scrolling camera), `strings`, `records`, `opening`, `request` (the form), `sound`, `cursor`, `bar`, `ride` (the scroll scenes on phones), `touch` (what answers a finger), `pegs` (the scrollbar with the section names), `passes` (turns a pass to its photo), `record` (the sleeve on a project page) |
| `src/styles` | `base` (every page), `home`, `phone` (the home page on phones and tablets), `ride` (its scroll scenes), `awards`, `certificate`, `project`, `opening`, `request` |
| `public` | Pictures, fonts and audio, used as they are |

The page is built to stay light: pictures load only when they are close, and the scroll animation stops completely when nothing is moving. Keep new screenshots under about 100 KB each (WebP, 1200 px wide is plenty).

Large screens get the camera scroll. Phones and portrait tablets get a normal page with its own scroll scenes, using the smaller pictures in `public/flight/phone`. A phone on its side gets the page without them. Visitors who ask their device for less motion get still scenes and no opening. Sound is off until someone turns it on.

## Change the piano scene
The stage, the scroll toward the piano and the desk are pictures rendered with Blender from `tools/scene`. To change your photo, replace `tools/scene/photo.png` (5:6, at least 1000 px wide) and follow the notes at the top of `render.py`. Rendering everything takes an hour or two.

## Put it online with GitHub Pages
1. Push this folder to a repository, on the `main` branch.
2. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.

Every push to `main` now updates the site. A repository named `notvyn.github.io` puts it at that address; any other name puts it at `notvyn.github.io/<name>`. Both work without changes.

## Credits
- **Music:** Erik Satie, *Gymnopédie No. 1* (1888, public domain). Performed by computer from the [Mutopia Project](https://www.mutopiaproject.org) edition (CC0).
- **Piano sound:** [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), mixed with added reverb. Keep this credit if you keep the music or the string sounds.
- **Fonts:** Cormorant and Mulish, SIL Open Font License. The licences are in `public/fonts`.

### Sound effects

Every effect is a real recording, none are generated. A few stand in for something else: the piano lid is a wooden door, and the album and the envelope are paper. The clips were cut, faded and levelled for the site.

| File | Recording | By | Licence |
| --- | --- | --- | --- |
| `string-1` to `string-6`, `open-low`, `open-chord` | Salamander Grand Piano | Alexander Holm | CC BY 3.0 |
| `pass` | [Rattle Keys](https://freesound.org/s/348956/) | Agaxly | CC0 |
| `cup` | [ceramicCups6](https://freesound.org/s/214188/) | kikuchiyo | CC0 |
| `lid` | [Light Hollow Wooden Door Open Close](https://freesound.org/s/153558/) | SpliceSound | CC0 |
| `tick` | [2X Clock Tick](https://freesound.org/s/372883/) | morganpurkis | CC0 |
| `needle` | [Vinyl hiss](https://freesound.org/people/veezay/sounds/130393/), from the [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) samples, and the button press below | veezay | CC0, CC BY 4.0 |
| `press` | [Button press](https://freesound.org/s/330258/) | a former Freesound user, in FoleySet | CC BY 4.0 |
| `light` | [Light switch](https://freesound.org/s/438978/) | dnowik, in FoleySet | CC BY 4.0 |
| `tear` | [Tearing paper](https://freesound.org/s/529217/) | Nox_Sound, in FoleySet | CC BY 4.0 |
| `record`, `envelope` | [Paper rubbing](https://freesound.org/s/211246/) | Tomoyo Ichijouji, in FoleySet | CC BY 4.0 |

[FoleySet](https://doi.org/10.5281/zenodo.20735877) is by Sunshiyu Wang and Alexander Lerch, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Most of the CC0 clips come from [FSD50K](https://doi.org/10.5281/zenodo.4060432) by Eduardo Fonseca, Xavier Favory, Jordi Pons, Frederic Font and Xavier Serra. Both were taken from [Rez SFX](https://github.com/RezAIT00/rezsfx). Keep these credits if you keep the sounds.
