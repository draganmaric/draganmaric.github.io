# Digital resume

A static resume and portfolio site: plain HTML, CSS and JS, with no build step or dependencies.

## Edit your content

Everything on the page comes from **`data.js`**. Fill in your name, roles, projects and so on.
Any list you leave empty (`[]`) hides its section and its nav link.

- **Photo:** put an image in `assets/` and set `avatar: "assets/me.jpg"`. Without one, your initials are shown.
- **PDF resume:** the "Download resume" buttons serve `assets/Dragan_Maric_Resume.pdf`.
  After updating the resume in `resume/`, copy its exported PDF over that file.
  Leave `resume/` itself out when deploying; only `assets/` needs to go online.
  Pressing Ctrl+P on the site still prints a clean black-on-white version of the page.
- **Colours and fonts:** the variables at the top of `styles.css`.
- **Link previews:** update `<title>` and the `og:` tags in `index.html` with your name.

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly also works.)

## Host it (free options)

- **GitHub Pages:** push this folder to a repo named `<username>.github.io`. It's then live at `https://<username>.github.io`.
  For any other repo, go to Settings → Pages → Deploy from branch → `main` / root.
- **Netlify / Cloudflare Pages / Vercel:** connect the repo, or drag and drop the folder. Leave the build command empty and set the output directory to `/`.
- **Custom domain:** all of the above let you add your own domain in their settings.
