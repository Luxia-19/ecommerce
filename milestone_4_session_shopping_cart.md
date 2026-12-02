# Milestone 4 — Session Shopping Cart

**Goal:** Implement a session-backed `Cart` manager (`store/cart.py`) with stock-cap enforcement, register a global context processor for the navbar cart badge, and build the `/cart/` views and template.

---

## 1. Create `store/cart.py`

```python
from decimal import Decimal
from django.conf import settings
from .models import Product


class Cart:
    def __init__(self, request):
        self.session = request.session
        cart = self.session.get(settings.CART_SESSION_ID)
        if not cart:
            cart = self.session[settings.CART_SESSION_ID] = {}
        self.cart = cart

    def add(self, product, quantity=1, override_quantity=False):
        product_id = str(product.id)
        if product_id not in self.cart:
            self.cart[product_id] = {"quantity": 0, "price": str(product.price)}

        if override_quantity:
            new_qty = quantity
        else:
            new_qty = self.cart[product_id]["quantity"] + quantity

        # Enforce inventory ceiling
        self.cart[product_id]["quantity"] = max(1, min(new_qty, product.stock))
        self.save()

    def remove(self, product):
        product_id = str(product.id)
        if product_id in self.cart:
            del self.cart[product_id]
            self.save()

    def save(self):
        self.session.modified = True

    def __iter__(self):
        product_ids = self.cart.keys()
        products = Product.objects.filter(id__in=product_ids)
        cart = self.cart.copy()

        for product in products:
            cart[str(product.id)]["product"] = product

        for item in cart.values():
            if "product" not in item:
                continue
            item["price"] = Decimal(item["price"])
            item["total_price"] = item["price"] * item["quantity"]
            yield item

    def __len__(self):
        return sum(item["quantity"] for item in self.cart.values())

    def get_total_price(self):
        return sum(
            Decimal(item["price"]) * item["quantity"]
            for item in self.cart.values()
        )

    def clear(self):
        del self.session[settings.CART_SESSION_ID]
        self.save()
```

---

## 2. Register Context Processor (`store/context_processors.py`)

Create `store/context_processors.py`:

```python
from .cart import Cart


def cart(request):
    return {"cart": Cart(request)}
```

Add `'store.context_processors.cart'` to `TEMPLATES[0]['OPTIONS']['context_processors']` inside `config/settings.py`.

---

## 3. Add Cart Views & URLs

### Append to `store/views.py`
```python
from django.contrib import messages
from django.shortcuts import redirect
from django.views.decorators.http import require_POST
from .cart import Cart


@require_POST
def cart_add(request, product_id):
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id, is_active=True)

    if product.stock < 1:
        messages.error(request, f"Sorry, {product.name} is out of stock.")
        return redirect(product.get_absolute_url())

    try:
        quantity = int(request.POST.get("quantity", 1))
    except (TypeError, ValueError):
        quantity = 1

    override = request.POST.get("override") == "True"
    cart.add(product=product, quantity=quantity, override_quantity=override)
    messages.success(request, f"Updated {product.name} in your cart.")
    return redirect("store:cart_detail")


@require_POST
def cart_remove(request, product_id):
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id)
    cart.remove(product)
    messages.info(request, f"Removed {product.name} from your cart.")
    return redirect("store:cart_detail")


def cart_detail(request):
    cart = Cart(request)
    return render(request, "store/cart_detail.html", {"cart": cart})
```

### Update `store/urls.py`
```python
from django.urls import path
from . import views

app_name = "store"

urlpatterns = [
    path("", views.product_list, name="product_list"),
    path("category/<slug:category_slug>/", views.product_list, name="product_list_by_category"),
    path("product/<slug:slug>/", views.product_detail, name="product_detail"),
    path("cart/", views.cart_detail, name="cart_detail"),
    path("cart/add/<int:product_id>/", views.cart_add, name="cart_add"),
    path("cart/remove/<int:product_id>/", views.cart_remove, name="cart_remove"),
]
```

---

## 4. Create `templates/store/cart_detail.html` & Update Links

1. In `templates/base.html`, update the Cart navbar link href from `#` to `{% url 'store:cart_detail' %}`.
2. In `templates/store/product_detail.html`, update the Add to Cart form action from `#` to `{% url 'store:cart_add' product.id %}`.
3. Create `templates/store/cart_detail.html`:

```html
{% extends "base.html" %}

{% block title %}Your Shopping Cart — ShopName{% endblock %}

{% block content %}
<h1 class="text-2xl font-bold mb-6">Your Shopping Cart</h1>

{% if cart|length > 0 %}
<div class="rounded-lg border border-slate-200 overflow-hidden">
    <table class="w-full text-left border-collapse">
        <thead class="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
                <th class="py-3 px-4">Product</th>
                <th class="py-3 px-4">Unit Price</th>
                <th class="py-3 px-4">Quantity</th>
                <th class="py-3 px-4">Subtotal</th>
                <th class="py-3 px-4 text-right">Remove</th>
            </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 text-sm">
            {% for item in cart %}
            {% with product=item.product %}
            <tr>
                <td class="py-4 px-4 font-medium">
                    <a href="{{ product.get_absolute_url }}" class="hover:text-indigo-600">{{ product.name }}</a>
                </td>
                <td class="py-4 px-4">${{ item.price }}</td>
                <td class="py-4 px-4">
                    <form action="{% url 'store:cart_add' product.id %}" method="post" class="inline-flex items-center gap-2">
                        {% csrf_token %}
                        <input type="hidden" name="override" value="True">
                        <input type="number" name="quantity" value="{{ item.quantity }}" min="1" max="{{ product.stock }}"
                               class="w-16 rounded border border-slate-300 px-2 py-1 text-sm">
                        <button type="submit" class="text-xs font-medium text-indigo-600 hover:underline">Update</button>
                    </form>
                </td>
                <td class="py-4 px-4 font-semibold">${{ item.total_price }}</td>
                <td class="py-4 px-4 text-right">
                    <form action="{% url 'store:cart_remove' product.id %}" method="post">
                        {% csrf_token %}
                        <button type="submit" class="text-slate-400 hover:text-red-600 font-bold">&times;</button>
                    </form>
                </td>
            </tr>
            {% endwith %}
            {% endfor %}
        </tbody>
    </table>
</div>

<div class="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
    <a href="{% url 'store:product_list' %}" class="text-sm font-medium text-slate-600 hover:text-indigo-600">
        &larr; Continue Shopping
    </a>
    <div class="text-right">
        <p class="text-lg font-bold text-slate-900">Grand Total: ${{ cart.get_total_price }}</p>
        <!-- Checkout link wired in Milestone 5 -->
        <a href="#" class="mt-3 inline-block rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            Proceed to Checkout &rarr;
        </a>
    </div>
</div>
{% else %}
<div class="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center">
    <p class="text-slate-600 mb-4">Your shopping cart is currently empty.</p>
    <a href="{% url 'store:product_list' %}" class="inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
        Browse Products
    </a>
</div>
{% endif %}
{% endblock %}
```

---

## 5. Verification Checklist

* [ ] Add items to the cart and verify the navbar badge updates globally across all pages.
* [ ] Attempt to add more units than available `Product.stock` and verify the cart caps quantity at `product.stock`.
* [ ] Update quantity and remove items on `/cart/`, then refresh the browser to confirm session persistence.
* [ ] Commit milestone (`git add . && git commit -m "feat: milestone 4 session shopping cart"`).