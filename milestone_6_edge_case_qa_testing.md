# Milestone 6 — Edge-Case QA Testing

**Goal:** Write automated unit and integration tests (`store/tests.py`) to verify inventory integrity, atomic rollback behavior, price snapshotting, and boundary inputs before deployment.

---

## 1. Automated Test Suite (`store/tests.py`)

Replace `store/tests.py` with the following test suite covering your critical business rules:

```python
from decimal import Decimal
from django.test import TestCase
from django.urls import reverse
from .models import Category, Product, Order


class EcommerceFlowTests(TestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Gear", slug="gear")
        self.product = Product.objects.create(
            category=self.category,
            name="Weatherproof Jacket",
            slug="weatherproof-jacket",
            price=Decimal("40.00"),
            stock=2,
            is_active=True,
        )
        self.sold_out_product = Product.objects.create(
            category=self.category,
            name="Limited Cap",
            slug="limited-cap",
            price=Decimal("15.00"),
            stock=0,
            is_active=True,
        )

    def test_cannot_add_sold_out_product_to_cart(self):
        response = self.client.post(
            reverse("store:cart_add", args=[self.sold_out_product.id]),
            {"quantity": 1},
        )
        self.assertRedirects(response, self.sold_out_product.get_absolute_url())
        self.assertEqual(self.client.session.get("cart", {}), {})

    def test_cart_caps_quantity_at_available_stock(self):
        self.client.post(
            reverse("store:cart_add", args=[self.product.id]),
            {"quantity": 99},
        )
        cart = self.client.session["cart"]
        self.assertEqual(cart[str(self.product.id)]["quantity"], 2)

    def test_empty_cart_redirects_away_from_checkout(self):
        response = self.client.get(reverse("store:checkout"))
        self.assertRedirects(response, reverse("store:product_list"))

    def test_atomic_checkout_deducts_stock_and_snapshots_price(self):
        # Add 2 units to cart
        self.client.post(
            reverse("store:cart_add", args=[self.product.id]),
            {"quantity": 2},
        )

        # Submit valid checkout form
        response = self.client.post(
            reverse("store:checkout"),
            {
                "full_name": "Jane Doe",
                "email": "jane@example.com",
                "phone": "555-0199",
                "address": "123 Market St",
                "payment_method": Order.PaymentMethod.COD,
            },
        )

        order = Order.objects.get()
        self.assertRedirects(response, reverse("store:order_success", args=[order.id]))

        # Verify stock reached 0 and cart cleared
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 0)
        self.assertEqual(self.client.session.get("cart", {}), {})

        # Verify historical price snapshot holds even if catalog price changes
        self.product.price = Decimal("55.00")
        self.product.save()
        order_item = order.items.first()
        self.assertEqual(order_item.price, Decimal("40.00"))
        self.assertEqual(order.total_cost, Decimal("80.00"))

    def test_checkout_rolls_back_if_stock_depleted_mid_session(self):
        self.client.post(
            reverse("store:cart_add", args=[self.product.id]),
            {"quantity": 2},
        )

        # Simulate another buyer buying 1 unit before checkout submits
        self.product.stock = 1
        self.product.save()

        response = self.client.post(
            reverse("store:checkout"),
            {
                "full_name": "Late Buyer",
                "email": "late@example.com",
                "phone": "555-0100",
                "address": "456 Side Ave",
                "payment_method": Order.PaymentMethod.COD,
            },
        )

        # Transaction must roll back: 0 orders created, stock remains 1
        self.assertRedirects(response, reverse("store:cart_detail"))
        self.assertEqual(Order.objects.count(), 0)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 1)
```

---

## 2. Run the Test Suite

```bash
python manage.py test store -v 2
```

---

## 3. Manual Pre-Launch QA Matrix

| Test Scenario | Expected System Behavior | Pass? |
| :--- | :--- | :---: |
| Navigate directly to `/checkout/` with an empty cart | Redirects to `/` with a warning banner | [ ] |
| Submit negative or non-numeric quantity (`-5` or `abc`) | Sanitizes input safely to `1` without throwing a `500` server error | [ ] |
| Open two browser tabs with the last `1` item in stock and submit checkout in both | First order succeeds (`stock -> 0`); second order rolls back cleanly and alerts user | [ ] |
| Admin edits a product's price after an order is placed | Past order receipt still shows the original snapshotted purchase price | [ ] |
| Admin marks a sold product as `is_active = False` | Product disappears from storefront catalog without breaking historical `OrderItem` records | [ ] |

---

## 4. Final Milestone Commit

```bash
git add .
git commit -m "test: milestone 6 automated QA and edge-case verification"
```