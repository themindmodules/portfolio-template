# Engineering portfolio template

A clean, free portfolio for electronics and embedded students. It runs on your own GitHub account with
GitHub Pages, at `https://<your-username>.github.io`. You don't need to write code. All your details
live in one file, `profile.json`, and there's a form that makes that file for you.

## Make yours in about 10 minutes

1. **Copy the template.** Click **Use this template** (top right), then **Create a new repository**.
   Name the repository exactly `<your-username>.github.io`, for example `riya-dev.github.io`.
   Keep it **Public**.
2. **Fill the form.** Open the builder: `https://themindmodules.github.io/portfolio-template/builder/`.
   Pick a design at the top, then fill your details. The preview on the right updates as you type.
   Click **Download profile.json**.
3. **Upload your files.** In your new repository:
   - Open `profile.json`, click the pencil icon, select everything, paste your new file (or use
     **Add file, Upload files** and upload the downloaded `profile.json`). Commit.
   - Put your photo and project pictures in the `images` folder, and your resume PDF in the `files`
     folder. Use the same names you wrote in the form, for example `images/me.jpg`.
4. **Turn on the site.** Go to **Settings, Pages**. Under "Build and deployment", choose
   **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
5. Wait one or two minutes and open `https://<your-username>.github.io`. Share that link anywhere.

## Designs

Ten designs, all from the same `profile.json`. Change `"layout"` inside `"theme"`, or pick one in the builder.

| Layout | Looks like | Try it |
|---|---|---|
| `workbench` | Warm dark page, moving PCB traces, big serif lines, your best board up top | [open](https://themindmodules.github.io/portfolio-template/?layout=workbench) |
| `paper` | Magazine page with a huge name and numbered projects | [open](https://themindmodules.github.io/portfolio-template/?layout=paper) |
| `scope` | Oscilloscope grid with a live waveform and glowing cards | [open](https://themindmodules.github.io/portfolio-template/?layout=scope) |
| `glass` | Colour glow behind frosted glass cards | [open](https://themindmodules.github.io/portfolio-template/?layout=glass) |
| `classic` | Round photo, cards for everything | [open](https://themindmodules.github.io/portfolio-template/?layout=classic) |
| `sidebar` | Photo and links fixed on the left, work on the right | [open](https://themindmodules.github.io/portfolio-template/?layout=sidebar) |
| `minimal` | No boxes, serif headings, reads like a resume | [open](https://themindmodules.github.io/portfolio-template/?layout=minimal) |
| `terminal` | Monospace with command prompt headings | [open](https://themindmodules.github.io/portfolio-template/?layout=terminal) |
| `blueprint` | Engineering drawing grid with a title block | [open](https://themindmodules.github.io/portfolio-template/?layout=blueprint) |
| `bold` | Big coloured header and large type | [open](https://themindmodules.github.io/portfolio-template/?layout=bold) |

The accent colour and the dark or light default work with every design.

Workbench, Paper and Glass also show the optional `"tagline"`, one big line at the top. Put the words you
want highlighted between stars: `"I turn rough ideas into *boards that work.*"`. Workbench puts the photo
of your first project next to it, so make that your best one.

## Updating later

Open the builder, click **Open my profile.json**, pick your current file, change what you want, and
download it again. Or edit `profile.json` directly on GitHub. The site updates a minute after you
commit.

## If something looks wrong

- A red cross next to your commit on GitHub means the **Check profile** test found a problem. Click it
  to see a plain list of what to fix (a missing comma, a wrong link, or an image that isn't uploaded).
- If the page shows a red box, it lists the same problems.
- File names are case sensitive: `Me.jpg` and `me.jpg` are different files.
- Your site must be in a repository named exactly `<your-username>.github.io` to get the short link.

## Rules for a genuine portfolio

- Only add projects you really built or really helped build. Say what your part was.
- A GitHub link, a photo of the hardware, or a short video makes each project believable.
- Don't put your phone number or home address on a public site.

## What's inside

| Path | What it is |
|---|---|
| `profile.json` | Your details. The only file you need to change |
| `index.html`, `assets/` | The page, its style and the code that shows your details |
| `builder/` | The form that makes `profile.json` |
| `images/`, `files/` | Your photos and your resume |
| `scripts/check-profile.js`, `.github/workflows/` | The automatic check that runs on every change |

The footer has a small "Template by @themindmodules" line. You can switch it off in the form
(or set `"show_credit": false`).

## License

MIT. Use it, change it, make it yours.
