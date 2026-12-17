# Sree Vidhya Nursery — React starter

A responsive React + Vite frontend for the Sree Vidhya Nursery catalogue.

## Run locally

1. Install Node.js (LTS): https://nodejs.org/
2. Extract this folder.
3. Open the `sree-vidhya-nursery` folder in VS Code.
4. Open Terminal → New Terminal.
5. Run:

```bash
npm install
npm run dev
```

6. Open the local URL printed by Vite (usually http://localhost:5173).

## What's included

- Natural garden visual theme (sage green, cream and beige)
- Responsive homepage and plant catalogue
- Sample plant cards with selectable sizes and prices
- Search and category filters
- Working cart with quantity controls and estimated total
- WhatsApp enquiry message using the first nursery contact number
- Nursery contact and current location section

## Important notes

- Plant details and prices are sample data in `src/App.jsx`.
- The current WhatsApp action opens a message to 9989243636. Update `PHONE_NUMBERS` in `src/App.jsx` if needed.
- UPI is intentionally not displayed yet.
- The admin dashboard, owner login, database, image uploads and editable nursery details are not connected yet. Those are later development steps.
- Plant photographs currently load from Unsplash and therefore need an internet connection. Replace them with owner-uploaded images when the backend is added.

## Production build

```bash
npm run build
```

The generated production site is placed in the `dist` folder.
