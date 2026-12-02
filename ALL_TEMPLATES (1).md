# EduCraft School Supplies & Raw Materials — Complete E-Commerce Templates & Code Suite

> **Updated for School Supplies & Raw Materials.**
> Features 24 tangible stationery items across 5 categories, complete client-side JavaScript logic (`app.js`) with persistent `localStorage` cart, live stock verification, atomic checkout, and full Staff/Admin portal pages (`admin-dashboard.html`, `admin-inventory.html`, `admin-orders.html`).

---

## Table of Contents

- [Django Integration Architecture Guide (`DJANGO_GUIDE.md`)](#django_guidemd)
- [Unified External CSS Stylesheet (static/css/style.css) (`style.css`)](#stylecss)
- [Complete Client-Side Domain Logic & Cart Engine (static/js/app.js) (`app.js`)](#appjs)
- [Storefront Landing Page Template (templates/store/index.html) (`index.html`)](#indexhtml)
- [Complete 24-Item Catalog & Filter Template (templates/store/products.html) (`products.html`)](#productshtml)
- [Product Details Template (templates/store/product-detail.html) (`product-detail.html`)](#productdetailhtml)
- [Shopping Cart Template (templates/store/order.html) (`order.html`)](#orderhtml)
- [Checkout & Shipping Form Template (templates/store/checkout.html) (`checkout.html`)](#checkouthtml)
- [Order Confirmation & Receipt Template (templates/store/order-confirmation.html) (`order-confirmation.html`)](#orderconfirmationhtml)
- [Staff Portal Dashboard Template (templates/staff/admin-dashboard.html) (`admin-dashboard.html`)](#admindashboardhtml)
- [Staff Inventory & Stock Editor Template (templates/staff/admin-inventory.html) (`admin-inventory.html`)](#admininventoryhtml)
- [Staff Order Fulfillment & State Machine Template (templates/staff/admin-orders.html) (`admin-orders.html`)](#adminordershtml)

---

## Django Integration Architecture Guide (`DJANGO_GUIDE.md`)

```markdown
# EduCraft Supplies — Django E-Commerce Architecture & Integration Guide

This guide details how to integrate the remodeled **EduCraft School Supplies & Educational Materials** templates, CSS styling, and client-side logic into a production-grade Django web application, strictly following the **Project Design Blueprint**.

---

## 1. Directory Structure

Place the generated HTML templates and static assets in your Django app directory:

```text
my_ecommerce_project/
├── manage.py
├── ecommerce_project/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── store/                          # Main storefront app
│   ├── admin.py                    # Django admin configuration
│   ├── models.py                   # Product, Category, Order, OrderItem
│   ├── views.py                    # Storefront & Checkout views
│   ├── urls.py                     # Route patterns
│   └── templates/
│       └── store/
│           ├── base.html           # Master navigation & footer shell
│           ├── index.html          # Storefront landing page
│           ├── products.html       # Full 24-item catalog & filter sidebar
│           ├── product-detail.html # Item details & bounded quantity stepper
│           ├── order.html          # Interactive session shopping cart
│           ├── checkout.html       # Contact/shipping & atomic checkout
│           └── order-confirmation.html # Order receipt & tracking ID
├── staff_portal/                   # Staff/Admin dashboard app
│   ├── views.py                    # KPI metrics, inventory editor, fulfillment
│   ├── urls.py                     # Admin route patterns
│   └── templates/
│       └── staff_portal/
│           ├── admin-dashboard.html # Overview metrics & pipeline status
│           ├── admin-inventory.html # Real-time stock & price editor
│           └── admin-orders.html    # Order state machine fulfillment
└── static/
    ├── css/
    │   └── style.css               # Unified styling & design tokens
    └── js/
        └── app.js                  # Cart logic, stock gates, admin handlers
```

---

## 2. Django Models Architecture (`store/models.py`)

```python
from django.db import models
from django.core.validators import MinValueValidator

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    category = models.ForeignKey(Category, related_name='products', on_delete=models.CASCADE)
    sku = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    emoji = models.CharField(max_length=10, default="📦")
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0.01)])
    stock = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_in_stock(self):
        return self.stock > 0

    def __str__(self):
        return f"{self.name} ({self.sku})"


class Order(models.Model):
    STATUS_CHOICES = (
        ('Pending', 'Pending (Awaiting Payment)'),
        ('Paid', 'Paid (Verified)'),
        ('Shipped', 'Shipped (Dispatched)'),
        ('Delivered', 'Delivered (Completed)'),
        ('Cancelled', 'Cancelled (Auto-Restocked)'),
    )

    order_number = models.CharField(max_length=50, unique=True)
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=50)
    address = models.TextField()
    payment_method = models.CharField(max_length=50, default='Cash on Delivery')
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_cost = models.DecimalField(max_digits=10, decimal_places=2, default=4.99)
    tax = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.order_number} - {self.full_name} ({self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    # Price snapshotting domain rule: snapshot current price at checkout moment
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)

    def subtotal(self):
        return self.price * self.quantity
```

---

## 3. Atomic Checkout & Stock Concurrency (`store/views.py`)

As specified in the **Project Design Blueprint (Section 2 & 3)**:
1. Wrap stock deduction inside `transaction.atomic()`.
2. Snapshot `product.price` into `OrderItem.price`.
3. If an order is later marked `Cancelled`, restore the stock to the product inventory.

```python
from django.db import transaction
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from .models import Product, Order, OrderItem

def checkout_view(request):
    cart = request.session.get('cart', {})
    if not cart:
        messages.warning(request, "Your shopping cart is empty.")
        return redirect('products')

    if request.method == 'POST':
        full_name = request.POST.get('name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        address = request.POST.get('address')
        payment_method = request.POST.get('payment_method', 'Cash on Delivery')

        try:
            with transaction.atomic():
                # 1. Gatekeeper validation: verify stock for all cart items
                order_items = []
                subtotal = 0

                for prod_id_str, qty in cart.items():
                    product = Product.objects.select_for_update().get(id=int(prod_id_str))
                    if product.stock < qty:
                        raise ValueError(f"Insufficient stock for {product.name} (Only {product.stock} available)")
                    
                    # Snapshot price
                    order_items.append((product, product.price, qty))
                    subtotal += product.price * qty
                    
                    # Deduct stock
                    product.stock -= qty
                    product.save()

                shipping = 0.00 if subtotal >= 35.0 else 4.99
                tax = round(float(subtotal) * 0.08, 2)
                total = float(subtotal) + shipping + tax

                order = Order.objects.create(
                    order_number=f"ORD-{Order.objects.count() + 10001}",
                    full_name=full_name,
                    email=email,
                    phone=phone,
                    address=address,
                    payment_method=payment_method,
                    subtotal=subtotal,
                    shipping_cost=shipping,
                    tax=tax,
                    total_amount=total,
                    status='Pending'
                )

                for product, snap_price, qty in order_items:
                    OrderItem.objects.create(
                        order=order,
                        product=product,
                        price=snap_price,
                        quantity=qty
                    )

                # Clear session cart
                request.session['cart'] = {}
                return redirect('order_confirmation', order_id=order.order_number)

        except ValueError as err:
            messages.error(request, str(err))
            return redirect('cart')

    return render(request, 'store/checkout.html')
```

---

## 4. Automatic Stock Restoration on Cancellation

```python
def update_order_status_view(request, order_id):
    order = get_object_or_404(Order, order_number=order_id)
    new_status = request.POST.get('status')

    with transaction.atomic():
        if new_status == 'Cancelled' and order.status != 'Cancelled':
            # Restore stock
            for item in order.items.all():
                product = item.product
                product.stock += item.quantity
                product.save()
        order.status = new_status
        order.save()

    return redirect('admin_orders')
```

```

---

## Unified External CSS Stylesheet (static/css/style.css) (`style.css`)

```css
/* ==========================================================================
   EDUCRAFT SCHOOL SUPPLIES & RAW MATERIALS STORE
   External CSS Stylesheet (static/css/style.css)
   Compatible with Django E-Commerce Architecture & Modern Client-Side UI
   ========================================================================== */

:root {
  --primary: #1d4ed8;         /* Education Royal Blue */
  --primary-hover: #1e40af;
  --primary-light: #eff6ff;
  --secondary: #0f172a;       /* Deep Slate */
  --secondary-light: #1e293b;
  --accent: #d97706;          /* Amber / Pencil Gold */
  --accent-light: #fef3c7;
  --success: #15803d;         /* Forest Green */
  --success-bg: #dcfce7;
  --warning: #b45309;
  --warning-bg: #fef3c7;
  --danger: #b91c1c;          /* Crimson / Sold Out */
  --danger-bg: #fee2e2;
  --bg-page: #f8fafc;         /* Crisp Canvas */
  --bg-card: #ffffff;
  --bg-subtle: #f1f5f9;
  --text-main: #0f172a;
  --text-muted: #475569;
  --text-light: #94a3b8;
  --border: #e2e8f0;
  --border-focus: #93c5fd;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.04);
  --transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: var(--font-sans);
  background-color: var(--bg-page);
  color: var(--text-main);
  line-height: 1.5;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

a {
  color: inherit;
  text-decoration: none;
  transition: var(--transition);
}

img {
  max-width: 100%;
  height: auto;
  display: block;
}

button, input, select, textarea {
  font: inherit;
  color: inherit;
}

/* ==========================================================================
   LAYOUT CONTAINERS & UTILITIES
   ========================================================================== */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  width: 100%;
}

.container-wide {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 20px;
  width: 100%;
}

.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.gap-2 { gap: 8px; }
.gap-3 { gap: 12px; }
.gap-4 { gap: 16px; }
.gap-6 { gap: 24px; }
.grid { display: grid; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-sm { font-size: 0.875rem; }
.text-xs { font-size: 0.75rem; }
.text-muted { color: var(--text-muted); }
.font-bold { font-weight: 700; }
.font-semibold { font-weight: 600; }

/* ==========================================================================
   NAVIGATION BAR
   ========================================================================== */
.site-header {
  background: var(--bg-card);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow-sm);
}

.nav-row {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--secondary);
  letter-spacing: -0.02em;
}

.brand-icon {
  width: 36px;
  height: 36px;
  background: var(--primary);
  color: #fff;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  box-shadow: 0 2px 4px rgba(29, 78, 216, 0.3);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  list-style: none;
}

.nav-link {
  font-weight: 500;
  color: var(--text-muted);
  padding: 6px 4px;
  position: relative;
}

.nav-link:hover, .nav-link.active {
  color: var(--primary);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--primary);
  border-radius: 2px;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.cart-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-subtle);
  border: 1px solid var(--border);
  color: var(--text-main);
  padding: 8px 16px;
  border-radius: var(--radius-full);
  font-weight: 600;
  font-size: 0.9rem;
  transition: var(--transition);
  cursor: pointer;
}

.cart-button:hover {
  background: var(--primary-light);
  border-color: var(--primary);
  color: var(--primary);
}

.cart-badge {
  background: var(--primary);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.staff-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #1e293b;
  color: #f1f5f9;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  border: 1px solid #334155;
  transition: var(--transition);
}

.staff-pill:hover {
  background: #0f172a;
  color: #fbbf24;
  border-color: #fbbf24;
}

.staff-dot {
  width: 8px;
  height: 8px;
  background: #22c55e;
  border-radius: 50%;
  display: inline-block;
}

/* ==========================================================================
   BUTTONS & FORM CONTROLS
   ========================================================================== */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 0.925rem;
  cursor: pointer;
  border: 1px solid transparent;
  transition: var(--transition);
  text-align: center;
}

.btn-primary {
  background: var(--primary);
  color: #ffffff;
}
.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
  box-shadow: 0 4px 8px rgba(29, 78, 216, 0.25);
}

.btn-secondary {
  background: var(--secondary);
  color: #ffffff;
}
.btn-secondary:hover:not(:disabled) {
  background: var(--secondary-light);
}

.btn-outline {
  background: transparent;
  border-color: var(--border);
  color: var(--text-main);
}
.btn-outline:hover:not(:disabled) {
  background: var(--bg-subtle);
  border-color: var(--text-muted);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.825rem;
  border-radius: var(--radius-sm);
}

.btn-lg {
  padding: 14px 28px;
  font-size: 1.05rem;
  border-radius: var(--radius-lg);
}

.btn-block {
  width: 100%;
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  filter: grayscale(40%);
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 6px;
}

.form-control {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.925rem;
  transition: var(--transition);
}

.form-control:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.12);
}

/* ==========================================================================
   PRODUCT CARDS & CATALOG
   ========================================================================== */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}

.product-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: var(--transition);
  position: relative;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: #cbd5e1;
}

.product-thumb-wrap {
  position: relative;
  height: 190px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow: hidden;
}

.product-emoji {
  font-size: 4rem;
  filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
  transition: var(--transition);
}

.product-card:hover .product-emoji {
  transform: scale(1.08);
}

.badge-stock {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: var(--radius-full);
}

.badge-in-stock {
  background: var(--success-bg);
  color: var(--success);
  border: 1px solid #bbf7d0;
}

.badge-low-stock {
  background: var(--warning-bg);
  color: var(--warning);
  border: 1px solid #fde68a;
}

.badge-out-of-stock {
  background: var(--danger-bg);
  color: var(--danger);
  border: 1px solid #fecaca;
}

.product-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.product-category-tag {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--primary);
  margin-bottom: 6px;
}

.product-title {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-main);
  margin-bottom: 8px;
  min-height: 42px;
}

.product-title a:hover {
  color: var(--primary);
}

.product-desc-snippet {
  font-size: 0.825rem;
  color: var(--text-muted);
  margin-bottom: 14px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.product-price {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--secondary);
}

/* ==========================================================================
   CATEGORY PILLS & FILTERS
   ========================================================================== */
.category-filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.category-pill {
  padding: 8px 16px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--text-muted);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}

.category-pill:hover, .category-pill.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}

/* ==========================================================================
   CART & ORDER SUMMARY TABLES
   ========================================================================== */
.cart-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 32px;
  align-items: start;
}

@media (max-width: 900px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }
}

.cart-table-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.cart-table {
  width: 100%;
  border-collapse: collapse;
}

.cart-table th {
  background: var(--bg-subtle);
  padding: 14px 16px;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 700;
  color: var(--text-muted);
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.cart-table td {
  padding: 16px;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

.qty-stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--bg-card);
}

.qty-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-subtle);
  border: none;
  cursor: pointer;
  font-weight: 700;
  color: var(--text-main);
  transition: var(--transition);
}

.qty-btn:hover:not(:disabled) {
  background: var(--border);
  color: var(--primary);
}

.qty-input {
  width: 44px;
  height: 32px;
  border: none;
  border-left: 1px solid var(--border);
  border-right: 1px solid var(--border);
  text-align: center;
  font-size: 0.9rem;
  font-weight: 600;
  -moz-appearance: textfield;
}

.qty-input::-webkit-outer-spin-button,
.qty-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.summary-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 0.925rem;
  color: var(--text-muted);
}

.summary-row.total-row {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-main);
  border-top: 1px solid var(--border);
  padding-top: 16px;
  margin-top: 16px;
}

/* ==========================================================================
   ADMIN / STAFF DASHBOARD STYLES
   ========================================================================== */
.admin-header-bar {
  background: #0f172a;
  color: #f8fafc;
  padding: 16px 0;
  border-bottom: 1px solid #1e293b;
}

.admin-nav {
  display: flex;
  gap: 20px;
  align-items: center;
}

.admin-nav-link {
  color: #94a3b8;
  font-weight: 600;
  font-size: 0.9rem;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  transition: var(--transition);
}

.admin-nav-link:hover, .admin-nav-link.active {
  background: #1e293b;
  color: #38bdf8;
}

.admin-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 28px;
}

.kpi-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
}

.kpi-label {
  font-size: 0.825rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 0.05em;
  margin-bottom: 8px;
}

.kpi-value {
  font-size: 2rem;
  font-weight: 800;
  color: var(--secondary);
  line-height: 1;
}

.kpi-sub {
  font-size: 0.8rem;
  margin-top: 8px;
  color: var(--text-light);
}

.badge-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-size: 0.775rem;
  font-weight: 700;
  text-transform: uppercase;
}

.status-pending { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
.status-paid { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
.status-shipped { background: #f3e8ff; color: #6b21a8; border: 1px solid #e9d5ff; }
.status-delivered { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
.status-cancelled { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }

/* Status selector dropdown */
.status-select {
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  font-size: 0.825rem;
  font-weight: 600;
  background: var(--bg-card);
  cursor: pointer;
}

/* Modal Popup */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.modal-overlay.open {
  opacity: 1;
  pointer-events: auto;
}

.modal-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 28px;
  width: 100%;
  max-width: 540px;
  box-shadow: var(--shadow-lg);
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.close-modal-btn {
  background: transparent;
  border: none;
  font-size: 1.4rem;
  cursor: pointer;
  color: var(--text-muted);
}

/* Toast Notifications */
#toast-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  background: #0f172a;
  color: #fff;
  padding: 12px 20px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.9rem;
  font-weight: 500;
  animation: slideIn 0.3s ease forwards;
  max-width: 380px;
  border-left: 4px solid var(--primary);
}

.toast.toast-success { border-left-color: #22c55e; }
.toast.toast-warning { border-left-color: #f59e0b; }
.toast.toast-danger { border-left-color: #ef4444; }

@keyframes slideIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Footer */
.site-footer {
  background: var(--secondary);
  color: #94a3b8;
  padding: 48px 0 24px;
  margin-top: 64px;
  border-top: 1px solid #1e293b;
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 40px;
  margin-bottom: 36px;
}

@media (max-width: 768px) {
  .footer-grid { grid-template-columns: 1fr; gap: 24px; }
  .nav-links { display: none; }
}

.footer-col h4 {
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.875rem;
}

.footer-links a:hover {
  color: #ffffff;
}

.footer-bottom {
  padding-top: 24px;
  border-top: 1px solid #1e293b;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: #64748b;
  flex-wrap: wrap;
  gap: 12px;
}

```

---

## Complete Client-Side Domain Logic & Cart Engine (static/js/app.js) (`app.js`)

```javascript
/**
 * EDUCRAFT E-COMMERCE JAVASCRIPT ENGINE (app.js)
 * Implements complete client-side domain logic, cart persistence, 
 * inventory stock validation, atomic order checkout, and staff/admin operations.
 * Follows the Project Design Blueprint strictly.
 */

// =============================================================================
// 1. INITIAL PRODUCT CATALOG & RAW SCHOOL SUPPLIES INVENTORY (24 Items)
// =============================================================================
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
            <div class="product-thumb-wrap">
              ${stockBadge}
              <div class="product-emoji">${p.emoji}</div>
            </div>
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

```

---

## Storefront Landing Page Template (templates/store/index.html) (`index.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EduCraft Supplies — Raw Materials & School Essentials</title>
  
  <!-- External CSS -->
  <!-- In Django: <link rel="stylesheet" href="{% static 'css/style.css' %}"> -->
  <link rel="stylesheet" href="style.css">

  <!-- Internal CSS: Hero & Category Banner -->
  <style>
    .hero-banner {
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
      color: #ffffff;
      padding: 56px 40px;
      border-radius: var(--radius-lg);
      margin: 28px 0 36px;
      position: relative;
      overflow: hidden;
      box-shadow: var(--shadow-md);
    }
    .hero-tag {
      display: inline-block;
      background: rgba(245, 158, 11, 0.2);
      border: 1px solid rgba(245, 158, 11, 0.5);
      color: #fde68a;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 0.82rem;
      font-weight: 700;
      margin-bottom: 12px;
    }
    .hero-banner h1 {
      font-size: 2.6rem;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 12px;
      letter-spacing: -0.02em;
    }
    .hero-banner p {
      font-size: 1.05rem;
      color: #cbd5e1;
      max-width: 600px;
      margin-bottom: 24px;
    }
    .hero-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .perks-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 40px;
    }
    .perk-item {
      background: #ffffff;
      border: 1px solid var(--border);
      padding: 16px 20px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      gap: 14px;
      box-shadow: var(--shadow-sm);
    }
    .perk-icon {
      font-size: 1.8rem;
    }
  </style>
</head>
<body>

  <!-- Global Navigation Header -->
  <header class="site-header">
    <div class="container nav-row">
      <a href="index.html" class="brand-logo">
        <span class="brand-icon">✏️</span>
        <span>EduCraft</span>
      </a>

      <ul class="nav-links">
        <li><a href="index.html" class="nav-link active">Home</a></li>
        <li><a href="products.html" class="nav-link ">All Products</a></li>
        <li><a href="order.html" class="nav-link ">Cart</a></li>
      </ul>

      <div class="nav-actions">
        <a href="order.html" class="cart-button" title="View Shopping Cart">
          <span>🛒</span>
          <span>Cart</span>
          <span class="cart-badge" id="cartCount">0</span>
        </a>

        <!-- Staff Portal Access -->
        <a href="admin-dashboard.html" class="staff-pill" title="Staff & Admin Portal">
          <span class="staff-dot"></span>
          <span>Staff Portal</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- Hero Announcement -->
    <section class="hero-banner">
      <span class="hero-tag">🎒 2026 Academic Season & Classroom Supply</span>
      <h1>Essential School Supplies & Raw Craft Materials</h1>
      <p>
        Stock your classroom, drafting desk, or study space. Over 20+ verified stationery items, precision pencils, notebooks, and drafting tools with live inventory tracking.
      </p>
      <div class="hero-actions">
        <a href="products.html" class="btn btn-primary btn-lg">Browse All 24 Items</a>
        <a href="order.html" class="btn btn-outline btn-lg" style="color: #fff; border-color: rgba(255,255,255,0.4);">
          View Shopping Cart
        </a>
      </div>
    </section>

    <!-- Value Perks Row -->
    <section class="perks-bar">
      <div class="perk-item">
        <div class="perk-icon">📦</div>
        <div>
          <div class="font-bold text-sm">Free Delivery Over $35</div>
          <div class="text-xs text-muted">Direct to school or home</div>
        </div>
      </div>
      <div class="perk-item">
        <div class="perk-icon">⚡</div>
        <div>
          <div class="font-bold text-sm">Live Stock Verification</div>
          <div class="text-xs text-muted">Atomic concurrency control</div>
        </div>
      </div>
      <div class="perk-item">
        <div class="perk-icon">🏫</div>
        <div>
          <div class="font-bold text-sm">Classroom AP Certified</div>
          <div class="text-xs text-muted">Non-toxic & child-safe</div>
        </div>
      </div>
      <div class="perk-item">
        <div class="perk-icon">🛠️</div>
        <div>
          <div class="font-bold text-sm">Staff Fulfillment Portal</div>
          <div class="text-xs text-muted">Real-time status pipeline</div>
        </div>
      </div>
    </section>

    <!-- Category Filters & Search Controls -->
    <section style="margin-bottom: 24px;">
      <div class="flex justify-between items-center" style="margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 1.5rem; font-weight: 800;">Featured School Materials</h2>
          <p class="text-sm text-muted">Click any category to filter items or use search below.</p>
        </div>

        <div style="width: 100%; max-width: 340px;">
          <input type="text" id="searchInput" class="form-control" placeholder="🔍 Search pencils, pens, paper...">
        </div>
      </div>

      <!-- Category Filter Pills -->
      <div class="category-filter-row">
        <button class="category-pill active" data-category="all">All Items (24)</button>
        <button class="category-pill" data-category="writing">✏️ Writing & Pencils</button>
        <button class="category-pill" data-category="paper">📓 Paper & Notebooks</button>
        <button class="category-pill" data-category="art">🎨 Art & Drawing</button>
        <button class="category-pill" data-category="tools">✂️ Desk Tools</button>
        <button class="category-pill" data-category="geometry">📐 Math & Geometry</button>
      </div>
    </section>

    <!-- Product Grid (Dynamic Interactive Client + Django Loop Fallback) -->
    <section>
      <!-- In Django:
        {% for product in products %}
          ... renders card ...
        {% empty %}
          <p>No products available.</p>
        {% endfor %}
      -->
      <div class="product-grid" id="catalogGrid">
        <!-- Rendered dynamically by app.js with live stock and Add-To-Cart logic -->
      </div>
    </section>
  </main>

  <!-- Global Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand-logo" style="color: #fff; margin-bottom: 12px;">
            <span class="brand-icon">✏️</span>
            <span>EduCraft Supplies</span>
          </div>
          <p class="text-sm" style="color: #94a3b8; max-width: 320px;">
            Premium raw educational materials, stationery, paper products, and classroom essentials designed for students, teachers, and creators.
          </p>
        </div>
        <div class="footer-col">
          <h4>Storefront</h4>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All 24 School Items</a></li>
            <li><a href="order.html">Shopping Cart</a></li>
            <li><a href="checkout.html">Direct Checkout</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul class="footer-links">
            <li><a href="products.html?category=writing">Writing & Pencils</a></li>
            <li><a href="products.html?category=paper">Paper & Notebooks</a></li>
            <li><a href="products.html?category=art">Art & Drawing</a></li>
            <li><a href="products.html?category=tools">Desk Tools</a></li>
            <li><a href="products.html?category=geometry">Math & Geometry</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Staff Admin</h4>
          <ul class="footer-links">
            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
            <li><a href="admin-inventory.html">Stock & Price Editor</a></li>
            <li><a href="admin-orders.html">Order State Machine</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 EduCraft Supplies Storefront. Built for Django E-Commerce Architecture.</span>
        <span>Local Stock Concurrency & Atomic Cart Session Enabled</span>
      </div>
    </div>
  </footer>

  <!-- External JavaScript Engine -->
  <!-- In Django: <script src="{% static 'js/app.js' %}"></script> -->
  <script src="app.js"></script>
</body>
</html>

```

---

## Complete 24-Item Catalog & Filter Template (templates/store/products.html) (`products.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>All School Supplies & Raw Materials — EduCraft Catalog</title>
  
  <link rel="stylesheet" href="style.css">

  <style>
    .catalog-header-bar {
      padding: 24px 0 20px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 24px;
    }
    .controls-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      background: var(--bg-card);
      padding: 16px 20px;
      border-radius: var(--radius-lg);
      border: 1px solid var(--border);
      margin-bottom: 24px;
      box-shadow: var(--shadow-sm);
    }
  </style>
</head>
<body>

  <!-- Global Navigation Header -->
  <header class="site-header">
    <div class="container nav-row">
      <a href="index.html" class="brand-logo">
        <span class="brand-icon">✏️</span>
        <span>EduCraft</span>
      </a>

      <ul class="nav-links">
        <li><a href="index.html" class="nav-link ">Home</a></li>
        <li><a href="products.html" class="nav-link active">All Products</a></li>
        <li><a href="order.html" class="nav-link ">Cart</a></li>
      </ul>

      <div class="nav-actions">
        <a href="order.html" class="cart-button" title="View Shopping Cart">
          <span>🛒</span>
          <span>Cart</span>
          <span class="cart-badge" id="cartCount">0</span>
        </a>

        <!-- Staff Portal Access -->
        <a href="admin-dashboard.html" class="staff-pill" title="Staff & Admin Portal">
          <span class="staff-dot"></span>
          <span>Staff Portal</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="catalog-header-bar">
      <div class="text-xs text-muted" style="margin-bottom: 6px;">
        <a href="index.html">Home</a> &gt; <span>Catalog</span>
      </div>
      <h1 style="font-size: 2rem; font-weight: 800;">Complete Materials & Supplies Catalog</h1>
      <p class="text-muted text-sm">
        Browse our full inventory of pens, pencils, ruled paper, art supplies, and math tools.
      </p>
    </div>

    <!-- Filter & Sort Controls Bar -->
    <div class="controls-bar">
      <div style="flex: 1; min-width: 260px;">
        <input type="text" id="searchInput" class="form-control" placeholder="🔍 Search by name, SKU, or keyword...">
      </div>

      <div class="flex items-center gap-3">
        <span class="text-sm text-muted" id="itemCountDisplay">Loading items...</span>
        
        <select id="sortSelect" class="form-control" style="width: auto; font-size: 0.875rem;">
          <option value="default">Sort by: Default</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Alphabetical (A-Z)</option>
          <option value="stock-desc">Highest Stock</option>
        </select>
      </div>
    </div>

    <!-- Category Filter Row -->
    <div class="category-filter-row">
      <button class="category-pill active" data-category="all">All Items (24)</button>
      <button class="category-pill" data-category="writing">✏️ Writing Instruments</button>
      <button class="category-pill" data-category="paper">📓 Paper & Notebooks</button>
      <button class="category-pill" data-category="art">🎨 Art & Drawing</button>
      <button class="category-pill" data-category="tools">✂️ Desk Tools</button>
      <button class="category-pill" data-category="geometry">📐 Geometry & Math</button>
    </div>

    <!-- Dynamic Product Cards Grid -->
    <div class="product-grid" id="catalogGrid">
      <!-- In Django:
        {% for product in products %}
          ... cards ...
        {% endfor %}
      -->
    </div>
  </main>

  <!-- Global Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand-logo" style="color: #fff; margin-bottom: 12px;">
            <span class="brand-icon">✏️</span>
            <span>EduCraft Supplies</span>
          </div>
          <p class="text-sm" style="color: #94a3b8; max-width: 320px;">
            Premium raw educational materials, stationery, paper products, and classroom essentials designed for students, teachers, and creators.
          </p>
        </div>
        <div class="footer-col">
          <h4>Storefront</h4>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All 24 School Items</a></li>
            <li><a href="order.html">Shopping Cart</a></li>
            <li><a href="checkout.html">Direct Checkout</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul class="footer-links">
            <li><a href="products.html?category=writing">Writing & Pencils</a></li>
            <li><a href="products.html?category=paper">Paper & Notebooks</a></li>
            <li><a href="products.html?category=art">Art & Drawing</a></li>
            <li><a href="products.html?category=tools">Desk Tools</a></li>
            <li><a href="products.html?category=geometry">Math & Geometry</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Staff Admin</h4>
          <ul class="footer-links">
            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
            <li><a href="admin-inventory.html">Stock & Price Editor</a></li>
            <li><a href="admin-orders.html">Order State Machine</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 EduCraft Supplies Storefront. Built for Django E-Commerce Architecture.</span>
        <span>Local Stock Concurrency & Atomic Cart Session Enabled</span>
      </div>
    </div>
  </footer>

  <script src="app.js"></script>
</body>
</html>

```

---

## Product Details Template (templates/store/product-detail.html) (`product-detail.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Product Details — EduCraft Supplies</title>
  
  <link rel="stylesheet" href="style.css">

  <style>
    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      gap: 40px;
      margin: 32px 0 48px;
      align-items: start;
    }
    @media (max-width: 840px) {
      .detail-grid { grid-template-columns: 1fr; }
    }
    .detail-image-box {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      height: 380px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .detail-emoji-large {
      font-size: 7.5rem;
      filter: drop-shadow(0 8px 12px rgba(0,0,0,0.12));
    }
    .detail-specs-box {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 32px;
      box-shadow: var(--shadow-sm);
    }
    .spec-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 20px 0;
      font-size: 0.925rem;
      color: var(--text-muted);
    }
  </style>
</head>
<body>

  <!-- Global Navigation Header -->
  <header class="site-header">
    <div class="container nav-row">
      <a href="index.html" class="brand-logo">
        <span class="brand-icon">✏️</span>
        <span>EduCraft</span>
      </a>

      <ul class="nav-links">
        <li><a href="index.html" class="nav-link ">Home</a></li>
        <li><a href="products.html" class="nav-link active">All Products</a></li>
        <li><a href="order.html" class="nav-link ">Cart</a></li>
      </ul>

      <div class="nav-actions">
        <a href="order.html" class="cart-button" title="View Shopping Cart">
          <span>🛒</span>
          <span>Cart</span>
          <span class="cart-badge" id="cartCount">0</span>
        </a>

        <!-- Staff Portal Access -->
        <a href="admin-dashboard.html" class="staff-pill" title="Staff & Admin Portal">
          <span class="staff-dot"></span>
          <span>Staff Portal</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container" id="productDetailView">
    <div style="padding: 20px 0 10px;">
      <a href="products.html" class="btn btn-outline btn-sm">← Back to Catalog</a>
    </div>

    <div class="detail-grid">
      <!-- Product Graphic / Visual Box -->
      <div class="detail-image-box">
        <span id="detailStockBadge" class="badge-stock badge-in-stock" style="top: 20px; right: 20px; font-size: 0.85rem; padding: 6px 12px;">
          In Stock
        </span>
        <div id="detailEmoji" class="detail-emoji-large">✏️</div>
      </div>

      <!-- Product Metadata & Purchase Box -->
      <div class="detail-specs-box">
        <div class="flex justify-between items-center" style="margin-bottom: 8px;">
          <span id="detailCategory" class="product-category-tag" style="font-size: 0.85rem;">Category</span>
          <span class="text-xs text-muted">SKU: <code id="detailSku">SCH-000</code></span>
        </div>

        <h1 id="detailTitle" style="font-size: 1.85rem; font-weight: 800; line-height: 1.25; margin-bottom: 12px;">
          Product Title
        </h1>

        <div class="flex items-center gap-4" style="margin-bottom: 16px;">
          <div id="detailPrice" style="font-size: 2rem; font-weight: 800; color: var(--secondary);">$0.00</div>
          <div id="detailStockCount" class="text-sm font-semibold text-muted">Checking warehouse stock...</div>
        </div>

        <p id="detailDesc" class="text-muted" style="margin-bottom: 24px; line-height: 1.6;">
          Description will load dynamically...
        </p>

        <!-- Product Highlight Features -->
        <div style="border-top: 1px solid var(--border); padding-top: 16px; margin-bottom: 24px;">
          <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 8px;">Product Specifications:</h4>
          <ul id="detailFeatures" class="spec-list">
            <!-- Populated by app.js -->
          </ul>
        </div>

        <!-- Add to Cart Form (Simulates Django POST Form) -->
        <!-- In Django:
          <form method="POST" action="{% url 'cart:add' product.id %}">
            {% csrf_token %}
            ...
          </form>
        -->
        <div style="background: var(--bg-subtle); padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border);">
          <div class="flex items-center gap-4">
            <div>
              <label class="form-label text-xs">Quantity:</label>
              <div class="qty-stepper">
                <button type="button" class="qty-btn" id="btnDetailMinus">−</button>
                <input type="number" id="detailQtyInput" class="qty-input" value="1" min="1" max="99">
                <button type="button" class="qty-btn" id="btnDetailPlus">+</button>
              </div>
            </div>

            <div style="flex: 1; padding-top: 18px;">
              <button type="button" id="btnDetailAddToCart" class="btn btn-primary btn-block btn-lg">
                🛒 Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>

  <!-- Global Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand-logo" style="color: #fff; margin-bottom: 12px;">
            <span class="brand-icon">✏️</span>
            <span>EduCraft Supplies</span>
          </div>
          <p class="text-sm" style="color: #94a3b8; max-width: 320px;">
            Premium raw educational materials, stationery, paper products, and classroom essentials designed for students, teachers, and creators.
          </p>
        </div>
        <div class="footer-col">
          <h4>Storefront</h4>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All 24 School Items</a></li>
            <li><a href="order.html">Shopping Cart</a></li>
            <li><a href="checkout.html">Direct Checkout</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul class="footer-links">
            <li><a href="products.html?category=writing">Writing & Pencils</a></li>
            <li><a href="products.html?category=paper">Paper & Notebooks</a></li>
            <li><a href="products.html?category=art">Art & Drawing</a></li>
            <li><a href="products.html?category=tools">Desk Tools</a></li>
            <li><a href="products.html?category=geometry">Math & Geometry</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Staff Admin</h4>
          <ul class="footer-links">
            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
            <li><a href="admin-inventory.html">Stock & Price Editor</a></li>
            <li><a href="admin-orders.html">Order State Machine</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 EduCraft Supplies Storefront. Built for Django E-Commerce Architecture.</span>
        <span>Local Stock Concurrency & Atomic Cart Session Enabled</span>
      </div>
    </div>
  </footer>

  <script src="app.js"></script>
</body>
</html>

```

---

## Shopping Cart Template (templates/store/order.html) (`order.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Shopping Cart — EduCraft Supplies</title>
  
  <link rel="stylesheet" href="style.css">
</head>
<body>

  <!-- Global Navigation Header -->
  <header class="site-header">
    <div class="container nav-row">
      <a href="index.html" class="brand-logo">
        <span class="brand-icon">✏️</span>
        <span>EduCraft</span>
      </a>

      <ul class="nav-links">
        <li><a href="index.html" class="nav-link ">Home</a></li>
        <li><a href="products.html" class="nav-link ">All Products</a></li>
        <li><a href="order.html" class="nav-link active">Cart</a></li>
      </ul>

      <div class="nav-actions">
        <a href="order.html" class="cart-button" title="View Shopping Cart">
          <span>🛒</span>
          <span>Cart</span>
          <span class="cart-badge" id="cartCount">0</span>
        </a>

        <!-- Staff Portal Access -->
        <a href="admin-dashboard.html" class="staff-pill" title="Staff & Admin Portal">
          <span class="staff-dot"></span>
          <span>Staff Portal</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container" style="padding-top: 32px; padding-bottom: 64px;">
    <div style="margin-bottom: 24px;">
      <h1 style="font-size: 2rem; font-weight: 800;">Your Shopping Cart</h1>
      <p class="text-sm text-muted">Review selected stationery items before proceeding to checkout.</p>
    </div>

    <!-- Free Shipping Progress Notice -->
    <div id="freeShippingNotice" style="background: var(--primary-light); border: 1px solid #bfdbfe; padding: 12px 20px; border-radius: var(--radius-md); margin-bottom: 24px; font-size: 0.9rem;">
      Calculating shipping eligibility...
    </div>

    <!-- Empty State -->
    <div id="cartEmptyState" style="display: none; text-align: center; padding: 60px 20px; background: #fff; border-radius: var(--radius-lg); border: 1px dashed var(--border);">
      <div style="font-size: 3.5rem; margin-bottom: 12px;">🛒</div>
      <h2>Your Cart is Empty</h2>
      <p class="text-muted" style="margin-bottom: 24px;">You haven't added any school supplies or materials yet.</p>
      <a href="products.html" class="btn btn-primary">Browse All 24 Products</a>
    </div>

    <!-- Cart Items Layout -->
    <div class="cart-layout" id="cartContentWrapper">
      <!-- Items Table -->
      <div class="cart-table-card">
        <table class="cart-table" id="cartItemsTable">
          <thead>
            <tr>
              <th>Product Item</th>
              <th>Unit Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th class="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            <!-- Populated dynamically by app.js -->
          </tbody>
        </table>

        <div style="padding: 16px 20px; background: var(--bg-subtle); display: flex; justify-content: space-between; align-items: center;">
          <a href="products.html" class="btn btn-outline btn-sm">← Continue Shopping</a>
          <button class="btn btn-outline btn-sm" onclick="STORAGE.clearCart(); App.renderCart();" style="color: var(--danger); border-color: #fecaca;">
            Clear Cart
          </button>
        </div>
      </div>

      <!-- Order Summary Card -->
      <div class="summary-card">
        <h3 style="font-size: 1.2rem; font-weight: 800; margin-bottom: 16px;">Order Summary</h3>
        
        <div class="summary-row">
          <span>Items Subtotal:</span>
          <span id="cartSubtotal" class="font-bold">$0.00</span>
        </div>

        <div class="summary-row">
          <span>Standard Delivery:</span>
          <span id="cartShipping" class="font-bold">$4.99</span>
        </div>

        <div class="summary-row">
          <span>Estimated Sales Tax (8%):</span>
          <span id="cartTax" class="font-bold">$0.00</span>
        </div>

        <div class="summary-row total-row">
          <span>Estimated Total:</span>
          <span id="cartGrandTotal">$0.00</span>
        </div>

        <div style="margin-top: 24px;">
          <a href="checkout.html" class="btn btn-primary btn-block btn-lg">
            Proceed to Checkout →
          </a>
        </div>

        <div class="text-center text-xs text-muted" style="margin-top: 14px;">
          🔒 Concurrency-safe atomic transaction checkout
        </div>
      </div>
    </div>
  </main>

  <!-- Global Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand-logo" style="color: #fff; margin-bottom: 12px;">
            <span class="brand-icon">✏️</span>
            <span>EduCraft Supplies</span>
          </div>
          <p class="text-sm" style="color: #94a3b8; max-width: 320px;">
            Premium raw educational materials, stationery, paper products, and classroom essentials designed for students, teachers, and creators.
          </p>
        </div>
        <div class="footer-col">
          <h4>Storefront</h4>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All 24 School Items</a></li>
            <li><a href="order.html">Shopping Cart</a></li>
            <li><a href="checkout.html">Direct Checkout</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul class="footer-links">
            <li><a href="products.html?category=writing">Writing & Pencils</a></li>
            <li><a href="products.html?category=paper">Paper & Notebooks</a></li>
            <li><a href="products.html?category=art">Art & Drawing</a></li>
            <li><a href="products.html?category=tools">Desk Tools</a></li>
            <li><a href="products.html?category=geometry">Math & Geometry</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Staff Admin</h4>
          <ul class="footer-links">
            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
            <li><a href="admin-inventory.html">Stock & Price Editor</a></li>
            <li><a href="admin-orders.html">Order State Machine</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 EduCraft Supplies Storefront. Built for Django E-Commerce Architecture.</span>
        <span>Local Stock Concurrency & Atomic Cart Session Enabled</span>
      </div>
    </div>
  </footer>

  <script src="app.js"></script>
</body>
</html>

```

---

## Checkout & Shipping Form Template (templates/store/checkout.html) (`checkout.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Checkout & Shipping Details — EduCraft Supplies</title>
  
  <link rel="stylesheet" href="style.css">

  <style>
    .payment-option-card {
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 14px 18px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      transition: var(--transition);
    }
    .payment-option-card:hover {
      border-color: var(--primary);
      background: var(--primary-light);
    }
  </style>
</head>
<body>

  <!-- Global Navigation Header -->
  <header class="site-header">
    <div class="container nav-row">
      <a href="index.html" class="brand-logo">
        <span class="brand-icon">✏️</span>
        <span>EduCraft</span>
      </a>

      <ul class="nav-links">
        <li><a href="index.html" class="nav-link ">Home</a></li>
        <li><a href="products.html" class="nav-link ">All Products</a></li>
        <li><a href="order.html" class="nav-link ">Cart</a></li>
      </ul>

      <div class="nav-actions">
        <a href="order.html" class="cart-button" title="View Shopping Cart">
          <span>🛒</span>
          <span>Cart</span>
          <span class="cart-badge" id="cartCount">0</span>
        </a>

        <!-- Staff Portal Access -->
        <a href="admin-dashboard.html" class="staff-pill" title="Staff & Admin Portal">
          <span class="staff-dot"></span>
          <span>Staff Portal</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container" style="padding-top: 32px; padding-bottom: 64px;">
    <div style="margin-bottom: 24px;">
      <h1 style="font-size: 2rem; font-weight: 800;">Checkout & Shipping Information</h1>
      <p class="text-sm text-muted">Complete your details to place your school materials order.</p>
    </div>

    <!-- Django Form Architecture:
      <form method="POST" action="{% url 'checkout' %}" id="checkoutForm">
        {% csrf_token %}
        ...
      </form>
    -->
    <form id="checkoutForm" class="cart-layout">
      <!-- Left Column: Shipping & Contact Fields -->
      <div class="summary-card" style="box-shadow: var(--shadow-sm);">
        <h3 style="font-size: 1.2rem; font-weight: 800; margin-bottom: 20px;">1. Customer & Delivery Address</h3>

        <div class="form-group">
          <label class="form-label" for="custName">Full Name *</label>
          <input type="text" id="custName" class="form-control" placeholder="e.g. Dara Sovann" required value="Dara Sovann">
        </div>

        <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label" for="custEmail">Email Address *</label>
            <input type="email" id="custEmail" class="form-control" placeholder="dara@school.edu" required value="dara.sovann@school.edu">
          </div>

          <div class="form-group">
            <label class="form-label" for="custPhone">Phone Number *</label>
            <input type="tel" id="custPhone" class="form-control" placeholder="+855 12 345 678" required value="+855 12 345 678">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="custAddress">Street Address / School Campus *</label>
          <textarea id="custAddress" class="form-control" rows="3" placeholder="Street number, building, district, city" required>Building 3A, St 214, Daun Penh, Phnom Penh</textarea>
        </div>

        <h3 style="font-size: 1.2rem; font-weight: 800; margin: 28px 0 16px;">2. Payment Method</h3>

        <label class="payment-option-card">
          <input type="radio" name="payment_method" value="Cash on Delivery" checked>
          <div>
            <div class="font-bold text-sm">💵 Cash on Delivery (COD)</div>
            <div class="text-xs text-muted">Pay the courier upon parcel arrival at your school or home.</div>
          </div>
        </label>

        <label class="payment-option-card">
          <input type="radio" name="payment_method" value="Card / Digital Payment">
          <div>
            <div class="font-bold text-sm">💳 Bank Card / Digital Gateway (Simulated)</div>
            <div class="text-xs text-muted">Instant payment authorization.</div>
          </div>
        </label>
      </div>

      <!-- Right Column: Order Review Sidebar -->
      <div class="summary-card">
        <h3 style="font-size: 1.2rem; font-weight: 800; margin-bottom: 16px;">Order Summary</h3>

        <div id="checkoutSummaryItems" style="margin-bottom: 16px; max-height: 240px; overflow-y: auto;">
          <!-- Loaded by app.js -->
        </div>

        <div class="summary-row">
          <span>Subtotal:</span>
          <span id="chkSubtotal" class="font-bold">$0.00</span>
        </div>

        <div class="summary-row">
          <span>Shipping:</span>
          <span id="chkShipping" class="font-bold">$4.99</span>
        </div>

        <div class="summary-row">
          <span>Estimated Tax:</span>
          <span id="chkTax" class="font-bold">$0.00</span>
        </div>

        <div class="summary-row total-row">
          <span>Total to Pay:</span>
          <span id="chkGrandTotal">$0.00</span>
        </div>

        <button type="submit" id="btnPlaceOrder" class="btn btn-primary btn-block btn-lg" style="margin-top: 24px;">
          ✓ Confirm & Place Order Now
        </button>

        <div class="text-center text-xs text-muted" style="margin-top: 12px;">
          By placing order, stock is atomically deducted from inventory.
        </div>
      </div>
    </form>
  </main>

  <!-- Global Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand-logo" style="color: #fff; margin-bottom: 12px;">
            <span class="brand-icon">✏️</span>
            <span>EduCraft Supplies</span>
          </div>
          <p class="text-sm" style="color: #94a3b8; max-width: 320px;">
            Premium raw educational materials, stationery, paper products, and classroom essentials designed for students, teachers, and creators.
          </p>
        </div>
        <div class="footer-col">
          <h4>Storefront</h4>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All 24 School Items</a></li>
            <li><a href="order.html">Shopping Cart</a></li>
            <li><a href="checkout.html">Direct Checkout</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul class="footer-links">
            <li><a href="products.html?category=writing">Writing & Pencils</a></li>
            <li><a href="products.html?category=paper">Paper & Notebooks</a></li>
            <li><a href="products.html?category=art">Art & Drawing</a></li>
            <li><a href="products.html?category=tools">Desk Tools</a></li>
            <li><a href="products.html?category=geometry">Math & Geometry</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Staff Admin</h4>
          <ul class="footer-links">
            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
            <li><a href="admin-inventory.html">Stock & Price Editor</a></li>
            <li><a href="admin-orders.html">Order State Machine</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 EduCraft Supplies Storefront. Built for Django E-Commerce Architecture.</span>
        <span>Local Stock Concurrency & Atomic Cart Session Enabled</span>
      </div>
    </div>
  </footer>

  <script src="app.js"></script>
</body>
</html>

```

---

## Order Confirmation & Receipt Template (templates/store/order-confirmation.html) (`order-confirmation.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmed — EduCraft Supplies</title>
  
  <link rel="stylesheet" href="style.css">
</head>
<body>

  <!-- Global Navigation Header -->
  <header class="site-header">
    <div class="container nav-row">
      <a href="index.html" class="brand-logo">
        <span class="brand-icon">✏️</span>
        <span>EduCraft</span>
      </a>

      <ul class="nav-links">
        <li><a href="index.html" class="nav-link ">Home</a></li>
        <li><a href="products.html" class="nav-link ">All Products</a></li>
        <li><a href="order.html" class="nav-link ">Cart</a></li>
      </ul>

      <div class="nav-actions">
        <a href="order.html" class="cart-button" title="View Shopping Cart">
          <span>🛒</span>
          <span>Cart</span>
          <span class="cart-badge" id="cartCount">0</span>
        </a>

        <!-- Staff Portal Access -->
        <a href="admin-dashboard.html" class="staff-pill" title="Staff & Admin Portal">
          <span class="staff-dot"></span>
          <span>Staff Portal</span>
        </a>
      </div>
    </div>
  </header>

  <main class="container" style="padding: 48px 20px; max-width: 800px;" id="orderReceiptView">
    <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 40px; box-shadow: var(--shadow-md);">
      <div style="text-align: center; margin-bottom: 28px;">
        <div style="font-size: 3.5rem; margin-bottom: 8px;">🎉</div>
        <h1 style="font-size: 2rem; font-weight: 800; color: var(--success);">Order Placed Successfully!</h1>
        <p class="text-muted">Thank you for ordering with EduCraft. Your materials are being prepared.</p>
      </div>

      <div style="background: var(--bg-subtle); padding: 20px; border-radius: var(--radius-md); margin-bottom: 28px;">
        <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <div class="text-xs text-muted uppercase">Order Tracking ID</div>
            <div class="font-bold" style="font-size: 1.15rem; color: var(--primary);" id="confOrderId">#ORD-00000</div>
          </div>
          <div>
            <div class="text-xs text-muted uppercase">Placement Date & Time</div>
            <div class="font-semibold" id="confOrderDate">2026-11-17 00:00</div>
          </div>
          <div>
            <div class="text-xs text-muted uppercase">Customer Name</div>
            <div class="font-semibold" id="confCustName">-</div>
          </div>
          <div>
            <div class="text-xs text-muted uppercase">Payment Mode</div>
            <div class="font-semibold" id="confPayment">-</div>
          </div>
        </div>

        <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);">
          <div class="text-xs text-muted uppercase">Shipping Destination</div>
          <div class="font-semibold" id="confCustAddress">-</div>
          <div class="text-xs text-muted" id="confCustContact">-</div>
        </div>
      </div>

      <h3 style="font-size: 1.1rem; font-weight: 800; margin-bottom: 12px;">Ordered Stationery Items</h3>
      <table class="cart-table" style="margin-bottom: 24px;">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th class="text-right">Total</th>
          </tr>
        </thead>
        <tbody id="confItemsList">
          <!-- Loaded by app.js -->
        </tbody>
      </table>

      <div class="flex justify-between items-center" style="padding: 16px; background: #f8fafc; border-radius: 8px; margin-bottom: 28px;">
        <span class="font-bold">Total Charged:</span>
        <span class="font-bold" style="font-size: 1.35rem; color: var(--secondary);" id="confTotal">$0.00</span>
      </div>

      <div class="flex justify-between items-center flex-wrap gap-3">
        <a href="products.html" class="btn btn-outline">← Back to Storefront</a>
        <a href="admin-orders.html" class="btn btn-secondary">
          Track in Staff Portal →
        </a>
      </div>
    </div>
  </main>

  <!-- Global Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="brand-logo" style="color: #fff; margin-bottom: 12px;">
            <span class="brand-icon">✏️</span>
            <span>EduCraft Supplies</span>
          </div>
          <p class="text-sm" style="color: #94a3b8; max-width: 320px;">
            Premium raw educational materials, stationery, paper products, and classroom essentials designed for students, teachers, and creators.
          </p>
        </div>
        <div class="footer-col">
          <h4>Storefront</h4>
          <ul class="footer-links">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All 24 School Items</a></li>
            <li><a href="order.html">Shopping Cart</a></li>
            <li><a href="checkout.html">Direct Checkout</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul class="footer-links">
            <li><a href="products.html?category=writing">Writing & Pencils</a></li>
            <li><a href="products.html?category=paper">Paper & Notebooks</a></li>
            <li><a href="products.html?category=art">Art & Drawing</a></li>
            <li><a href="products.html?category=tools">Desk Tools</a></li>
            <li><a href="products.html?category=geometry">Math & Geometry</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Staff Admin</h4>
          <ul class="footer-links">
            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
            <li><a href="admin-inventory.html">Stock & Price Editor</a></li>
            <li><a href="admin-orders.html">Order State Machine</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 EduCraft Supplies Storefront. Built for Django E-Commerce Architecture.</span>
        <span>Local Stock Concurrency & Atomic Cart Session Enabled</span>
      </div>
    </div>
  </footer>

  <script src="app.js"></script>
</body>
</html>

```

---

## Staff Portal Dashboard Template (templates/staff/admin-dashboard.html) (`admin-dashboard.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Admin Dashboard — EduCraft Fulfillment</title>
  
  <link rel="stylesheet" href="style.css">
</head>
<body style="background: #f1f5f9;">

  <!-- Staff Portal Top Bar -->
  <header class="admin-header-bar">
    <div class="container flex justify-between items-center">
      <div class="flex items-center gap-3">
        <a href="admin-dashboard.html" class="brand-logo" style="color: #fff;">
          <span class="brand-icon" style="background: #3b82f6;">🛠️</span>
          <span>EduCraft <span style="font-size: 0.85rem; font-weight: normal; color: #94a3b8;">Staff Portal</span></span>
        </a>
      </div>

      <nav class="admin-nav">
        <a href="admin-dashboard.html" class="admin-nav-link active">Dashboard</a>
        <a href="admin-inventory.html" class="admin-nav-link ">Inventory & Stock</a>
        <a href="admin-orders.html" class="admin-nav-link ">Fulfillment Orders</a>
        <a href="index.html" class="btn btn-outline btn-sm" style="color: #cbd5e1; border-color: #475569;">
          ← View Storefront
        </a>
      </nav>
    </div>
  </header>

  <main class="container-wide" style="padding: 32px 20px 64px;" id="adminDashboard">
    <div class="flex justify-between items-center" style="margin-bottom: 24px;">
      <div>
        <h1 style="font-size: 1.85rem; font-weight: 800; color: #0f172a;">Store Operations & KPI Overview</h1>
        <p class="text-sm text-muted">Real-time metrics, low inventory warnings, and order pipeline status.</p>
      </div>

      <div class="flex gap-2">
        <a href="admin-inventory.html" class="btn btn-outline btn-sm">+ Manage Stock</a>
        <a href="admin-orders.html" class="btn btn-primary btn-sm">Process Orders</a>
      </div>
    </div>

    <!-- KPI Metric Cards Grid -->
    <div class="admin-kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Total Realized Revenue</span>
        <div class="kpi-value" id="kpiTotalSales" style="color: #15803d;">$0.00</div>
        <span class="kpi-sub">Excludes cancelled orders</span>
      </div>

      <div class="kpi-card">
        <span class="kpi-label">Total Orders Handled</span>
        <div class="kpi-value" id="kpiTotalOrders">0</div>
        <span class="kpi-sub">Customer submissions</span>
      </div>

      <div class="kpi-card">
        <span class="kpi-label">Low Stock Alerts</span>
        <div class="kpi-value" id="kpiLowStock" style="color: #b45309;">0</div>
        <span class="kpi-sub">Items with ≤ 5 units left</span>
      </div>

      <div class="kpi-card">
        <span class="kpi-label">Active Product SKUs</span>
        <div class="kpi-value" id="kpiActiveSkus" style="color: #1d4ed8;">24</div>
        <span class="kpi-sub">Across 5 school categories</span>
      </div>
    </div>

    <!-- Order State Machine Pipeline Counters -->
    <section class="summary-card" style="margin-bottom: 32px; background: #ffffff;">
      <h3 style="font-size: 1.1rem; font-weight: 800; margin-bottom: 16px;">Order State Machine Pipeline</h3>
      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px;">
        <div style="background: #fef3c7; border: 1px solid #fde68a; padding: 14px; border-radius: 8px;">
          <div class="text-xs uppercase font-bold" style="color: #b45309;">Pending Orders</div>
          <div style="font-size: 1.75rem; font-weight: 800; color: #b45309;" id="countPending">0</div>
        </div>

        <div style="background: #e0f2fe; border: 1px solid #bae6fd; padding: 14px; border-radius: 8px;">
          <div class="text-xs uppercase font-bold" style="color: #0369a1;">Paid Orders</div>
          <div style="font-size: 1.75rem; font-weight: 800; color: #0369a1;" id="countPaid">0</div>
        </div>

        <div style="background: #f3e8ff; border: 1px solid #e9d5ff; padding: 14px; border-radius: 8px;">
          <div class="text-xs uppercase font-bold" style="color: #6b21a8;">Shipped Orders</div>
          <div style="font-size: 1.75rem; font-weight: 800; color: #6b21a8;" id="countShipped">0</div>
        </div>

        <div style="background: #dcfce7; border: 1px solid #bbf7d0; padding: 14px; border-radius: 8px;">
          <div class="text-xs uppercase font-bold" style="color: #15803d;">Delivered Orders</div>
          <div style="font-size: 1.75rem; font-weight: 800; color: #15803d;" id="countDelivered">0</div>
        </div>

        <div style="background: #fee2e2; border: 1px solid #fecaca; padding: 14px; border-radius: 8px;">
          <div class="text-xs uppercase font-bold" style="color: #b91c1c;">Cancelled (Restocked)</div>
          <div style="font-size: 1.75rem; font-weight: 800; color: #b91c1c;" id="countCancelled">0</div>
        </div>
      </div>
    </section>

    <!-- Two-Column Tables: Low Stock Warnings & Recent Orders -->
    <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 24px;">
      <!-- Low Stock Warnings -->
      <div class="cart-table-card">
        <div style="padding: 16px 20px; border-bottom: 1px solid var(--border); background: #ffffff;">
          <h3 style="font-size: 1.05rem; font-weight: 800; color: #b45309;">⚠️ Critical Stock Warnings (≤ 5 units)</h3>
        </div>
        <table class="cart-table" id="adminLowStockTable">
          <thead>
            <tr>
              <th>Item</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <!-- Loaded by app.js -->
          </tbody>
        </table>
      </div>

      <!-- Recent Orders Table -->
      <div class="cart-table-card">
        <div style="padding: 16px 20px; border-bottom: 1px solid var(--border); background: #ffffff; display: flex; justify-content: space-between; align-items: center;">
          <h3 style="font-size: 1.05rem; font-weight: 800;">Recent Orders</h3>
          <a href="admin-orders.html" class="text-xs text-muted font-bold">View All →</a>
        </div>
        <table class="cart-table" id="adminRecentOrdersTable">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <!-- Loaded by app.js -->
          </tbody>
        </table>
      </div>
    </div>
  </main>

  <script src="app.js"></script>
</body>
</html>

```

---

## Staff Inventory & Stock Editor Template (templates/staff/admin-inventory.html) (`admin-inventory.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Inventory & Stock Management — EduCraft</title>
  
  <link rel="stylesheet" href="style.css">
</head>
<body style="background: #f1f5f9;">

  <!-- Staff Portal Top Bar -->
  <header class="admin-header-bar">
    <div class="container flex justify-between items-center">
      <div class="flex items-center gap-3">
        <a href="admin-dashboard.html" class="brand-logo" style="color: #fff;">
          <span class="brand-icon" style="background: #3b82f6;">🛠️</span>
          <span>EduCraft <span style="font-size: 0.85rem; font-weight: normal; color: #94a3b8;">Staff Portal</span></span>
        </a>
      </div>

      <nav class="admin-nav">
        <a href="admin-dashboard.html" class="admin-nav-link ">Dashboard</a>
        <a href="admin-inventory.html" class="admin-nav-link active">Inventory & Stock</a>
        <a href="admin-orders.html" class="admin-nav-link ">Fulfillment Orders</a>
        <a href="index.html" class="btn btn-outline btn-sm" style="color: #cbd5e1; border-color: #475569;">
          ← View Storefront
        </a>
      </nav>
    </div>
  </header>

  <main class="container-wide" style="padding: 32px 20px 64px;">
    <div class="flex justify-between items-center" style="margin-bottom: 24px; flex-wrap: wrap; gap: 14px;">
      <div>
        <h1 style="font-size: 1.85rem; font-weight: 800;">School Supplies Inventory Management</h1>
        <p class="text-sm text-muted">Update stock in real-time, edit unit prices, and add new stationery materials.</p>
      </div>

      <button id="btnOpenAddProductModal" class="btn btn-primary">
        + Add New Product Item
      </button>
    </div>

    <!-- Search & Filter Controls -->
    <div class="controls-bar">
      <div style="flex: 1; min-width: 260px;">
        <input type="text" id="adminProductSearch" class="form-control" placeholder="🔍 Search SKU, product name, or category...">
      </div>

      <div class="flex items-center gap-3">
        <label class="text-sm text-muted font-semibold">Category:</label>
        <select id="adminCategoryFilter" class="form-control" style="width: auto;">
          <option value="all">All Categories</option>
          <option value="writing">Writing Instruments</option>
          <option value="paper">Paper & Notebooks</option>
          <option value="art">Art & Drawing</option>
          <option value="tools">Desk Tools</option>
          <option value="geometry">Geometry & Math</option>
        </select>
      </div>
    </div>

    <!-- Inventory Data Table -->
    <div class="cart-table-card">
      <table class="cart-table" id="adminInventoryTable">
        <thead>
          <tr>
            <th>Product & SKU</th>
            <th>Category</th>
            <th>Unit Price ($)</th>
            <th>Stock Count (Editable)</th>
            <th>Availability</th>
            <th class="text-right">Preview</th>
          </tr>
        </thead>
        <tbody>
          <!-- Dynamically populated and saved to localStorage by app.js -->
        </tbody>
      </table>
    </div>
  </main>

  <!-- Add New Product Modal Dialog -->
  <div class="modal-overlay" id="addProductModal">
    <div class="modal-card">
      <div class="modal-header">
        <h3 style="font-size: 1.25rem; font-weight: 800;">Add New School Supply Item</h3>
        <button class="close-modal-btn" id="btnCloseModal">&times;</button>
      </div>

      <form id="newProductForm">
        <div class="form-group">
          <label class="form-label" for="newProdName">Product Title *</label>
          <input type="text" id="newProdName" class="form-control" placeholder="e.g. Waterproof Art Marker" required>
        </div>

        <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="newProdCategory">Category *</label>
            <select id="newProdCategory" class="form-control" required>
              <option value="writing">Writing Instruments</option>
              <option value="paper">Paper & Notebooks</option>
              <option value="art">Art & Drawing</option>
              <option value="tools">Desk Tools</option>
              <option value="geometry">Geometry & Math</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="newProdEmoji">Icon / Emoji</label>
            <input type="text" id="newProdEmoji" class="form-control" placeholder="e.g. 🖊️ or 📏" value="📦">
          </div>
        </div>

        <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 14px;">
          <div class="form-group">
            <label class="form-label" for="newProdPrice">Price ($) *</label>
            <input type="number" step="0.01" id="newProdPrice" class="form-control" placeholder="4.99" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="newProdStock">Initial Stock *</label>
            <input type="number" id="newProdStock" class="form-control" placeholder="25" value="25" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="newProdDesc">Description</label>
          <textarea id="newProdDesc" class="form-control" rows="2" placeholder="Brief product overview for students or teachers..."></textarea>
        </div>

        <div class="flex justify-between items-center" style="margin-top: 20px;">
          <button type="button" class="btn btn-outline" onclick="document.getElementById('addProductModal').classList.remove('open')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save to Inventory</button>
        </div>
      </form>
    </div>
  </div>

  <script src="app.js"></script>
</body>
</html>

```

---

## Staff Order Fulfillment & State Machine Template (templates/staff/admin-orders.html) (`admin-orders.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Order Fulfillment & Dispatch — EduCraft</title>
  
  <link rel="stylesheet" href="style.css">
</head>
<body style="background: #f1f5f9;">

  <!-- Staff Portal Top Bar -->
  <header class="admin-header-bar">
    <div class="container flex justify-between items-center">
      <div class="flex items-center gap-3">
        <a href="admin-dashboard.html" class="brand-logo" style="color: #fff;">
          <span class="brand-icon" style="background: #3b82f6;">🛠️</span>
          <span>EduCraft <span style="font-size: 0.85rem; font-weight: normal; color: #94a3b8;">Staff Portal</span></span>
        </a>
      </div>

      <nav class="admin-nav">
        <a href="admin-dashboard.html" class="admin-nav-link ">Dashboard</a>
        <a href="admin-inventory.html" class="admin-nav-link ">Inventory & Stock</a>
        <a href="admin-orders.html" class="admin-nav-link active">Fulfillment Orders</a>
        <a href="index.html" class="btn btn-outline btn-sm" style="color: #cbd5e1; border-color: #475569;">
          ← View Storefront
        </a>
      </nav>
    </div>
  </header>

  <main class="container-wide" style="padding: 32px 20px 64px;">
    <div class="flex justify-between items-center" style="margin-bottom: 24px; flex-wrap: wrap; gap: 14px;">
      <div>
        <h1 style="font-size: 1.85rem; font-weight: 800;">Order Fulfillment & State Management</h1>
        <p class="text-sm text-muted">
          Manage order lifecycle states: <code>Pending → Paid → Shipped → Delivered</code>. Cancelling an order automatically restores inventory stock.
        </p>
      </div>
    </div>

    <!-- Filter & Search Controls -->
    <div class="controls-bar">
      <div style="flex: 1; min-width: 260px;">
        <input type="text" id="adminOrderSearch" class="form-control" placeholder="🔍 Search by Order ID, customer name, email, or phone...">
      </div>

      <div class="flex items-center gap-3">
        <label class="text-sm text-muted font-semibold">Filter State:</label>
        <select id="adminOrderStatusFilter" class="form-control" style="width: auto;">
          <option value="all">All States</option>
          <option value="Pending">Pending (Awaiting Payment)</option>
          <option value="Paid">Paid (Verified)</option>
          <option value="Shipped">Shipped (Dispatched)</option>
          <option value="Delivered">Delivered (Completed)</option>
          <option value="Cancelled">Cancelled (Auto-Restocked)</option>
        </select>
      </div>
    </div>

    <!-- Orders Management Table -->
    <div class="cart-table-card">
      <table class="cart-table" id="adminOrdersTable">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Timestamp</th>
            <th>Customer & Delivery Address</th>
            <th>Purchased Items</th>
            <th>Payment</th>
            <th>Total</th>
            <th>State Transition</th>
          </tr>
        </thead>
        <tbody>
          <!-- Loaded by app.js -->
        </tbody>
      </table>
    </div>
  </main>

  <script src="app.js"></script>
</body>
</html>

```

---

