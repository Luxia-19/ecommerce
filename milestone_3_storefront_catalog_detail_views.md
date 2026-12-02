# Milestone 3 — Storefront Catalog & Detail Views

**Goal:** Build the storefront discovery views (`product_list` with category filtering and search, plus `product_detail`) and responsive Tailwind CSS templates matching your wireframes.

---

## 1. Create Views in `store/views.py`

```python
from django.db.models import Q
from django.shortcuts import get_object_or_404, render
from .models import Category, Product


def product_list(request, category_slug=None):
    category = None
    categories = Category.objects.all()
    products = Product.objects.filter(is_active=True).select_related("category")

    if category_slug:
        category = get_object_or_404(Category, slug=category_slug)
        products = products.filter(category=category)

    query = request.GET.get("q", "").strip()
    if query:
        products = products.filter(
            Q(name__icontains=query) | Q(description__icontains=query)
        )

    return render(
        request,
        "store/product_list.html",
        {
            "category": category,
            "categories": categories,
            "products": products,
            "query": query,
        },
    )


def product_detail(request, slug):
    product = get_object_or_404(Product, slug=slug, is_active=True)
    return render(request, "store/product_detail.html", {"product": product})
```

---

## 2. Update `store/urls.py`

```python
from django.urls import path
from . import views

app_name = "store"

urlpatterns = [
    path("", views.product_list, name="product_list"),
    path("category/<slug:category_slug>/", views.product_list, name="product_list_by_category"),
    path("product/<slug:slug>/", views.product_detail, name="product_detail"),
]
```

---

## 3. Build Base & Storefront Templates

### `templates/base.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}ShopName{% endblock %}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-white text-slate-900 min-h-screen flex flex-col">
    <!-- Sticky Header -->
    <header class="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <a href="{% url 'store:product_list' %}" class="text-xl font-bold tracking-tight text-slate-900">
                ShopName
            </a>

            <!-- Search Bar -->
            <form action="{% url 'store:product_list' %}" method="get" class="flex-1 max-w-md">
                <input type="text" name="q" value="{{ request.GET.q|default:'' }}"
                       placeholder="Search products..."
                       class="w-full rounded-lg border border-slate-300 px-4 py-1.5 text-sm focus:border-indigo-600 focus:outline-none">
            </form>

            <!-- Cart Badge (wired dynamically in Milestone 4) -->
            <a href="#" class="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-1.5 text-sm font-medium hover:bg-slate-50">
                <span>Cart</span>
                <span class="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
                    {% if cart %}{{ cart|length }}{% else %}0{% endif %}
                </span>
            </a>
        </div>
    </header>

    <!-- Flash Messages -->
    {% if messages %}
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 space-y-2">
        {% for message in messages %}
        <div class="rounded-lg border px-4 py-3 text-sm {% if message.tags == 'error' %}bg-red-50 border-red-200 text-red-700{% else %}bg-indigo-50 border-indigo-200 text-indigo-700{% endif %}">
            {{ message }}
        </div>
        {% endfor %}
    </div>
    {% endif %}

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {% block content %}{% endblock %}
    </main>
</body>
</html>
```

### `templates/store/product_list.html`
```html
{% extends "base.html" %}

{% block title %}{% if category %}{{ category.name }}{% else %}All Products{% endif %} — ShopName{% endblock %}

