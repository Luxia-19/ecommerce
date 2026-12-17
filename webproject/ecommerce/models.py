from decimal import Decimal
from django.conf import settings
from django.db import models
from django.urls import reverse


PRODUCT_IMAGE_FALLBACKS = {
    "cedar-wood-hb-graphite-pencils-pack-of-12": "https://live.staticflickr.com/2388/2376598010_9543d6a12b_b.jpg",  # Dvortygirl (CC BY-SA)
    "retractable-ballpoint-pens-pack-of-10-black-blue": "https://live.staticflickr.com/6235/6254309223_442ef5fa4c_b.jpg",  # Emilio_13 (CC BY-SA)
    "fine-point-05mm-quick-dry-gel-pens-set-of-6": "https://upload.wikimedia.org/wikipedia/commons/8/85/Gel_pen_versus_ballpoint_pen.jpg",  # Intellectualrunoff (CC BY-SA)
    "mechanical-drafting-pencil-07mm-with-lead-refill": "https://upload.wikimedia.org/wikipedia/commons/e/e0/Faber-Castell_Poly_mechanical_pencil.png",  # Netto-kun11 (CC BY-SA)
    "college-ruled-hardcover-notebook-160-pages": "https://live.staticflickr.com/4003/4371740652_3444ccb980_b.jpg",  # simonov (CC BY-SA)
    "pastel-color-sticky-notes-6-pads-x-100-sheets": "https://live.staticflickr.com/7434/13903379060_ab3d40064b_b.jpg",  # flazingo_photos (CC BY-SA)
    "artist-grade-soft-core-colored-pencils-set-of-36": "https://live.staticflickr.com/4043/4268864706_a9387f7ba2_b.jpg",  # Horia Varlan (CC BY)
    "kneaded-art-eraser-vinyl-eraser-combo": "https://live.staticflickr.com/3201/3005650135_1aa4822f2a_b.jpg",  # shawncampbell (CC BY)
    "heavy-duty-desktop-stapler-with-1000-staples": "https://live.staticflickr.com/1392/898329449_8188879dca_b.jpg",  # Afroswede (CC BY-SA)
    "ergonomic-8-inch-titanium-crafting-scissors": "https://live.staticflickr.com/2597/3708293822_70be41ce99_b.jpg",  # James Bowe (CC BY)
    "stainless-steel-precision-compass-protractor-set": "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA2L2pvYjk0Ny0xMDEteC5qcGc.jpg",  # Rawpixel (CC0)
}


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        return reverse("ecommerce:product_list_by_category", args=[self.slug])


class Product(models.Model):
    category = models.ForeignKey(
        Category,
        related_name="products",
        on_delete=models.CASCADE,
    )
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField(default=0)
    image = models.ImageField(upload_to="products/%Y/%m/", blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["slug"]),
            models.Index(fields=["is_active", "category"]),
        ]

    def __str__(self):
        return self.name

    @property
    def is_in_stock(self):
        return self.stock > 0

    @property
    def display_image_url(self):
        if self.image:
            return self.image.url
        return PRODUCT_IMAGE_FALLBACKS.get(self.slug, "")

    def get_absolute_url(self):
        return reverse("ecommerce:product_detail", args=[self.slug])


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending Payment"
        PAID = "PAID", "Paid"
        SHIPPED = "SHIPPED", "Shipped"
        DELIVERED = "DELIVERED", "Delivered"
        CANCELLED = "CANCELLED", "Cancelled"

    class PaymentMethod(models.TextChoices):
        COD = "COD", "Cash on Delivery"
        CARD = "CARD", "Card / Digital Payment"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="orders",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    address = models.TextField()
    payment_method = models.CharField(
        max_length=10,
        choices=PaymentMethod.choices,
        default=PaymentMethod.COD,
    )
    status = models.CharField(
        max_length=15,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.id} — {self.full_name}"

    @property
    def total_cost(self) -> Decimal:
        return sum((item.subtotal for item in self.items.all()), Decimal("0.00"))


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        related_name="items",
        on_delete=models.CASCADE,
    )
    product = models.ForeignKey(
        Product,
        related_name="order_items",
        on_delete=models.PROTECT,
    )
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.quantity}x {self.product.name} (Order #{self.order.id})"

    @property
    def subtotal(self) -> Decimal:
        return self.price * self.quantity