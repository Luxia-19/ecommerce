# Milestone 5 — Atomic Checkout & Order Receipt

**Goal:** Build `OrderCreateForm`, implement concurrency-safe checkout using `transaction.atomic()` and `select_for_update()` to deduct stock without overselling, and create the checkout and order confirmation templates.

---

## 1. Create `store/forms.py`

```python
from django import forms
from .models import Order


class OrderCreateForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ["full_name", "email", "phone", "address", "payment_method"]
        widgets = {
            "full_name": forms.TextInput(attrs={"class": "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"}),
            "email": forms.EmailInput(attrs={"class": "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"}),
            "phone": forms.TextInput(attrs={"class": "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"}),
            "address": forms.Textarea(attrs={"rows": 3, "class": "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"}),
            "payment_method": forms.RadioSelect(),
        }
```

---

## 2. Add Atomic Checkout Views in `store/views.py`

Append these imports and views to `store/views.py`:

```python
from django.db import transaction
from .forms import OrderCreateForm
from .models import Order, OrderItem


def checkout(request):
    cart = Cart(request)
    if len(cart) == 0:
        messages.warning(request, "Your cart is empty.")
        return redirect("store:product_list")

    if request.method == "POST":
        form = OrderCreateForm(request.POST)
        if form.is_valid():
            try:
                with transaction.atomic():
                    order = form.save(commit=False)
                    if request.user.is_authenticated:
                        order.user = request.user
                    order.save()

                    for item in cart:
                        # Lock product row until transaction finishes
                        product = Product.objects.select_for_update().get(id=item["product"].id)
                        if product.stock < item["quantity"]:
                            raise ValueError(
                                f"Insufficient stock for {product.name}. Only {product.stock} left."
                            )

                        OrderItem.objects.create(
                            order=order,
                            product=product,
                            price=product.price,  # Price snapshot
                            quantity=item["quantity"],
                        )
                        product.stock -= item["quantity"]
                        product.save(update_fields=["stock"])

                    cart.clear()
                    return redirect("store:order_success", order_id=order.id)

            except ValueError as err:
                messages.error(request, str(err))
                return redirect("store:cart_detail")
    else:
        initial = {}
        if request.user.is_authenticated:
            initial = {
                "full_name": request.user.get_full_name() or request.user.username,
                "email": request.user.email,
            }
        form = OrderCreateForm(initial=initial)

    return render(request, "store/checkout.html", {"cart": cart, "form": form})


def order_success(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    return render(request, "store/order_success.html", {"order": order})
```

---

## 3. Update `store/urls.py`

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
    path("checkout/", views.checkout, name="checkout"),
    path("order/success/<int:order_id>/", views.order_success, name="order_success"),
]
```

---

## 4. Create Checkout & Order Receipt Templates

Update the `"Proceed to Checkout"` button href in `templates/store/cart_detail.html` from `#` to `{% url 'store:checkout' %}`.

### `templates/store/checkout.html`
```html
{% extends "base.html" %}

{% block title %}Checkout — ShopName{% endblock %}

{% block content %}
<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
    <!-- Left Column: Shipping Form -->
    <div class="lg:col-span-7 rounded-lg border border-slate-200 p-6">
        <h1 class="text-xl font-bold mb-6">Shipping &amp; Contact Details</h1>
        <form method="post" class="space-y-4">
            {% csrf_token %}
            {% for field in form %}
            <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">{{ field.label }}</label>
                {{ field }}
                {% if field.errors %}
                <p class="mt-1 text-xs text-red-600">{{ field.errors|striptags }}</p>
                {% endif %}
            </div>
            {% endfor %}

            <button type="submit"
                    class="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
                Place Order Now
            </button>
        </form>
    </div>

    <!-- Right Column: Sticky Order Summary -->
    <div class="lg:col-span-5 rounded-lg border border-slate-200 bg-slate-50 p-6">
        <h2 class="text-lg font-bold mb-4">Order Summary</h2>
        <ul class="divide-y divide-slate-200 text-sm mb-4">
            {% for item in cart %}
            <li class="py-2.5 flex justify-between">
                <span>{{ item.quantity }}x {{ item.product.name }}</span>
                <span class="font-medium">${{ item.total_price }}</span>
            </li>
            {% endfor %}
        </ul>
        <div class="border-t border-slate-200 pt-4 space-y-2 text-sm">
            <div class="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>Free ($0.00)</span>
            </div>
            <div class="flex justify-between text-base font-bold text-slate-900 pt-2">
                <span>Total</span>
                <span>${{ cart.get_total_price }}</span>
            </div>
        </div>
    </div>
</div>
{% endblock %}
```

### `templates/store/order_success.html`
```html
{% extends "base.html" %}

{% block title %}Order #{{ order.id }} Confirmed — ShopName{% endblock %}

{% block content %}
<div class="max-w-xl mx-auto rounded-lg border border-slate-200 p-8 text-center">
    <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xl">
        &#10003;
    </div>
    <h1 class="text-2xl font-bold text-slate-900">Thank you, {{ order.full_name }}!</h1>
    <p class="mt-2 text-sm text-slate-600">
        Your order <strong>#{{ order.id }}</strong> has been received and is currently <strong>{{ order.get_status_display }}</strong>.
    </p>

    <div class="mt-6 rounded-lg bg-slate-50 border border-slate-200 p-4 text-left text-sm">
        <p class="font-semibold mb-2">Items Ordered:</p>
        <ul class="space-y-1 text-slate-600">
            {% for item in order.items.all %}
            <li class="flex justify-between">
                <span>{{ item.quantity }}x {{ item.product.name }}</span>
                <span>${{ item.subtotal }}</span>
            </li>
            {% endfor %}
        </ul>
        <div class="mt-3 pt-3 border-t border-slate-200 flex justify-between font-bold text-slate-900">
            <span>Total Paid / Due</span>
            <span>${{ order.total_cost }}</span>
        </div>
    </div>

    <a href="{% url 'store:product_list' %}"
       class="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
        Continue Shopping
    </a>
</div>
{% endblock %}
```

---

## 5. Verification Checklist

* [ ] Complete a full end-to-end checkout and confirm redirect to `/order/success/<id>/`.
* [ ] Check Django Admin (`Orders` and `Products`) to confirm `OrderItem` rows exist and `Product.stock` decremented accurately.
* [ ] Verify the session cart resets to `0` after order placement.
* [ ] Commit milestone (`git add . && git commit -m "feat: milestone 5 atomic checkout and order confirmation"`).