{% block content %}
<div class="flex flex-col md:flex-row gap-8">
    <!-- Category Sidebar -->
    <aside class="w-full md:w-60 shrink-0">
        <div class="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Categories</h2>
            <ul class="space-y-1 text-sm">
                <li>
                    <a href="{% url 'store:product_list' %}"
                       class="block rounded-md px-3 py-2 font-medium {% if not category %}bg-indigo-600 text-white{% else %}text-slate-700 hover:bg-slate-200/60{% endif %}">
                        All Products
                    </a>
                </li>
                {% for c in categories %}
                <li>
                    <a href="{{ c.get_absolute_url }}"
                       class="block rounded-md px-3 py-2 font-medium {% if category.slug == c.slug %}bg-indigo-600 text-white{% else %}text-slate-700 hover:bg-slate-200/60{% endif %}">
                        {{ c.name }}
                    </a>
                </li>
                {% endfor %}
            </ul>
        </div>
    </aside>

    <!-- Product Grid -->
    <section class="flex-1">
        <div class="flex items-center justify-between mb-6">
            <h1 class="text-2xl font-bold">
                {% if category %}{{ category.name }}{% elif query %}Results for "{{ query }}"{% else %}Featured Products{% endif %}
            </h1>
            <span class="text-sm text-slate-500">{{ products.count }} items</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {% for product in products %}
            <div class="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col">
                <a href="{{ product.get_absolute_url }}" class="aspect-square bg-slate-100 block overflow-hidden">
                    {% if product.image %}
                    <img src="{{ product.image.url }}" alt="{{ product.name }}" class="w-full h-full object-cover">
                    {% else %}
                    <div class="w-full h-full flex items-center justify-center text-slate-400 text-sm">No Image</div>
                    {% endif %}
                </a>
                <div class="p-4 flex-1 flex flex-col">
                    <span class="text-xs font-medium text-indigo-600 uppercase">{{ product.category.name }}</span>
                    <h3 class="mt-1 font-semibold text-slate-900">{{ product.name }}</h3>
                    <p class="mt-1 text-lg font-bold text-slate-900">${{ product.price }}</p>

                    <div class="mt-auto pt-4">
                        {% if product.is_in_stock %}
                        <a href="{{ product.get_absolute_url }}"
                           class="block w-full text-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                            View Item
                        </a>
                        {% else %}
                        <span class="block w-full text-center rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-400 cursor-not-allowed">
                            Sold Out
                        </span>
                        {% endif %}
                    </div>
                </div>
            </div>
            {% empty %}
            <p class="text-slate-500 col-span-full">No products found matching your criteria.</p>
            {% endfor %}
        </div>
    </section>
</div>
{% endblock %}
```

### `templates/store/product_detail.html`
```html
{% extends "base.html" %}

{% block title %}{{ product.name }} — ShopName{% endblock %}

{% block content %}
<a href="{{ product.category.get_absolute_url }}" class="inline-block text-sm text-slate-500 hover:text-indigo-600 mb-6">
    &larr; Back to {{ product.category.name }}
</a>

<div class="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
    <div class="aspect-square rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
        {% if product.image %}
        <img src="{{ product.image.url }}" alt="{{ product.name }}" class="w-full h-full object-cover">
        {% else %}
        <div class="w-full h-full flex items-center justify-center text-slate-400">No Image Available</div>
        {% endif %}
    </div>

    <div>
        <span class="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 uppercase">
            {{ product.category.name }}
        </span>
        <h1 class="mt-3 text-3xl font-bold text-slate-900">{{ product.name }}</h1>

        <div class="mt-4 flex items-center gap-4">
            <span class="text-2xl font-bold text-slate-900">${{ product.price }}</span>
            {% if product.is_in_stock %}
            <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                In Stock: {{ product.stock }} left
            </span>
            {% else %}
            <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                Out of Stock
            </span>
            {% endif %}
        </div>

        <p class="mt-6 text-slate-600 leading-relaxed">{{ product.description|linebreaks }}</p>

        <hr class="my-6 border-slate-200">

        {% if product.is_in_stock %}
        <!-- Action URL wired in Milestone 4 -->
        <form action="#" method="post" class="flex items-center gap-4">
            {% csrf_token %}
            <label for="quantity" class="text-sm font-medium text-slate-700">Qty:</label>
            <input type="number" id="quantity" name="quantity" value="1" min="1" max="{{ product.stock }}"
                   class="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <button type="submit"
                    class="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
                + Add to Cart
            </button>
        </form>
        {% else %}
        <button disabled class="rounded-lg bg-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed">
            Currently Unavailable
        </button>
        {% endif %}
    </div>
</div>
{% endblock %}
```

---

## 4. Verification Checklist

* [ ] Browse `http://127.0.0.1:8000/` and verify category filtering and keyword search (`?q=...`).
* [ ] Confirm out-of-stock products display a disabled `Sold Out` state.
* [ ] Click into a product detail page and confirm image, description, and stock counter render properly.
* [ ] Commit milestone (`git add . && git commit -m "feat: milestone 3 storefront catalog and detail views"`).