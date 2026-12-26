# Medicine Search

A small Next.js app in TypeScript for searching US medicine labels.

- `/` searches by brand or generic name (`/?q=ibuprofen`)
- `/medicine/[id]` shows one label

Data comes from the [openFDA drug label API](https://open.fda.gov/apis/drug/label/). No API key is needed. For information only, not medical advice.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

If every search fails and the log says `unable to verify the first certificate`, antivirus or a company proxy is re-signing HTTPS traffic. Make Node trust the system certificates, then start again. In PowerShell:

```powershell
$env:NODE_USE_SYSTEM_CA = "1"
npm run dev
```

## Checks

```bash
npm test
npm run lint
npm run build
```

## Where things are

| File | Purpose |
| --- | --- |
| `src/lib/openfda.ts` | Data types and search helpers |
| `src/lib/fetch-labels.ts` | The one API call, cached for hours |
| `src/app/page.tsx` | List page |
| `src/app/medicine/[id]/` | Details page, with loading and not-found states |
| `src/components/` | Loading and error messages |
