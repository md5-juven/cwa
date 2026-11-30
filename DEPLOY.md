# Deploy CWA

## 1. Google Sheet

Create a spreadsheet with two tabs.

### Users

| Name | Password |
|------|----------|
| sujay | your-password |

### Captains

First row headers (exact):

`Name`, `Phone Number`, `Pincode`, `Location`, `Experience Years`, `Avg Rides Per Day`, `Income Period`, `Income Amount`, `Other Apps`, `Commission Other Apps`, `Happy Earning Per 2KM`, `Wait Time Per Ride`, `Interest`, `Description`, `Submitted At`, `Submitted By`

Multiple incomes serialize into the existing columns, e.g. `Income Period` = `Monthly, Weekly` and `Income Amount` = `5000, 1200` (same order). Periods can be Daily, Weekly, and/or Monthly.

## 2. Apps Script

1. In the sheet: Extensions → Apps Script
2. Paste [`google-apps-script/Code.gs`](google-apps-script/Code.gs)
3. Deploy → New deployment → Web app
   - Execute as: Me
   - Who has access: Anyone
4. Copy the `/exec` URL

## 3. Local env

```bash
cp .env.example .env
# set VITE_GOOGLE_SHEET_WEB_APP_URL
npm run dev
```

## 4. GitHub Pages

1. Push this repo to GitHub
2. Settings → Pages → Source: GitHub Actions
3. Add repository secrets:
   - `VITE_GOOGLE_SHEET_WEB_APP_URL` (required)
   - `VITE_GOOGLE_SHEET_READ_URL` (optional CORS proxy if GET fails in production)
4. Push to `main` — workflow builds with `VITE_BASE_PATH=/<repo-name>/`

App URLs:

- `https://<user>.github.io/<repo>/#/`
- `https://<user>.github.io/<repo>/#/form`

## 5. Preview a Pages build locally

```bash
VITE_BASE_PATH=/CWA/ npm run build && npm run preview
```
