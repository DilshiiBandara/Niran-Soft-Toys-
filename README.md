# Niran Soft Toys — Web Platform

A static storefront web platform for **Niran Soft Toys**, built for **GitHub Pages** with a warm beige aesthetic, a single unified font, oval-framed product and customer photos, a moving home product showcase, separated **Soft Toys** and **Gift Assortments** catalog sections, a soft toy size chart, customer reviews and snaps, and a top-right live shopping cart drawer.

---

## Features

* **Navigation & Shop Bar:** Quick links for **Home**, **About Us**, **Contact Us**, **Careers**, and **Shop** with separated categories for **Soft Toys** and **Gift Assortments** (Valentine's Day, Mother's Day, and special occasions).
* **Top-Right Shopping Cart:** Live item counter and subtotal in the top-right header with a slide-over cart drawer, quantity controls (`+` / `−`), item removal, `localStorage` persistence, and an order summary / WhatsApp handoff option.
* **Moving Home Showcase:** Continuous horizontal product strip in oval frames on the home page (pauses on hover and respects reduced-motion preferences).
* **Gift Assortment Column:** Dedicated highlight column pairing soft toys with chocolates for special occasions.
* **Soft Toy Size Chart:** Clear height/length reference table for Small, Medium, Large, and Extra Large plush toys.
* **Customer Reviews & Snaps:** Displays customer feedback and photos, plus an interactive review form saved in `localStorage`.

---

## Project Structure

```text
niran-soft-toys/
├── index.html      # Main landing page & storefront layout
├── styles.css      # Beige aesthetic, unified font, oval frames & layout styles
├── script.js       # Catalog items, filters, moving showcase, cart & reviews logic
└── README.md       # Project documentation & setup notes
