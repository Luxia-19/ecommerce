const INITIAL_PRODUCTS = [
  // --- Category: Writing Instruments ---
  {
    id: 1,
    sku: "SCH-WRI-001",
    name: "Cedar Wood HB Graphite Pencils (Pack of 12)",
    category: "writing",
    categoryName: "Writing Instruments",
    price: 3.49,
    stock: 45,
    emoji: "✏️",
    description: "Classic hexagonal cedar wood pencils with break-resistant graphite core and non-smear latex-free erasers.",
    features: ["Break-resistant bonded lead", "Easy to sharpen", "Non-toxic AP certified", "Classroom staple"]
  },
  {
    id: 2,
    sku: "SCH-WRI-002",
    name: "Retractable Ballpoint Pens (Pack of 10, Black & Blue)",
    category: "writing",
    categoryName: "Writing Instruments",
    price: 4.99,
    stock: 60,
    emoji: "🖊️",
    description: "Ultra-smooth 1.0mm medium point ballpoint pens with quick-drying oil-based ink that will not skip or blob.",
    features: ["1.0mm medium point", "Rubberized comfort grip", "Smear-resistant ink", "Durable steel clip"]
  },
  {
    id: 3,
    sku: "SCH-WRI-003",
    name: "Fine Point 0.5mm Quick-Dry Gel Pens (Set of 6)",
    category: "writing",
    categoryName: "Writing Instruments",
    price: 6.29,
    stock: 28,
    emoji: "🖋️",
    description: "Precision Japanese-style needle tip gel pens with archival pigment ink that dries in under 1 second.",
    features: ["0.5mm needle point", "Zero bleed-through", "Ergonomic matte barrel", "Refillable design"]
  },
  {
    id: 4,
    sku: "SCH-WRI-004",
    name: "Mechanical Drafting Pencil 0.7mm with Lead Refill",
    category: "writing",
    categoryName: "Writing Instruments",
    price: 5.75,
    stock: 20,
    emoji: "📐",
    description: "Durable aluminum barrel mechanical pencil with knurled non-slip metal grip and bonus 2B lead reservoir tube.",
    features: ["Metal pocket clip", "Brass 3-jaw chuck mechanism", "Eraser under cap", "Includes 30 lead refills"]
  },
  {
    id: 5,
    sku: "SCH-WRI-005",
    name: "Fineliner Micro-Tip Pens 0.4mm (Assorted 8-Color)",
    category: "writing",
    categoryName: "Writing Instruments",
    price: 8.50,
    stock: 14,
    emoji: "🖍️",
    description: "Metal-clad porous felt tip pens ideal for bullet journaling, color-coded study notes, and technical sketches.",
    features: ["Water-based ink", "Long cap-off time", "Vibrant colors", "Metal jacketed tip"]
  },
  {
    id: 6,
    sku: "SCH-WRI-006",
    name: "Classic Brass Fountain Pen with Cartridge Converter",
    category: "writing",
    categoryName: "Writing Instruments",
    price: 14.99,
    stock: 0, // Out of stock demo to test validation rules!
    emoji: "✒️",
    description: "Handcrafted brass fountain pen with gold-plated stainless steel medium nib. (Currently out of stock).",
    features: ["Solid brass construction", "Refillable piston converter", "Smooth flow feed", "Collectors edition"]
  },

  // --- Category: Paper & Notebooks ---
  {
    id: 7,
    sku: "SCH-PAP-001",
    name: "A5 College-Ruled Hardcover Notebook (160 Pages)",
    category: "paper",
    categoryName: "Paper & Notebooks",
    price: 5.99,
    stock: 40,
    emoji: "📓",
    description: "100 GSM bleed-resistant cream acid-free paper with durable vegan leather hardcover, elastic closure and ribbon.",
    features: ["100 GSM thick paper", "Lay-flat 180° binding", "Expandable inner pocket", "Numbered pages"]
  },
  {
    id: 8,
    sku: "SCH-PAP-002",
    name: "A4 Spiral Wirebound 5mm Graph Notebook",
    category: "paper",
    categoryName: "Paper & Notebooks",
    price: 4.50,
    stock: 35,
    emoji: "📒",
    description: "Grid quad-ruled notebook designed for mathematics, physics, lab work, and engineering drafting.",
    features: ["Micro-perforated sheets", "Double wirebound spine", "Poly spill-proof cover", "80 sheets / 160 pages"]
  },
  {
    id: 9,
    sku: "SCH-PAP-003",
    name: "3-Hole Punched Loose Leaf Filler Paper (200 Sheets)",
    category: "paper",
    categoryName: "Paper & Notebooks",
    price: 3.99,
    stock: 55,
    emoji: "📄",
    description: "Standard letter size college-ruled filler paper reinforced along the ring edge to prevent tearing from binders.",
    features: ["Reinforced mylar edge", "College ruled", "Clean white stock", "Fits all 3-ring binders"]
  },
  {
    id: 10,
    sku: "SCH-PAP-004",
    name: "Pastel Color Sticky Notes Cube (400 Sheets)",
    category: "paper",
    categoryName: "Paper & Notebooks",
    price: 3.29,
    stock: 75,
    emoji: "📑",
    description: "Soothing pastel sticky notes (76mm x 76mm) with strong water-based adhesive that removes cleanly without residue.",
    features: ["4 pastel colors", "Clean peel guarantee", "Zero curling", "Recycled paper"]
  },
  {
    id: 11,
    sku: "SCH-PAP-005",
    name: "Heavyweight Spiral Watercolor Sketchpad 300 GSM (9x12)",
    category: "paper",
    categoryName: "Paper & Notebooks",
    price: 9.95,
    stock: 12,
    emoji: "🎨",
    description: "Cold-press textured heavyweight paper suitable for watercolor, gouache, acrylic, and wet media washes.",
    features: ["300 GSM / 140 lb weight", "Acid-free cold press", "Sturdy cardboard backing", "Easy tear-out"]
  },
  {
    id: 12,
    sku: "SCH-PAP-006",
    name: "Ruled Study Flashcards / Index Cards 3x5 (Pack of 100)",
    category: "paper",
    categoryName: "Paper & Notebooks",
    price: 2.19,
    stock: 90,
    emoji: "📇",
    description: "Heavy commercial-weight cardstock index cards with top header guide line for vocabulary and exam prep.",
    features: ["Precision cut edges", "No ink bleeding", "Double-sided rule", "Convenient tuck box"]
  },

  // --- Category: Art & Drawing Materials ---
  {
    id: 13,
    sku: "SCH-ART-001",
    name: "Chisel-Tip Pastel Highlighters (Pack of 6 Assorted)",
    category: "art",
    categoryName: "Art & Drawing",
    price: 4.99,
    stock: 48,
    emoji: "🖍️",
    description: "Subtle pastel palette highlighters that enhance key notes without overwhelming eyes or bleeding through paper.",
    features: ["Double line widths (1-4mm)", "Non-toxic water ink", "Anti-dry out cap technology", "Soft aesthetic colors"]
  },
  {
    id: 14,
    sku: "SCH-ART-002",
    name: "Artist Quality Colored Pencils Tin Set (24 Colors)",
    category: "art",
    categoryName: "Art & Drawing",
    price: 11.99,
    stock: 22,
    emoji: "🎨",
    description: "Richly saturated soft-core colored pencils in a protective travel tin box, blending smoothly for shading.",
    features: ["3.8mm thick soft core", "High lightfastness", "Pre-sharpened", "Sturdy metal tin case"]
  },
  {
    id: 15,
    sku: "SCH-ART-003",
    name: "Dust-Free Vinyl Drafting Erasers (Pack of 3)",
    category: "art",
    categoryName: "Art & Drawing",
    price: 2.49,
    stock: 65,
    emoji: "🧼",
    description: "High-grade polymer erasers that roll debris into tidy strands without tearing paper surfaces.",
    features: ["Dust-rolling technology", "Phthalate and latex-free", "Protective paper sleeve", "Erases clean"]
  },
  {
    id: 16,
    sku: "SCH-ART-004",
    name: "Polymer Triangular Pencil Cap Erasers (Pack of 20)",
    category: "art",
    categoryName: "Art & Drawing",
    price: 1.99,
    stock: 60,
    emoji: "🔺",
    description: "Snug-fitting pencil top erasers designed to replace worn out pencil tips with long-lasting clean erasing.",
    features: ["Snug slip-on fit", "Angled corners for precision", "Assorted vibrant colors", "Non-abrasive"]
  },
  {
    id: 17,
    sku: "SCH-ART-005",
    name: "Acrylic Color Tube Studio Starter Set (12 Colors x 12ml)",
    category: "art",
    categoryName: "Art & Drawing",
    price: 12.50,
    stock: 3, // Low stock demo!
    emoji: "🎨",
    description: "Fast-drying, rich satin-finish acrylics formulated for paper, canvas, wood and plaster crafts. Only 3 left!",
    features: ["High pigment density", "Waterproof when dry", "Intermixable shades", "Certified non-toxic"]
  },
  {
    id: 18,
    sku: "SCH-ART-006",
    name: "Jumbo Triangular Wax Crayons for Students (Pack of 16)",
    category: "art",
    categoryName: "Art & Drawing",
    price: 3.89,
    stock: 42,
    emoji: "🖍️",
    description: "Thick triangular wax crayons that promote ergonomic tripod grip and will not roll off student desks.",
    features: ["Easy-to-hold triangle body", "Break-resistant wax", "Washable from most walls", "Rich pigments"]
  },

  // --- Category: Desk Tools & Fasteners ---
  {
    id: 19,
    sku: "SCH-TLS-001",
    name: "Dual-Hole Metal Wedge Pencil Sharpener",
    category: "tools",
    categoryName: "Desk Tools & Fasteners",
    price: 1.89,
    stock: 85,
    emoji: "⚙️",
    description: "Precision magnesium alloy sharpener with dynamic carbon steel blades for standard and jumbo pencils.",
    features: ["Machined aluminum alloy", "Standard & jumbo ports", "Replaceable blades", "Textured grip sides"]
  },
  {
    id: 20,
    sku: "SCH-TLS-002",
    name: "All-Metal Handheld Single-Hole Punch Plier",
    category: "tools",
    categoryName: "Desk Tools & Fasteners",
    price: 3.75,
    stock: 25,
    emoji: "🕳️",
    description: "Ergonomic chrome-plated single hole puncher with integrated waste reservoir catcher for scrap paper.",
    features: ["6mm round hole diameter", "Punches up to 8 sheets", "Built-in paper trap door", "Spring-action handle"]
  },
  {
    id: 21,
    sku: "SCH-TLS-003",
    name: "Ergonomic 5-Inch Student Safety Scissors with Ruler Blade",
    category: "tools",
    categoryName: "Desk Tools & Fasteners",
    price: 2.99,
    stock: 40,
    emoji: "✂️",
    description: "Blunt rounded tip safety scissors with centimeter markings etched into stainless steel blades.",
    features: ["Blunt safety tip", "Stainless steel blades", "Ambidextrous soft grip", "Built-in blade ruler"]
  },
  {
    id: 22,
    sku: "SCH-TLS-004",
    name: "All-Purpose Washable Clear Glue Sticks (40g x 4-Pack)",
    category: "tools",
    categoryName: "Desk Tools & Fasteners",
    price: 4.29,
    stock: 50,
    emoji: "🧪",
    description: "Goes on smooth, dries completely transparent, acid-free, photo-safe and washes easily out of clothing.",
    features: ["Washable formula", "Dries 100% clear", "Twist-up base dispenser", "Safe for paper & photos"]
  },
  {
    id: 23,
    sku: "SCH-TLS-005",
    name: "Compact Heavy-Duty Metal Desktop Stapler with 1000 Staples",
    category: "tools",
    categoryName: "Desk Tools & Fasteners",
    price: 6.99,
    stock: 18,
    emoji: "📎",
    description: "Durable steel stapler with rubberized base pad. Includes a starter pack of 1,000 standard 26/6 staples.",
    features: ["25-sheet bind capacity", "Quick-load spring track", "Dual anvil for pinning", "Includes 1,000 staples"]
  },

  // --- Category: Geometry & Measurement ---
  {
    id: 24,
    sku: "SCH-TLS-006",
    name: "8-Piece Metal Geometry Compass & Math Tool Set",
    category: "geometry",
    categoryName: "Geometry & Measurement",
    price: 7.49,
    stock: 30,
    emoji: "📐",
    description: "All-in-one student math set: metal compass, divider, 15cm ruler, set squares, protractor, pencil & sharpener.",
    features: ["Protective metal tin case", "Heavy cast metal compass", "Shatterproof clear acrylic tools", "Matte silver finish"]
  }
];

