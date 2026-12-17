from decimal import Decimal
from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse
from .models import Category, Product, Order


class EcommerceFlowTests(TestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Gear", slug="gear-test")
        self.product = Product.objects.create(
            category=self.category,
            name="Weatherproof Jacket",
            slug="weatherproof-jacket-test",
            price=Decimal("40.00"),
            stock=2,
            is_active=True,
        )
        self.sold_out_product = Product.objects.create(
            category=self.category,
            name="Limited Cap",
            slug="limited-cap-test",
            price=Decimal("15.00"),
            stock=0,
            is_active=True,
        )

    def test_cannot_add_sold_out_product_to_cart(self):
        response = self.client.post(
            reverse("ecommerce:cart_add", args=[self.sold_out_product.id]),
            {"quantity": 1},
        )
        self.assertRedirects(response, self.sold_out_product.get_absolute_url())
        self.assertEqual(self.client.session.get("cart", {}), {})

    def test_cart_caps_quantity_at_available_stock(self):
        self.client.post(
            reverse("ecommerce:cart_add", args=[self.product.id]),
            {"quantity": 99},
        )
        cart = self.client.session["cart"]
        self.assertEqual(cart[str(self.product.id)]["quantity"], 2)

    def test_empty_cart_redirects_away_from_checkout(self):
        response = self.client.get(reverse("ecommerce:checkout"))
        self.assertRedirects(response, reverse("ecommerce:product_list"))

    def test_atomic_checkout_deducts_stock_and_snapshots_price(self):
        # Add 2 units to cart
        self.client.post(
            reverse("ecommerce:cart_add", args=[self.product.id]),
            {"quantity": 2},
        )

        # Submit valid checkout form
        response = self.client.post(
            reverse("ecommerce:checkout"),
            {
                "full_name": "Jane Doe",
                "email": "jane@example.com",
                "phone": "555-0199",
                "address": "123 Market St",
                "payment_method": Order.PaymentMethod.COD,
            },
        )

        order = Order.objects.latest("id")
        self.assertRedirects(response, reverse("ecommerce:order_success", args=[order.id]))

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
            reverse("ecommerce:cart_add", args=[self.product.id]),
            {"quantity": 2},
        )

        # Simulate another buyer buying 1 unit before checkout submits
        self.product.stock = 1
        self.product.save()

        response = self.client.post(
            reverse("ecommerce:checkout"),
            {
                "full_name": "Late Buyer",
                "email": "late@example.com",
                "phone": "555-0100",
                "address": "456 Side Ave",
                "payment_method": Order.PaymentMethod.COD,
            },
        )

        # Transaction must roll back: stock remains 1 and redirects to cart
        self.assertRedirects(response, reverse("ecommerce:cart_detail"))
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 1)

    def test_storefront_has_zero_admin_footprint(self):
        """Ordinary customers must never see back-office or staff portal links."""
        res_home = self.client.get(reverse("ecommerce:home"))
        content = res_home.content.decode()
        self.assertNotIn("Staff Portal", content)
        self.assertNotIn("staff-pill", content)
        self.assertNotIn("admin-dashboard", content)

    def test_product_image_fallback_is_rendered_in_catalog_and_detail(self):
        product = Product.objects.create(
            category=self.category,
            name="Cedar Wood HB Graphite Pencils",
            slug="cedar-wood-hb-graphite-pencils-pack-of-12",
            price=Decimal("3.49"),
            stock=5,
        )
        image_url = "https://live.staticflickr.com/2388/2376598010_9543d6a12b_b.jpg"

        catalog_response = self.client.get(reverse("ecommerce:product_list"))
        detail_response = self.client.get(product.get_absolute_url())

        self.assertContains(catalog_response, image_url)
        self.assertContains(catalog_response, 'class="product-emoji" hidden')
        self.assertContains(detail_response, image_url)
        self.assertContains(detail_response, 'class="detail-emoji-large" hidden')

    def test_staff_portal_requires_staff_auth(self):
        """Unauthenticated users must be blocked from accessing staff operations."""
        res = self.client.get(reverse("ecommerce:staff_orders"))
        self.assertEqual(res.status_code, 302)
        self.assertIn("admin/login", res.url)

    def test_admin_dashboard_requires_superuser(self):
        """Staff members without superuser access must be blocked from executive dashboard."""
        res = self.client.get(reverse("ecommerce:executive_dashboard"))
        self.assertEqual(res.status_code, 302)
        self.assertIn("admin/login", res.url)

    def test_ajax_cart_add_updates_session_without_redirect(self):
        """Adding an item via AJAX updates session cart and returns JSON count."""
        res = self.client.post(
            reverse("ecommerce:cart_add", args=[self.product.id]),
            {"quantity": 1},
            HTTP_X_REQUESTED_WITH="XMLHttpRequest",
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["ok"])
        self.assertEqual(data["cart_count"], 1)
        self.assertEqual(self.client.session["cart"][str(self.product.id)]["quantity"], 1)

    def test_non_ajax_cart_add_stays_on_referer_unless_override(self):
        """Standard POST stays on referer page; override POST redirects to cart_detail."""
        res = self.client.post(
            reverse("ecommerce:cart_add", args=[self.product.id]),
            {"quantity": 1},
            HTTP_REFERER="http://testserver/products/",
        )
        self.assertRedirects(res, "http://testserver/products/", fetch_redirect_response=False)

        res_override = self.client.post(
            reverse("ecommerce:cart_add", args=[self.product.id]),
            {"quantity": 2, "override": "True"},
        )
        self.assertRedirects(res_override, reverse("ecommerce:cart_detail"))
