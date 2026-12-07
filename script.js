/* ==========================================================================
   Niran Soft Toys — Interactive Storefront & Catalog Script
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    CART: "niran_soft_toys_cart_v1",
    REVIEWS: "niran_soft_toys_reviews_v1",
  };

  // Optional WhatsApp number in international format without '+' or spaces (e.g., "94771234567")
  const WHATSAPP_NUMBER = "";

  // Default catalog data (update to match Niran Soft Toys listings)
  const DEFAULT_CATALOG = [
    {
      id: "toy-teddy-40",
      name: "Classic Cream Teddy Bear (40 cm)",
      category: "soft-toys",
      occasion: "everyday",
      price: 2850,
      size: "Medium (40 cm)",
      description: "Plush cream bear with stitched nose and warm ribbon.",
      image:
        "https://cdn.zeptonow.com/production/ik-seo/cms/product_variant/8cacda21-0e8f-4c96-af09-95b7d843441d/ToyTales-Teddy-Bear-Soft-Toy.png",
    },
    {
      id: "toy-bunny-55",
      name: "Long-Ear Bunny Plush (55 cm)",
      category: "soft-toys",
      occasion: "everyday",
      price: 3400,
      size: "Large (55 cm)",
      description: "Soft floppy-eared bunny ideal for bedtime hugs.",
      image:
        "https://cdn.zeptonow.com/production/ik-seo/cms/product_variant/8cacda21-0e8f-4c96-af09-95b7d843441d/ToyTales-Teddy-Bear-Soft-Toy.png",
    },
    {
      id: "toy-dino-22",
      name: "Mini Pocket Dino (22 cm)",
      category: "soft-toys",
      occasion: "everyday",
      price: 1650,
      size: "Small (22 cm)",
      description: "Compact soft dinosaur for kids and bags.",
      image:
        "https://cdn.zeptonow.com/production/ik-seo/cms/product_variant/8cacda21-0e8f-4c96-af09-95b7d843441d/ToyTales-Teddy-Bear-Soft-Toy.png",
    },
    {
      id: "toy-giant-85",
      name: "Giant Lounge Bear (85 cm)",
      category: "soft-toys",
      occasion: "special-occasions",
      price: 6200,
      size: "XL (85 cm)",
      description: "Oversized plush bear for milestone birthdays and surprises.",
      image:
        "https://cdn.zeptonow.com/production/ik-seo/cms/product_variant/8cacda21-0e8f-4c96-af09-95b7d843441d/ToyTales-Teddy-Bear-Soft-Toy.png",
    },
    {
      id: "pack-valentines",
      name: "Sweetheart Bear & Truffle Pack",
      category: "gift-assortments",
      occasion: "valentines",
      price: 4950,
      size: "30 cm Plush + Chocolates",
      description: "Gift-boxed plush bear with assorted chocolates for Valentine's Day.",
      image:
        "https://www.wishque.com/data/images/products/8857/56054684_214759206606_0.31658400-1721294254.jpg",
    },
    {
      id: "pack-mothers-day",
      name: "Warmth & Cocoa Mom Bundle",
      category: "gift-assortments",
      occasion: "mothers-day",
      price: 5200,
      size: "Pastel Plush + Chocolates",
      description: "Thoughtful Mother's Day plush and chocolate assortment.",
      image:
        "https://www.wishque.com/data/images/products/8857/56054684_214759206606_0.31658400-1721294254.jpg",
    },
    {
      id: "pack-special-occasions",
      name: "Celebration Plush & Chocolate Hamper",
      category: "gift-assortments",
      occasion: "special-occasions",
      price: 5500,
      size: "Assorted Plush + Chocolate Mix",
      description: "Curated gift pack for birthdays, anniversaries, and special occasions.",
      image:
        "https://www.wishque.com/data/images/products/8857/56054684_214759206606_0.31658400-1721294254.jpg",
    },
  ];

  const DEFAULT_REVIEWS = [
    {
      name: "Kavindi P.",
      rating: 5,
      text: "Very soft fabric and neat gift wrapping. The Valentine pack looked lovely.",
    },
    {
      name: "Tharindu S.",
      rating: 5,
      text: "Ordered a Mother's Day soft toy and chocolate bundle—delivered smoothly.",
    },
    {
      name: "Amaya R.",
      rating: 4,
      text: "The size chart made picking the right plush easy for a birthday gift.",
    },
  ];

  // Safe localStorage helpers
  function loadState(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveState(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota errors in restricted environments
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatLKR(amount) {
    return "LKR " + Number(amount || 0).toLocaleString("en-LK");
  }

  // App state
  let cart = loadState(STORAGE_KEYS.CART, []);
  let reviews = loadState(STORAGE_KEYS.REVIEWS, DEFAULT_REVIEWS);
  let activeFilter = "all";
  let searchQuery = "";

  // DOM references
  const drawer = document.getElementById("cart-drawer");
  const cartToggle = document.getElementById("cart-toggle");
  const cartClose = document.getElementById("cart-close");
  const cartItemsEl = document.getElementById("cart-items");
  const cartCountEl = document.getElementById("cart-count");
  const cartTotalEl = document.getElementById("cart-total");
  const drawerTotalEl = document.getElementById("drawer-total");
  const checkoutBtn = document.getElementById("checkout-btn");
  const checkoutMsgEl = document.getElementById("checkout-msg");

  const softToysGrid = document.getElementById("soft-toys-grid");
  const assortmentsGrid = document.getElementById("assortments-grid");
  const movingTrack = document.getElementById("moving-showcase-track");
  const reviewsListEl = document.getElementById("reviews-list");
  const reviewForm = document.getElementById("review-form");
  const contactForm = document.getElementById("contact-form");
  const careerForm = document.getElementById("career-form");
  const searchInput = document.getElementById("catalog-search");

  /* ------------------------------------------------------------------------
     1. Shopping Cart Management
     ------------------------------------------------------------------------ */
  function setDrawerOpen(open) {
    if (!drawer) return;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
  }

  function getCartTotals() {
    let total = 0;
    let count = 0;
    for (const item of cart) {
      total += Number(item.price) * Number(item.qty);
      count += Number(item.qty);
    }
    return { total, count };
  }

  function renderCart() {
    const { total, count } = getCartTotals();

    if (cartCountEl) cartCountEl.textContent = String(count);
    if (cartTotalEl) cartTotalEl.textContent = formatLKR(total);
    if (drawerTotalEl) drawerTotalEl.textContent = formatLKR(total);

    if (!cartItemsEl) return;
    cartItemsEl.innerHTML = "";

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<li class="reviewer">Your cart is currently empty.</li>`;
      return;
    }

    cart.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML = `
        <div>
          <div><strong>${escapeHtml(item.name)}</strong></div>
          <small>${formatLKR(item.price)} each</small>
        </div>
        <div style="display:flex;align-items:center;gap:0.35rem;">
          <button type="button" class="remove-btn qty-dec" data-index="${index}" aria-label="Decrease quantity">−</button>
          <span><strong>${item.qty}</strong></span>
          <button type="button" class="remove-btn qty-inc" data-index="${index}" aria-label="Increase quantity">+</button>
          <button type="button" class="remove-btn item-del" data-index="${index}" aria-label="Remove item">✕</button>
        </div>
      `;
      cartItemsEl.appendChild(li);
    });
  }

  function addToCart(name, price, openDrawer = true) {
    const cleanName = String(name || "").trim();
    const numericPrice = Number(price);
    if (!cleanName || Number.isNaN(numericPrice) || numericPrice <= 0) return;

    const existing = cart.find((item) => item.name === cleanName);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name: cleanName, price: numericPrice, qty: 1 });
    }

    saveState(STORAGE_KEYS.CART, cart);
    if (checkoutMsgEl) checkoutMsgEl.textContent = "";
    renderCart();
    if (openDrawer) setDrawerOpen(true);
  }

  // Delegate clicks on any ".add-btn" (static HTML or dynamically rendered cards)
  document.addEventListener("click", (event) => {
    const addBtn = event.target.closest(".add-btn");
    if (addBtn) {
      addToCart(addBtn.dataset.name, addBtn.dataset.price, true);
    }
  });

  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (event) => {
      const target = event.target;
      const idx = Number(target.dataset.index);
      if (Number.isNaN(idx) || !cart[idx]) return;

      if (target.classList.contains("qty-inc")) {
        cart[idx].qty += 1;
      } else if (target.classList.contains("qty-dec")) {
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      } else if (target.classList.contains("item-del")) {
        cart.splice(idx, 1);
      } else {
        return;
      }

      saveState(STORAGE_KEYS.CART, cart);
      renderCart();
    });
  }

  if (cartToggle) {
    cartToggle.addEventListener("click", () => {
      const isOpen = drawer && drawer.classList.contains("open");
      setDrawerOpen(!isOpen);
    });
  }

  if (cartClose) {
    cartClose.addEventListener("click", () => setDrawerOpen(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setDrawerOpen(false);
  });

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        if (checkoutMsgEl) checkoutMsgEl.textContent = "Add a soft toy or gift pack first.";
        return;
      }
      const { total } = getCartTotals();
      const lines = cart.map((item) => `• ${item.qty}x ${item.name} (${formatLKR(item.price * item.qty)})`);
      const summaryText = `Niran Soft Toys Order:\n${lines.join("\n")}\nTotal: ${formatLKR(total)}`;

      if (checkoutMsgEl) {
        checkoutMsgEl.textContent = `Order summary prepared (${formatLKR(total)}).`;
      }

      if (WHATSAPP_NUMBER) {
        const waUrl = `https://wa.me/${encodeURIComponent(WHATSAPP_NUMBER)}?text=${encodeURIComponent(summaryText)}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Separated Soft Toys & Gift Assortments + Moving Home Showcase
     ------------------------------------------------------------------------ */
  function createProductCard(item) {
    const occasionLabel =
      item.occasion === "valentines"
        ? "Valentine's Day"
        : item.occasion === "mothers-day"
        ? "Mother's Day"
        : item.occasion === "special-occasions"
        ? "Special Occasion"
        : item.category === "gift-assortments"
        ? "Gift Pack"
        : "Soft Toy";

    const article = document.createElement("article");
    article.className = "card";
    article.innerHTML = `
      <div class="oval-frame">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
      </div>
      <span class="badge">${escapeHtml(occasionLabel)}</span>
      <h3>${escapeHtml(item.name)}</h3>
      <p class="snap-caption">${escapeHtml(item.size)}</p>
      <p>${escapeHtml(item.description)}</p>
      <p class="price">${formatLKR(item.price)}</p>
      <button type="button" class="add-btn" data-name="${escapeHtml(item.name)}" data-price="${Number(item.price)}">
        Add to Cart
      </button>
    `;
    return article;
  }

  function matchesFilterAndSearch(item) {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.size.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (activeFilter === "all") return true;
    if (activeFilter === "soft-toys") return item.category === "soft-toys";
    if (activeFilter === "gift-assortments") return item.category === "gift-assortments";
    return item.occasion === activeFilter;
  }

  function renderCatalogSections() {
    const filtered = DEFAULT_CATALOG.filter(matchesFilterAndSearch);

    if (softToysGrid) {
      softToysGrid.innerHTML = "";
      const toys = filtered.filter((i) => i.category === "soft-toys");
      if (toys.length === 0) {
        softToysGrid.innerHTML = `<p class="reviewer">No soft toys match your current filter.</p>`;
      } else {
        toys.forEach((toy) => softToysGrid.appendChild(createProductCard(toy)));
      }
    }

    if (assortmentsGrid) {
      assortmentsGrid.innerHTML = "";
      const packs = filtered.filter((i) => i.category === "gift-assortments");
      if (packs.length === 0) {
        assortmentsGrid.innerHTML = `<p class="reviewer">No gift assortments match your current filter.</p>`;
      } else {
        packs.forEach((pack) => assortmentsGrid.appendChild(createProductCard(pack)));
      }
    }
  }

  function renderMovingShowcase() {
    if (!movingTrack) return;
    // Duplicate items so the horizontal drift loops smoothly
    const loopItems = [...DEFAULT_CATALOG, ...DEFAULT_CATALOG];
    movingTrack.innerHTML = "";

    loopItems.forEach((item) => {
      const slide = document.createElement("div");
      slide.className = "moving-slide";
      slide.innerHTML = `
        <div class="oval-frame oval-frame--sm">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
        </div>
        <span class="moving-caption">${escapeHtml(item.name)} — ${formatLKR(item.price)}</span>
      `;
      movingTrack.appendChild(slide);
    });
  }

  // Filter buttons (e.g., [data-filter="all" | "soft-toys" | "gift-assortments" | "valentines" | "mothers-day" | "special-occasions"])
  document.addEventListener("click", (event) => {
    const filterBtn = event.target.closest("[data-filter]");
    if (!filterBtn) return;

    activeFilter = filterBtn.dataset.filter || "all";
    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn === filterBtn);
    });
    renderCatalogSections();
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value || "";
      renderCatalogSections();
    });
  }

  /* ------------------------------------------------------------------------
     3. Customer Reviews & Forms (Reviews, Contact, Careers)
     ------------------------------------------------------------------------ */
  function renderReviews() {
    if (!reviewsListEl) return;
    reviewsListEl.innerHTML = "";

    reviews.forEach((rev) => {
      const safeRating = Math.min(5, Math.max(1, Number(rev.rating) || 5));
      const stars = "★".repeat(safeRating) + "☆".repeat(5 - safeRating);
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="stars" aria-label="${safeRating} out of 5 stars">${stars}</div>
        <p>"${escapeHtml(rev.text)}"</p>
        <div class="reviewer">— ${escapeHtml(rev.name)}</div>
      `;
      reviewsListEl.appendChild(card);
    });
  }

  if (reviewForm) {
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = document.getElementById("rev-name");
      const ratingInput = document.getElementById("rev-rating");
      const textInput = document.getElementById("rev-text");

      const name = nameInput ? nameInput.value.trim() : "";
      const rating = ratingInput ? Number(ratingInput.value) : 5;
      const text = textInput ? textInput.value.trim() : "";
      if (!name || !text) return;

      reviews.unshift({ name, rating, text });
      saveState(STORAGE_KEYS.REVIEWS, reviews);
      renderReviews();
      reviewForm.reset();
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const statusEl = document.getElementById("contact-status");
      if (statusEl) {
        statusEl.textContent = "Thank you! Your message has been received.";
      }
      contactForm.reset();
    });
  }

  if (careerForm) {
    careerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const statusEl = document.getElementById("career-status");
      if (statusEl) {
        statusEl.textContent = "Application note saved. We will review your interest.";
      }
      careerForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     4. Initial Render
     ------------------------------------------------------------------------ */
  renderCart();
  renderCatalogSections();
  renderMovingShowcase();
  renderReviews();
})();