// =============================================================================
// PRODUCT PHOTOS (real images, matched by SKU)
// Free-licence photos (Flickr / Wikimedia / Rawpixel via Openverse).
// Products without an entry keep showing their emoji.
// =============================================================================
const PRODUCT_IMAGES = {
  "SCH-WRI-001": "https://live.staticflickr.com/2388/2376598010_9543d6a12b_b.jpg",   // Dvortygirl (CC BY-SA)
  "SCH-WRI-002": "https://live.staticflickr.com/6235/6254309223_442ef5fa4c_b.jpg",   // Emilio_13 (CC BY-SA)
  "SCH-WRI-003": "https://upload.wikimedia.org/wikipedia/commons/8/85/Gel_pen_versus_ballpoint_pen.jpg", // Intellectualrunoff (CC BY-SA)
  "SCH-WRI-004": "https://upload.wikimedia.org/wikipedia/commons/e/e0/Faber-Castell_Poly_mechanical_pencil.png", // Netto-kun11 (CC BY-SA)
  "SCH-WRI-005": "https://live.staticflickr.com/3701/12541184863_54e96b9cda_b.jpg",  // alicegop (CC BY)
  "SCH-WRI-006": "https://live.staticflickr.com/7201/6943896489_c58e3612ec_b.jpg",   // rmhowie (CC BY-SA)
  "SCH-PAP-001": "https://live.staticflickr.com/4003/4371740652_3444ccb980_b.jpg",   // simonov (CC BY-SA)
  "SCH-PAP-002": "https://live.staticflickr.com/54/107326142_590ed83e22_b.jpg",      // Hey Paul (CC BY)
  "SCH-PAP-003": "https://live.staticflickr.com/1451/26236921882_526d181a84.jpg",    // FreePhoto.cc (CC0)
  "SCH-PAP-004": "https://live.staticflickr.com/7434/13903379060_ab3d40064b_b.jpg",  // flazingo_photos (CC BY-SA)
  "SCH-PAP-006": "https://live.staticflickr.com/5018/5723481678_04d9882255_b.jpg",   // Rameshng (CC BY-SA)
  "SCH-ART-001": "https://live.staticflickr.com/5255/5418401602_b78817bab2_b.jpg",   // photosteve101 (CC BY)
  "SCH-ART-002": "https://live.staticflickr.com/4043/4268864706_a9387f7ba2_b.jpg",   // Horia Varlan (CC BY)
  "SCH-ART-003": "https://live.staticflickr.com/3201/3005650135_1aa4822f2a_b.jpg",   // shawncampbell (CC BY)
  "SCH-ART-004": "https://live.staticflickr.com/1458/24325659405_0c1012ae8c_b.jpg",  // pixellaphoto (CC0)
  "SCH-ART-005": "https://live.staticflickr.com/48/154776197_8aa19464d7_b.jpg",      // malias (CC BY)
  "SCH-ART-006": "https://live.staticflickr.com/136/404298099_c60259d30a_b.jpg",     // chrismetcalfTV (CC BY)
  "SCH-TLS-001": "https://live.staticflickr.com/7233/7172380814_ba1ee2066e.jpg",     // Rubber Dragon (CC BY-SA)
  "SCH-TLS-003": "https://live.staticflickr.com/2597/3708293822_70be41ce99_b.jpg",   // James Bowe (CC BY)
  "SCH-TLS-004": "https://live.staticflickr.com/7836/46244472364_f599516905_b.jpg",  // carbsrule (Public Domain)
  "SCH-TLS-005": "https://live.staticflickr.com/1392/898329449_8188879dca_b.jpg",    // Afroswede (CC BY)
  "SCH-TLS-006": "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA2L2pvYjk0Ny0xMDEteC5qcGc.jpg" // Rawpixel (CC0)
  // SCH-PAP-005 (sketchpad) and SCH-TLS-002 (hole punch): no good free photo found, emoji is used
};

