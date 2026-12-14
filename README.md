# Personal Expense Tracker (PWA)

A mobile-first **Progressive Web App (PWA)** for recording daily expenses and income in Indian Rupees (`₹`), categorizing spending, tracking **Bank (Online)** vs **Hand Cash (Purse)** balances with a configurable **minimum bank balance** rule (default `₹2,000`), and visualizing monthly spending charts.

## Live App (Use on Mobile & Desktop)

Once **GitHub Pages** is enabled on this repository, open:

**[https://jagruthiarigala.github.io/personal-expense-tracker/](https://jagruthiarigala.github.io/personal-expense-tracker/)**

### Install on Your Phone
- **Android (Chrome):** Open the link → tap **⋮** → **Add to Home screen** → **Install**
- **iPhone (Safari):** Open the link → tap **Share** (`↑`) → **Add to Home Screen** → **Add**

*(All data is saved locally on your device using `localStorage`—no account or backend required.)*

---

## Features

- **Monthly Overview:** Shows selected month's **Income** and **Expense** (with Bank vs. Hand Cash split), **Bank Account** balance (both total and usable after ₹2,000 minimum), **Hand Cash (Purse)** balance, and combined **Total Balance** (including & after removing the ₹2,000 minimum).
- **Monthly Expense Charts:** Zero-dependency SVG **Category Donut Chart** and **Daily Spending Bar Chart** for the selected month.
- **Add / Edit Transactions:** Record **Expense** or **Income** in `₹`, choose **Bank (Online)** or **Hand Cash (Purse)**, enter any custom **Category**, pick a date, and add an optional note.
- **Transactions & Filters:** Filter monthly entries by **Type** (All / Expenses / Income), **Method** (All / Bank / Hand Cash), and **Category**, with **View Info**, **Edit**, and **Delete** options.
- **Category Breakdown:** Ranked spending and income bars by category for the selected month.
- **Offline Support:** Works offline via `manifest.json` and `sw.js`.

---

## Project Structure

```text
Personal_Expense_Tracker/
├── index.html      # App layout, side drawer, charts, and modal
├── style.css       # Mobile-first responsive styling
├── app.js          # Balances, SVG charts, filters, and localStorage
├── manifest.json   # PWA metadata and app icons
├── sw.js           # Service worker for offline caching
├── icon-192.png    # 192x192 app icon
├── icon-512.png    # 512x512 app icon
└── README.md       # Documentation
```

---

## Run Locally

Start a local HTTP server inside the project folder (Service Workers require HTTP/HTTPS, not `file://`):

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080` in your browser.
