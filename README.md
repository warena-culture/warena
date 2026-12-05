# Gekomba

A custom, responsive marketplace website for Kenya, focused on finding everyday goods nearby. Product listings are demo data; the site does not provide live seller accounts, contact, checkout, or publishing.

## Run locally

From this directory, start a static web server:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

Search, location and category filters, sorting, saved items, listing details, and the demo listing form work in the browser. Saved items and demo listings are stored in that browser's local storage.

The requested domain is configured in the site files for GitHub Pages. It becomes publicly reachable only after the deployment workflow runs and the domain's DNS points to GitHub Pages.

## Publish with GitHub Pages

The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` deploys the static site to GitHub Pages when changes are pushed to `main`. In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source if it is not already selected.

To connect `gekomba.co.ke`, configure these records with the domain's DNS provider:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `warena-culture.github.io` |

Keep the `CNAME` file at the site root so GitHub Pages associates the custom domain with this deployment. DNS changes may take time to propagate. Confirm the repository's Pages configuration shows `gekomba.co.ke` before treating the custom domain as live.