// Returns the image URL for a product: its own `image` field first, then the SKU map
function getProductImage(p) {
  return p.image || PRODUCT_IMAGES[p.sku] || "";
}

// Makes product names safe to put inside alt=""
function escapeAttr(str) {
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

// Initial seeded orders for staff management testing
const INITIAL_ORDERS = [
  {
    id: "ORD-94812",
    date: "2026-11-16 14:22",
    customer: {
      name: "Dara Sovann",
      email: "dara.sovann@example.edu",
      phone: "+855 12 345 678",
      address: "No. 45, St 214, Daun Penh, Phnom Penh"
    },
    paymentMethod: "Cash on Delivery",
    items: [
      { id: 1, name: "Cedar Wood HB Graphite Pencils (Pack of 12)", price: 3.49, qty: 2 },
      { id: 7, name: "A5 College-Ruled Hardcover Notebook (160 Pages)", price: 5.99, qty: 1 }
    ],
    subtotal: 12.97,
    shipping: 4.99,
    tax: 1.04,
    total: 19.00,
    status: "Pending" // Pending -> Paid -> Shipped -> Delivered (or Cancelled)
  },
  {
    id: "ORD-94801",
    date: "2026-11-15 09:10",
    customer: {
      name: "Sophea Chea",
      email: "sophea.chea@school.org",
      phone: "+855 77 889 900",
      address: "Building B, Toul Kork Education Campus, Phnom Penh"
    },
    paymentMethod: "Card / Digital Payment",
    items: [
      { id: 14, name: "Artist Quality Colored Pencils Tin Set (24 Colors)", price: 11.99, qty: 2 },
      { id: 11, name: "Heavyweight Spiral Watercolor Sketchpad (9x12)", price: 9.95, qty: 2 },
      { id: 24, name: "8-Piece Metal Geometry Compass Set", price: 7.49, qty: 1 }
    ],
    subtotal: 51.37,
    shipping: 0.00, // Free shipping
    tax: 4.11,
    total: 55.48,
    status: "Paid"
  },
  {
    id: "ORD-94750",
    date: "2026-11-14 16:45",
    customer: {
      name: "Vannak Lim",
      email: "vannak.lim@tech.gov",
      phone: "+855 92 111 222",
      address: "128 Russian Federation Blvd, Phnom Penh"
    },
    paymentMethod: "Cash on Delivery",
    items: [
      { id: 23, name: "Compact Heavy-Duty Metal Desktop Stapler", price: 6.99, qty: 1 },
      { id: 2, name: "Retractable Ballpoint Pens (Pack of 10)", price: 4.99, qty: 3 }
    ],
    subtotal: 21.96,
    shipping: 4.99,
    tax: 1.76,
    total: 28.71,
    status: "Shipped"
  }
];

// =============================================================================
// 2. STORAGE ENGINE & STATE MANAGEMENT
// =============================================================================
const STORAGE = {
  getProducts() {
    const raw = localStorage.getItem("educraft_products");
    if (!raw) {
      localStorage.setItem("educraft_products", JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return INITIAL_PRODUCTS;
    }
  },

  saveProducts(products) {
    localStorage.setItem("educraft_products", JSON.stringify(products));
    window.dispatchEvent(new Event("educraft_inventory_changed"));
  },

  getProductById(id) {
    const products = this.getProducts();
    return products.find(p => p.id === Number(id));
  },

  updateStock(productId, newStock) {
    const products = this.getProducts();
    const idx = products.findIndex(p => p.id === Number(productId));
    if (idx !== -1) {
      products[idx].stock = Math.max(0, parseInt(newStock, 10) || 0);
      this.saveProducts(products);
      return products[idx];
    }
    return null;
  },

  updatePrice(productId, newPrice) {
    const products = this.getProducts();
    const idx = products.findIndex(p => p.id === Number(productId));
    if (idx !== -1) {
      products[idx].price = Math.max(0.01, parseFloat(newPrice) || 0);
      this.saveProducts(products);
      return products[idx];
    }
    return null;
  },

  addProduct(newProduct) {
    const products = this.getProducts();
    const id = Date.now();
    const product = {
      id,
      sku: newProduct.sku || `SCH-${newProduct.category.substring(0,3).toUpperCase()}-${Math.floor(100+Math.random()*900)}`,
      name: newProduct.name,
      category: newProduct.category,
      categoryName: newProduct.categoryName || newProduct.category,
      price: parseFloat(newProduct.price) || 0.99,
      stock: parseInt(newProduct.stock, 10) || 0,
      emoji: newProduct.emoji || "📦",
      description: newProduct.description || "School supply item.",
      features: newProduct.features || ["Classroom certified", "Standard quality"]
    };
    products.unshift(product);
    this.saveProducts(products);
    return product;
  },

  // Cart operations
  getCart() {
    const raw = localStorage.getItem("educraft_cart");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },

  saveCart(cart) {
    localStorage.setItem("educraft_cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("educraft_cart_changed"));
    this.updateCartBadge();
  },

  addToCart(productId, qtyToAdd = 1) {
    const product = this.getProductById(productId);
    if (!product) {
      App.toast("Product not found!", "danger");
      return false;
    }
    if (product.stock <= 0) {
      App.toast(`Sorry, "${product.name}" is sold out!`, "danger");
      return false;
    }

    const cart = this.getCart();
    const existing = cart.find(item => item.productId === Number(productId));
    const currentQtyInCart = existing ? existing.qty : 0;
    const targetQty = currentQtyInCart + Number(qtyToAdd);

    if (targetQty > product.stock) {
      App.toast(`Only ${product.stock} units available in stock. Cannot add more!`, "warning");
      return false;
    }

    if (existing) {
      existing.qty = targetQty;
    } else {
      cart.push({ productId: Number(productId), qty: Number(qtyToAdd) });
    }

    this.saveCart(cart);
    App.toast(`Added ${qtyToAdd}x "${product.name}" to your cart!`, "success");
    return true;
  },

  updateCartQty(productId, newQty) {
    const product = this.getProductById(productId);
    const cart = this.getCart();
    const item = cart.find(i => i.productId === Number(productId));
    if (!item) return;

    newQty = parseInt(newQty, 10);
    if (isNaN(newQty) || newQty <= 0) {
      this.removeFromCart(productId);
      return;
    }

    if (product && newQty > product.stock) {
      item.qty = product.stock;
      App.toast(`Maximum available stock is ${product.stock} units.`, "warning");
    } else {
      item.qty = newQty;
    }

    this.saveCart(cart);
  },

  removeFromCart(productId) {
    let cart = this.getCart();
    cart = cart.filter(i => i.productId !== Number(productId));
    this.saveCart(cart);
    App.toast("Item removed from cart.", "success");
  },

  clearCart() {
    localStorage.removeItem("educraft_cart");
    this.updateCartBadge();
  },

  getCartCount() {
    const cart = this.getCart();
    return cart.reduce((sum, item) => sum + item.qty, 0);
  },

  updateCartBadge() {
    const count = this.getCartCount();
    document.querySelectorAll("#cartCount, .cart-badge").forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? "inline-flex" : "inline-flex";
    });
  },

  // Orders operations
  getOrders() {
    const raw = localStorage.getItem("educraft_orders");
    if (!raw) {
      localStorage.setItem("educraft_orders", JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return INITIAL_ORDERS;
    }
  },

  saveOrders(orders) {
    localStorage.setItem("educraft_orders", JSON.stringify(orders));
    window.dispatchEvent(new Event("educraft_orders_changed"));
  },

  createOrder(customerData, paymentMethod) {
    const cart = this.getCart();
    if (cart.length === 0) {
      App.toast("Your cart is empty!", "danger");
      return null;
    }

    const products = this.getProducts();
    const orderItems = [];
    let subtotal = 0;

    // Concurrency / Stock verification gatekeeper (Section 2 & 3 of Blueprint)
    for (const item of cart) {
      const prod = products.find(p => p.id === item.productId);
      if (!prod) continue;
      if (prod.stock < item.qty) {
        App.toast(`Checkout blocked: Not enough stock for "${prod.name}" (Available: ${prod.stock})`, "danger");
        return null;
      }
      // Price Snapshotting at this exact moment
      orderItems.push({
        id: prod.id,
        sku: prod.sku,
        name: prod.name,
        price: prod.price,
        qty: item.qty
      });
      subtotal += prod.price * item.qty;
    }

    // Atomic inventory deduction
    for (const item of cart) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        prod.stock -= item.qty;
      }
    }
    this.saveProducts(products);

    const shipping = subtotal >= 35.0 ? 0.0 : 4.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + shipping + tax) * 100) / 100;

    const newOrder = {
      id: "ORD-" + Math.floor(10000 + Math.random() * 90000),
      date: new Date().toISOString().replace("T", " ").substring(0, 16),
      customer: customerData,
      paymentMethod: paymentMethod || "Cash on Delivery",
      items: orderItems,
      subtotal: Math.round(subtotal * 100) / 100,
      shipping: shipping,
      tax: tax,
      total: total,
      status: "Pending" // Initial state
    };

    const orders = this.getOrders();
    orders.unshift(newOrder);
    this.saveOrders(orders);

    // Clear cart after checkout
    this.clearCart();
    return newOrder;
  },

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return false;

    const oldStatus = order.status;
    order.status = newStatus;

    // Rule: Moving an order to Cancelled must trigger automatic stock restoration
    if (newStatus === "Cancelled" && oldStatus !== "Cancelled") {
      const products = this.getProducts();
      order.items.forEach(item => {
        const prod = products.find(p => p.id === item.id);
        if (prod) {
          prod.stock += item.qty;
        }
      });
      this.saveProducts(products);
      App.toast(`Order ${orderId} cancelled: Restored ${order.items.length} items to inventory.`, "warning");
    }

    this.saveOrders(orders);
    return true;
  }
};

// =============================================================================
// 3. UI CONTROLLER & APP COMPONENT
// =============================================================================
const App = {
  init() {
    STORAGE.updateCartBadge();
    this.setupToastContainer();

    // Auto-detect page and mount logic
    if (document.getElementById("catalogGrid")) {
      this.initCatalog();
    }
    if (document.getElementById("productDetailView")) {
      this.initProductDetail();
    }
    if (document.getElementById("cartItemsTable")) {
      this.initCartPage();
    }
    if (document.getElementById("checkoutForm")) {
      this.initCheckoutPage();
    }
    if (document.getElementById("orderReceiptView")) {
      this.initOrderConfirmation();
    }
    if (document.getElementById("adminDashboard")) {
      this.initAdminDashboard();
    }
    if (document.getElementById("adminInventoryTable")) {
      this.initAdminInventory();
    }
    if (document.getElementById("adminOrdersTable")) {
      this.initAdminOrders();
    }

    // Global listener for cross-tab or cart updates
    window.addEventListener("educraft_cart_changed", () => {
      STORAGE.updateCartBadge();
      if (document.getElementById("cartItemsTable")) this.renderCart();
      if (document.getElementById("checkoutSummaryItems")) this.renderCheckoutSummary();
    });
  },

  setupToastContainer() {
    if (!document.getElementById("toast-container")) {
      const div = document.createElement("div");
      div.id = "toast-container";
      document.body.appendChild(div);
    }
  },

  toast(message, type = "success") {
    this.setupToastContainer();
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "✓";
    if (type === "warning") icon = "⚠️";
    if (type === "danger") icon = "✕";

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  },

  // ---------------------------------------------------------------------------
  // CATALOG (Index & Products List)
  // ---------------------------------------------------------------------------
  initCatalog() {
    const grid = document.getElementById("catalogGrid");
    const categoryPills = document.querySelectorAll(".category-pill");
    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");
    const countDisplay = document.getElementById("itemCountDisplay");

    let currentCategory = "all";
    let searchQuery = "";
    let sortBy = "default";

    // Read category from URL params if present
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("category")) {
      currentCategory = urlParams.get("category");
    }

    const render = () => {
      let products = STORAGE.getProducts();

      // Category filter
      if (currentCategory !== "all") {
        products = products.filter(p => p.category === currentCategory);
      }

      // Search filter
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase().trim();
        products = products.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.categoryName.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }

      // Sort
      if (sortBy === "price-asc") {
        products.sort((a, b) => a.price - b.price);
      } else if (sortBy === "price-desc") {
        products.sort((a, b) => b.price - a.price);
      } else if (sortBy === "name-asc") {
        products.sort((a, b) => a.name.localeCompare(b.name));
      } else if (sortBy === "stock-desc") {
        products.sort((a, b) => b.stock - a.stock);
      }

      if (countDisplay) {
        countDisplay.textContent = `Showing ${products.length} products`;
      }

      if (products.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: #fff; border-radius: var(--radius-lg); border: 1px dashed var(--border);">
            <div style="font-size: 3rem; margin-bottom: 12px;">🔍</div>
            <h3>No products found</h3>
            <p class="text-muted" style="margin-bottom: 20px;">Try adjusting your keyword search or category filter.</p>
            <button class="btn btn-outline" onclick="location.reload()">Reset All Filters</button>
          </div>
        `;
        return;
      }

      grid.innerHTML = products.map(p => {
        let stockBadge = `<span class="badge-stock badge-in-stock">In Stock (${p.stock})</span>`;
        let buttonDisabled = "";
        let buttonText = "Add to Cart";

        if (p.stock === 0) {
          stockBadge = `<span class="badge-stock badge-out-of-stock">Sold Out</span>`;
          buttonDisabled = "disabled";
          buttonText = "Sold Out";
        } else if (p.stock <= 5) {
          stockBadge = `<span class="badge-stock badge-low-stock">Only ${p.stock} Left!</span>`;
        }

        return `
          <div class="product-card" data-id="${p.id}">
            <a href="product-detail.html?id=${p.id}" class="product-thumb-wrap">
              ${stockBadge}
              <div class="product-emoji">${p.emoji}</div>
              ${getProductImage(p) ? `
                <img class="product-img"
                     src="${getProductImage(p)}"
                     alt="${escapeAttr(p.name)}"
                     loading="lazy"
                     onerror="this.remove()">` : ""}
            </a>
            <div class="product-body">
              <span class="product-category-tag">${p.categoryName}</span>
              <h3 class="product-title">
                <a href="product-detail.html?id=${p.id}">${p.name}</a>
              </h3>
              <p class="product-desc-snippet">${p.description}</p>
              <div class="product-footer">
                <div class="product-price">$${p.price.toFixed(2)}</div>
                <div class="flex gap-2">
                  <a href="product-detail.html?id=${p.id}" class="btn btn-outline btn-sm">View</a>
                  <button class="btn btn-primary btn-sm btn-add-cart" 
                          data-id="${p.id}" 
                          ${buttonDisabled}>
                    ${buttonText}
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join("");

      // Bind Add to Cart buttons
      grid.querySelectorAll(".btn-add-cart").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const pid = btn.getAttribute("data-id");
          STORAGE.addToCart(pid, 1);
        });
      });
    };

    // Category button clicks
    categoryPills.forEach(pill => {
      const cat = pill.getAttribute("data-category");
      if (cat === currentCategory) {
        pill.classList.add("active");
      } else {
        pill.classList.remove("active");
      }
      pill.addEventListener("click", () => {
        categoryPills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        currentCategory = cat;
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        render();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        sortBy = e.target.value;
        render();
      });
    }

    render();
  },

  // ---------------------------------------------------------------------------
  // PRODUCT DETAIL PAGE
  // ---------------------------------------------------------------------------
  initProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const pid = urlParams.get("id") || 1;
    const product = STORAGE.getProductById(pid);

    if (!product) {
      document.getElementById("productDetailView").innerHTML = `
        <div class="container" style="padding: 60px 0; text-align: center;">
          <h2>Product Not Found</h2>
          <p class="text-muted">The requested item ID is invalid or has been removed.</p>
          <a href="products.html" class="btn btn-primary" style="margin-top: 16px;">Back to Catalog</a>
        </div>
      `;
      return;
    }

    // Populate UI
    document.getElementById("detailTitle").textContent = product.name;
    document.getElementById("detailSku").textContent = product.sku;
    document.getElementById("detailCategory").textContent = product.categoryName;
    document.getElementById("detailPrice").textContent = `$${product.price.toFixed(2)}`;
    document.getElementById("detailEmoji").textContent = product.emoji;

    const detailImg = document.getElementById("detailImage");
    const imgUrl = getProductImage(product);
    if (detailImg && imgUrl) {
      detailImg.src = imgUrl;
      detailImg.alt = product.name;
      detailImg.style.display = "block";
      detailImg.onerror = () => { detailImg.style.display = "none"; };
    }

    document.getElementById("detailDesc").textContent = product.description;

    const stockBadge = document.getElementById("detailStockBadge");
    const stockMsg = document.getElementById("detailStockCount");
    const addBtn = document.getElementById("btnDetailAddToCart");
    const qtyInput = document.getElementById("detailQtyInput");

    if (product.stock === 0) {
      stockBadge.className = "badge-stock badge-out-of-stock";
      stockBadge.textContent = "Sold Out";
      stockMsg.textContent = "Out of Stock";
      stockMsg.style.color = "var(--danger)";
      addBtn.disabled = true;
      addBtn.textContent = "Currently Unavailable";
      qtyInput.disabled = true;
      qtyInput.value = 0;
    } else if (product.stock <= 5) {
      stockBadge.className = "badge-stock badge-low-stock";
      stockBadge.textContent = "Low Stock";
      stockMsg.textContent = `Hurry, only ${product.stock} units remaining!`;
      stockMsg.style.color = "var(--warning)";
      qtyInput.max = product.stock;
    } else {
      stockBadge.className = "badge-stock badge-in-stock";
      stockBadge.textContent = "In Stock";
      stockMsg.textContent = `${product.stock} units available in local warehouse`;
      stockMsg.style.color = "var(--success)";
      qtyInput.max = product.stock;
    }

    // Features list
    const featList = document.getElementById("detailFeatures");
    if (featList && product.features) {
      featList.innerHTML = product.features.map(f => `<li>✓ ${f}</li>`).join("");
    }

    // Stepper buttons
    const btnMinus = document.getElementById("btnDetailMinus");
    const btnPlus = document.getElementById("btnDetailPlus");

    if (btnMinus && btnPlus) {
      btnMinus.addEventListener("click", () => {
        let v = parseInt(qtyInput.value, 10) || 1;
        if (v > 1) qtyInput.value = v - 1;
      });
      btnPlus.addEventListener("click", () => {
        let v = parseInt(qtyInput.value, 10) || 1;
        if (v < product.stock) {
          qtyInput.value = v + 1;
        } else {
          App.toast(`Cannot exceed available stock (${product.stock} units).`, "warning");
        }
      });
    }

    // Add to cart click
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const qty = parseInt(qtyInput.value, 10) || 1;
        STORAGE.addToCart(product.id, qty);
      });
    }
  },

  // ---------------------------------------------------------------------------
  // SHOPPING CART PAGE (order.html / cart.html)
  // ---------------------------------------------------------------------------
  initCartPage() {
    this.renderCart();
  },

  renderCart() {
    const tableBody = document.querySelector("#cartItemsTable tbody");
    const emptyState = document.getElementById("cartEmptyState");
    const cartWrapper = document.getElementById("cartContentWrapper");
    const subtotalEl = document.getElementById("cartSubtotal");
    const shippingEl = document.getElementById("cartShipping");
    const taxEl = document.getElementById("cartTax");
    const totalEl = document.getElementById("cartGrandTotal");
    const shippingNotice = document.getElementById("freeShippingNotice");

    const cart = STORAGE.getCart();

    if (cart.length === 0) {
      if (emptyState) emptyState.style.display = "block";
      if (cartWrapper) cartWrapper.style.display = "none";
      return;
    }

    if (emptyState) emptyState.style.display = "none";
    if (cartWrapper) cartWrapper.style.display = "grid";

    let subtotal = 0;
    const rowsHtml = cart.map(item => {
      const p = STORAGE.getProductById(item.productId);
      if (!p) return "";
      const lineTotal = p.price * item.qty;
      subtotal += lineTotal;

      return `
        <tr data-pid="${p.id}">
          <td>
            <div class="flex items-center gap-3">
              <span style="font-size: 2rem; background: #f1f5f9; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; border-radius: 8px;">
                ${p.emoji}
              </span>
              <div>
                <a href="product-detail.html?id=${p.id}" class="font-bold">${p.name}</a>
                <div class="text-xs text-muted">SKU: ${p.sku} | In Stock: ${p.stock}</div>
              </div>
            </div>
          </td>
          <td>$${p.price.toFixed(2)}</td>
          <td>
            <div class="qty-stepper">
              <button class="qty-btn btn-cart-minus" data-id="${p.id}">−</button>
              <input type="number" class="qty-input cart-qty-val" data-id="${p.id}" value="${item.qty}" min="1" max="${p.stock}">
              <button class="qty-btn btn-cart-plus" data-id="${p.id}">+</button>
            </div>
          </td>
          <td class="font-bold">$${lineTotal.toFixed(2)}</td>
          <td class="text-right">
            <button class="btn btn-outline btn-sm btn-cart-remove" data-id="${p.id}" style="color: var(--danger); border-color: #fecaca;">
              ✕
            </button>
          </td>
        </tr>
      `;
    }).join("");

    tableBody.innerHTML = rowsHtml;

    // Recalculate totals
    const shipping = subtotal >= 35.0 ? 0.0 : 4.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)}`;

    if (shippingNotice) {
      if (subtotal >= 35.0) {
        shippingNotice.innerHTML = `<span style="color: var(--success); font-weight: 700;">🎉 You qualified for FREE Standard Delivery!</span>`;
      } else {
        const diff = (35.0 - subtotal).toFixed(2);
        shippingNotice.innerHTML = `<span>Add <strong>$${diff}</strong> more to unlock <strong>FREE Shipping</strong>!</span>`;
      }
    }

    // Attach event listeners
    tableBody.querySelectorAll(".btn-cart-minus").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-id");
        const item = cart.find(i => i.productId === Number(pid));
        if (item) STORAGE.updateCartQty(pid, item.qty - 1);
      });
    });

    tableBody.querySelectorAll(".btn-cart-plus").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-id");
        const item = cart.find(i => i.productId === Number(pid));
        if (item) STORAGE.updateCartQty(pid, item.qty + 1);
      });
    });

    tableBody.querySelectorAll(".cart-qty-val").forEach(input => {
      input.addEventListener("change", (e) => {
        const pid = input.getAttribute("data-id");
        STORAGE.updateCartQty(pid, e.target.value);
      });
    });

    tableBody.querySelectorAll(".btn-cart-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-id");
        STORAGE.removeFromCart(pid);
      });
    });
  },

  // ---------------------------------------------------------------------------
  // CHECKOUT PAGE
  // ---------------------------------------------------------------------------
  initCheckoutPage() {
    this.renderCheckoutSummary();

    const form = document.getElementById("checkoutForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fullName = document.getElementById("custName").value.trim();
      const email = document.getElementById("custEmail").value.trim();
      const phone = document.getElementById("custPhone").value.trim();
      const address = document.getElementById("custAddress").value.trim();
      const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value || "Cash on Delivery";

      if (!fullName || !email || !phone || !address) {
        App.toast("Please fill in all required shipping details.", "warning");
        return;
      }

      const customerData = { name: fullName, email, phone, address };
      const order = STORAGE.createOrder(customerData, paymentMethod);

      if (order) {
        App.toast("Order placed successfully! Redirecting...", "success");
        setTimeout(() => {
          window.location.href = `order-confirmation.html?orderId=${order.id}`;
        }, 1200);
      }
    });
  },

  renderCheckoutSummary() {
    const listEl = document.getElementById("checkoutSummaryItems");
    const subtotalEl = document.getElementById("chkSubtotal");
    const shippingEl = document.getElementById("chkShipping");
    const taxEl = document.getElementById("chkTax");
    const totalEl = document.getElementById("chkGrandTotal");

    if (!listEl) return;

    const cart = STORAGE.getCart();
    if (cart.length === 0) {
      listEl.innerHTML = `
        <div style="padding: 20px 0; text-align: center;" class="text-muted">
          Your cart is currently empty.
          <div style="margin-top: 10px;">
            <a href="products.html" class="btn btn-outline btn-sm">Shop Items</a>
          </div>
        </div>
      `;
      document.getElementById("btnPlaceOrder")?.setAttribute("disabled", "true");
      return;
    }

    let subtotal = 0;
    listEl.innerHTML = cart.map(item => {
      const p = STORAGE.getProductById(item.productId);
      if (!p) return "";
      const line = p.price * item.qty;
      subtotal += line;

      return `
        <div class="flex justify-between items-center text-sm" style="padding: 8px 0; border-bottom: 1px dashed var(--border);">
          <div>
            <div class="font-semibold">${p.name}</div>
            <div class="text-xs text-muted">Qty: ${item.qty} × $${p.price.toFixed(2)}</div>
          </div>
          <div class="font-bold">$${line.toFixed(2)}</div>
        </div>
      `;
    }).join("");

    const shipping = subtotal >= 35.0 ? 0.0 : 4.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)}`;
  },

  // ---------------------------------------------------------------------------
  // ORDER CONFIRMATION / RECEIPT
  // ---------------------------------------------------------------------------
  initOrderConfirmation() {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get("orderId");
    const orders = STORAGE.getOrders();
    const order = orders.find(o => o.id === orderId) || orders[0];

    if (!order) return;

    document.getElementById("confOrderId").textContent = order.id;
    document.getElementById("confOrderDate").textContent = order.date;
    document.getElementById("confCustName").textContent = order.customer.name;
    document.getElementById("confCustAddress").textContent = order.customer.address;
    document.getElementById("confCustContact").textContent = `${order.customer.phone} | ${order.customer.email}`;
    document.getElementById("confPayment").textContent = order.paymentMethod;
    document.getElementById("confTotal").textContent = `$${order.total.toFixed(2)}`;

    const itemsTbody = document.getElementById("confItemsList");
    if (itemsTbody) {
      itemsTbody.innerHTML = order.items.map(item => `
        <tr>
          <td>${item.name}</td>
          <td>${item.qty}</td>
          <td>$${item.price.toFixed(2)}</td>
          <td class="font-bold text-right">$${(item.price * item.qty).toFixed(2)}</td>
        </tr>
      `).join("");
    }
  },

  // ---------------------------------------------------------------------------
  // ADMIN DASHBOARD (admin-dashboard.html)
  // ---------------------------------------------------------------------------
  initAdminDashboard() {
    this.renderAdminDashboardMetrics();
    window.addEventListener("educraft_orders_changed", () => this.renderAdminDashboardMetrics());
    window.addEventListener("educraft_inventory_changed", () => this.renderAdminDashboardMetrics());
  },

  renderAdminDashboardMetrics() {
    const orders = STORAGE.getOrders();
    const products = STORAGE.getProducts();

    // Calculations
    const validOrders = orders.filter(o => o.status !== "Cancelled");
    const totalRev = validOrders.reduce((sum, o) => sum + o.total, 0);
    const lowStockCount = products.filter(p => p.stock <= 5).length;
    const activeSkuCount = products.length;

    // Metrics cards
    document.getElementById("kpiTotalSales").textContent = `$${totalRev.toFixed(2)}`;
    document.getElementById("kpiTotalOrders").textContent = orders.length;
    document.getElementById("kpiLowStock").textContent = lowStockCount;
    document.getElementById("kpiActiveSkus").textContent = activeSkuCount;

    // Status counts
    const pendingCount = orders.filter(o => o.status === "Pending").length;
    const paidCount = orders.filter(o => o.status === "Paid").length;
    const shippedCount = orders.filter(o => o.status === "Shipped").length;
    const deliveredCount = orders.filter(o => o.status === "Delivered").length;
    const cancelledCount = orders.filter(o => o.status === "Cancelled").length;

    document.getElementById("countPending").textContent = pendingCount;
    document.getElementById("countPaid").textContent = paidCount;
    document.getElementById("countShipped").textContent = shippedCount;
    document.getElementById("countDelivered").textContent = deliveredCount;
    document.getElementById("countCancelled").textContent = cancelledCount;

    // Recent orders table (top 5)
    const recentTable = document.querySelector("#adminRecentOrdersTable tbody");
    if (recentTable) {
      recentTable.innerHTML = orders.slice(0, 6).map(o => `
        <tr>
          <td class="font-bold">#${o.id}</td>
          <td>${o.date}</td>
          <td>
            <div class="font-semibold">${o.customer.name}</div>
            <div class="text-xs text-muted">${o.customer.phone}</div>
          </td>
          <td>${o.items.length} items</td>
          <td class="font-bold">$${o.total.toFixed(2)}</td>
          <td>
            <select class="status-select status-changer" data-order-id="${o.id}">
              <option value="Pending" ${o.status === "Pending" ? "selected" : ""}>Pending</option>
              <option value="Paid" ${o.status === "Paid" ? "selected" : ""}>Paid</option>
              <option value="Shipped" ${o.status === "Shipped" ? "selected" : ""}>Shipped</option>
              <option value="Delivered" ${o.status === "Delivered" ? "selected" : ""}>Delivered</option>
              <option value="Cancelled" ${o.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
            </select>
          </td>
        </tr>
      `).join("");

      recentTable.querySelectorAll(".status-changer").forEach(sel => {
        sel.addEventListener("change", (e) => {
          const oid = sel.getAttribute("data-order-id");
          STORAGE.updateOrderStatus(oid, e.target.value);
          App.toast(`Order #${oid} status changed to ${e.target.value}`, "success");
        });
      });
    }

    // Low stock items table
    const lowStockTbody = document.querySelector("#adminLowStockTable tbody");
    if (lowStockTbody) {
      const lowItems = products.filter(p => p.stock <= 5);
      if (lowItems.length === 0) {
        lowStockTbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding: 20px;">All items sufficiently stocked!</td></tr>`;
      } else {
        lowStockTbody.innerHTML = lowItems.map(p => `
          <tr>
            <td>
              <div class="flex items-center gap-2">
                <span>${p.emoji}</span>
                <span class="font-semibold">${p.name}</span>
              </div>
            </td>
            <td><code>${p.sku}</code></td>
            <td>$${p.price.toFixed(2)}</td>
            <td>
              <span class="badge-status ${p.stock === 0 ? "status-cancelled" : "status-pending"}">
                ${p.stock === 0 ? "OUT OF STOCK (0)" : `${p.stock} units left`}
              </span>
            </td>
            <td>
              <button class="btn btn-primary btn-sm btn-quick-restock" data-id="${p.id}" data-add="15">
                +15 Restock
              </button>
            </td>
          </tr>
        `).join("");

        lowStockTbody.querySelectorAll(".btn-quick-restock").forEach(btn => {
          btn.addEventListener("click", () => {
            const pid = btn.getAttribute("data-id");
            const toAdd = parseInt(btn.getAttribute("data-add"), 10) || 15;
            const currentP = STORAGE.getProductById(pid);
            if (currentP) {
              const updated = STORAGE.updateStock(pid, currentP.stock + toAdd);
              App.toast(`Restocked "${updated.name}" to ${updated.stock} units!`, "success");
            }
          });
        });
      }
    }
  },

  // ---------------------------------------------------------------------------
  // ADMIN INVENTORY PAGE (admin-inventory.html)
  // ---------------------------------------------------------------------------
  initAdminInventory() {
    const tableBody = document.querySelector("#adminInventoryTable tbody");
    const searchInput = document.getElementById("adminProductSearch");
    const categorySelect = document.getElementById("adminCategoryFilter");
    const openModalBtn = document.getElementById("btnOpenAddProductModal");
    const modal = document.getElementById("addProductModal");
    const closeModalBtn = document.getElementById("btnCloseModal");
    const addForm = document.getElementById("newProductForm");

    let query = "";
    let category = "all";

    const render = () => {
      let products = STORAGE.getProducts();

      if (category !== "all") {
        products = products.filter(p => p.category === category);
      }
      if (query.trim()) {
        const q = query.toLowerCase().trim();
        products = products.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.sku.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
        );
      }

      tableBody.innerHTML = products.map(p => `
        <tr data-pid="${p.id}">
          <td>
            <div class="flex items-center gap-3">
              <span style="font-size: 1.8rem;">${p.emoji}</span>
              <div>
                <div class="font-bold">${p.name}</div>
                <div class="text-xs text-muted">SKU: <code>${p.sku}</code></div>
              </div>
            </div>
          </td>
          <td><span class="category-pill" style="padding: 2px 10px; font-size: 0.75rem;">${p.categoryName}</span></td>
          <td>
            <div class="flex items-center gap-1">
              <span>$</span>
              <input type="number" step="0.01" class="form-control admin-price-input" 
                     data-id="${p.id}" value="${p.price.toFixed(2)}" 
                     style="width: 80px; padding: 4px 6px; height: 32px; font-size: 0.85rem;">
            </div>
          </td>
          <td>
            <div class="flex items-center gap-2">
              <input type="number" class="form-control admin-stock-input" 
                     data-id="${p.id}" value="${p.stock}" min="0" 
                     style="width: 70px; padding: 4px 6px; height: 32px; font-size: 0.85rem; font-weight: bold; text-align: center;">
              <button class="btn btn-outline btn-sm btn-add-five" data-id="${p.id}" title="Add 5 units">+5</button>
            </div>
          </td>
          <td>
            ${p.stock === 0 ? 
              `<span class="badge-status status-cancelled">Sold Out</span>` :
              (p.stock <= 5 ? `<span class="badge-status status-pending">Low (${p.stock})</span>` : `<span class="badge-status status-delivered">Available</span>`)}
          </td>
          <td class="text-right">
            <a href="product-detail.html?id=${p.id}" class="btn btn-outline btn-sm" target="_blank">Preview</a>
          </td>
        </tr>
      `).join("");

      // Bind inline stock edits
      tableBody.querySelectorAll(".admin-stock-input").forEach(inp => {
        inp.addEventListener("change", (e) => {
          const pid = inp.getAttribute("data-id");
          const updated = STORAGE.updateStock(pid, e.target.value);
          App.toast(`Stock for "${updated.name}" updated to ${updated.stock}!`, "success");
          render();
        });
      });

      // Bind inline price edits
      tableBody.querySelectorAll(".admin-price-input").forEach(inp => {
        inp.addEventListener("change", (e) => {
          const pid = inp.getAttribute("data-id");
          const updated = STORAGE.updatePrice(pid, e.target.value);
          App.toast(`Price for "${updated.name}" updated to $${updated.price.toFixed(2)}!`, "success");
        });
      });

      // Bind +5 quick button
      tableBody.querySelectorAll(".btn-add-five").forEach(btn => {
        btn.addEventListener("click", () => {
          const pid = btn.getAttribute("data-id");
          const p = STORAGE.getProductById(pid);
          if (p) {
            const updated = STORAGE.updateStock(pid, p.stock + 5);
            App.toast(`Restocked "${updated.name}" (+5 units)`, "success");
            render();
          }
        });
      });
    };

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        query = e.target.value;
        render();
      });
    }

    if (categorySelect) {
      categorySelect.addEventListener("change", (e) => {
        category = e.target.value;
        render();
      });
    }

    // Modal behavior
    if (openModalBtn && modal) {
      openModalBtn.addEventListener("click", () => modal.classList.add("open"));
      closeModalBtn.addEventListener("click", () => modal.classList.remove("open"));
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
    }

    if (addForm) {
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("newProdName").value.trim();
        const cat = document.getElementById("newProdCategory").value;
        const price = document.getElementById("newProdPrice").value;
        const stock = document.getElementById("newProdStock").value;
        const emoji = document.getElementById("newProdEmoji").value.trim() || "📦";
        const desc = document.getElementById("newProdDesc").value.trim();

        if (!name || !price) {
          App.toast("Please fill in product name and price.", "warning");
          return;
        }

        const categoryNames = {
          writing: "Writing Instruments",
          paper: "Paper & Notebooks",
          art: "Art & Drawing",
          tools: "Desk Tools & Fasteners",
          geometry: "Geometry & Measurement"
        };

        const created = STORAGE.addProduct({
          name,
          category: cat,
          categoryName: categoryNames[cat] || "Supplies",
          price,
          stock,
          emoji,
          description: desc
        });

        App.toast(`Product "${created.name}" created!`, "success");
        addForm.reset();
        modal.classList.remove("open");
        render();
      });
    }

    render();
  },

  // ---------------------------------------------------------------------------
  // ADMIN ORDERS PAGE (admin-orders.html)
  // ---------------------------------------------------------------------------
  initAdminOrders() {
    const tableBody = document.querySelector("#adminOrdersTable tbody");
    const statusFilter = document.getElementById("adminOrderStatusFilter");
    const searchInput = document.getElementById("adminOrderSearch");

    let currentFilter = "all";
    let query = "";

    const render = () => {
      let orders = STORAGE.getOrders();

      if (currentFilter !== "all") {
        orders = orders.filter(o => o.status === currentFilter);
      }

      if (query.trim()) {
        const q = query.toLowerCase().trim();
        orders = orders.filter(o => 
          o.id.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.email.toLowerCase().includes(q) ||
          o.customer.phone.toLowerCase().includes(q)
        );
      }

      if (orders.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted" style="padding: 40px;">No orders found matching criteria.</td></tr>`;
        return;
      }

      tableBody.innerHTML = orders.map(o => {
        let badgeClass = "status-pending";
        if (o.status === "Paid") badgeClass = "status-paid";
        if (o.status === "Shipped") badgeClass = "status-shipped";
        if (o.status === "Delivered") badgeClass = "status-delivered";
        if (o.status === "Cancelled") badgeClass = "status-cancelled";

        return `
          <tr>
            <td class="font-bold">#${o.id}</td>
            <td>${o.date}</td>
            <td>
              <div class="font-semibold">${o.customer.name}</div>
              <div class="text-xs text-muted">${o.customer.phone}</div>
              <div class="text-xs text-muted" style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${o.customer.address}</div>
            </td>
            <td>
              <details style="cursor: pointer;">
                <summary class="text-sm font-semibold text-muted">${o.items.length} items (click to view)</summary>
                <div style="font-size: 0.8rem; margin-top: 6px; padding: 8px; background: var(--bg-subtle); border-radius: 6px;">
                  ${o.items.map(i => `<div>• ${i.qty}x ${i.name} ($${i.price.toFixed(2)})</div>`).join("")}
                </div>
              </details>
            </td>
            <td><span class="text-xs font-semibold">${o.paymentMethod}</span></td>
            <td class="font-bold">$${o.total.toFixed(2)}</td>
            <td>
              <select class="status-select order-status-picker" data-id="${o.id}">
                <option value="Pending" ${o.status === "Pending" ? "selected" : ""}>Pending</option>
                <option value="Paid" ${o.status === "Paid" ? "selected" : ""}>Paid</option>
                <option value="Shipped" ${o.status === "Shipped" ? "selected" : ""}>Shipped</option>
                <option value="Delivered" ${o.status === "Delivered" ? "selected" : ""}>Delivered</option>
                <option value="Cancelled" ${o.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
              </select>
            </td>
          </tr>
        `;
      }).join("");

      tableBody.querySelectorAll(".order-status-picker").forEach(select => {
        select.addEventListener("change", (e) => {
          const oid = select.getAttribute("data-id");
          STORAGE.updateOrderStatus(oid, e.target.value);
          render();
        });
      });
    };

    if (statusFilter) {
      statusFilter.addEventListener("change", (e) => {
        currentFilter = e.target.value;
        render();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        query = e.target.value;
        render();
      });
    }

    window.addEventListener("educraft_orders_changed", render);
    render();
  }
};

// Start application when DOM is ready
document.addEventListener("DOMContentLoaded", () => App.init());

