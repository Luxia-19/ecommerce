from decimal import Decimal
from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.decorators import user_passes_test
from django.db import transaction
from django.db.models import Q, Sum
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from .cart import Cart
from .forms import OrderCreateForm
from .models import Category, Order, OrderItem, Product


# ==============================================================================
# 1. CUSTOMER STOREFRONT VIEWS (Public Access - Zero Admin/Staff Elements)
# ==============================================================================

def home(request):
    """Storefront landing page with featured categories & products."""
    categories = Category.objects.all()
    featured_products = Product.objects.filter(is_active=True).select_related("category")[:8]
    return render(
        request,
        "ecommerce/index.html",
        {
            "categories": categories,
            "featured_products": featured_products,
        },
    )


def product_list(request, category_slug=None):
    """Full 24-item catalog discovery view with category filtering and search."""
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
        "ecommerce/products.html",
        {
            "category": category,
            "categories": categories,
            "products": products,
            "query": query,
        },
    )


def product_detail(request, slug):
    """Product specifications & dynamic Add-To-Cart view."""
    product = get_object_or_404(Product, slug=slug, is_active=True)
    return render(request, "ecommerce/product-detail.html", {"product": product})


# ==============================================================================
# 2. SESSION SHOPPING CART VIEWS
# ==============================================================================

@require_POST
def cart_add(request, product_id):
    """Add a product or update quantity in the session cart."""
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id, is_active=True)
    is_ajax = request.headers.get("X-Requested-With") == "XMLHttpRequest"

    if product.stock < 1:
        msg = f"Sorry, {product.name} is currently out of stock."
        if is_ajax:
            return JsonResponse({"ok": False, "message": msg}, status=400)
        messages.error(request, msg)
        return redirect(product.get_absolute_url())

    try:
        quantity = int(request.POST.get("quantity", 1))
    except (TypeError, ValueError):
        quantity = 1

    override = request.POST.get("override") == "True"
    cart.add(product=product, quantity=quantity, override_quantity=override)
    msg = f"Updated {product.name} in your cart." if override else f"Added {product.name} to your cart."

    if is_ajax:
        return JsonResponse({
            "ok": True,
            "cart_count": len(cart),
            "message": msg,
        })

    messages.success(request, msg)
    if override:
        return redirect("ecommerce:cart_detail")

    referer = request.META.get("HTTP_REFERER")
    if referer and url_has_allowed_host_and_scheme(referer, allowed_hosts={request.get_host()}):
        return redirect(referer)
    return redirect("ecommerce:product_list")


@require_POST
def cart_remove(request, product_id):
    """Remove a product entirely from the session cart."""
    cart = Cart(request)
    product = get_object_or_404(Product, id=product_id)
    cart.remove(product)
    messages.info(request, f"Removed {product.name} from your cart.")
    return redirect("ecommerce:cart_detail")


def cart_detail(request):
    """Customer shopping cart view."""
    cart = Cart(request)
    return render(request, "ecommerce/order.html", {"cart": cart})


# ==============================================================================
# 3. ATOMIC CHECKOUT & RECEIPT
# ==============================================================================

def checkout(request):
    """Concurrency-safe atomic checkout with row-level stock locks."""
    cart = Cart(request)
    if len(cart) == 0:
        messages.warning(request, "Your cart is empty. Add products before checking out.")
        return redirect("ecommerce:product_list")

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
                                f"Insufficient stock for {product.name}. Only {product.stock} units available."
                            )

                        OrderItem.objects.create(
                            order=order,
                            product=product,
                            price=product.price,
                            quantity=item["quantity"],
                        )
                        product.stock -= item["quantity"]
                        product.save(update_fields=["stock"])

                    cart.clear()
                    return redirect("ecommerce:order_success", order_id=order.id)

            except ValueError as err:
                messages.error(request, str(err))
                return redirect("ecommerce:cart_detail")
    else:
        initial = {}
        if request.user.is_authenticated:
            initial = {
                "full_name": request.user.get_full_name() or request.user.username,
                "email": request.user.email,
            }
        form = OrderCreateForm(initial=initial)

    return render(request, "ecommerce/checkout.html", {"cart": cart, "form": form})


def order_success(request, order_id):
    """Order confirmation receipt upon successful checkout."""
    order = get_object_or_404(Order, id=order_id)
    return render(request, "ecommerce/order-confirmation.html", {"order": order})


# ==============================================================================
# 4. WAREHOUSE STAFF OPERATIONS PORTAL (Requires is_staff=True)
# ==============================================================================

@staff_member_required(login_url='/admin/login/')
def staff_orders_view(request):
    """Order fulfillment queue for warehouse clerks."""
    orders = Order.objects.prefetch_related("items__product").all().order_by("-created_at")
    return render(request, "staff/orders.html", {"orders": orders})


@staff_member_required(login_url='/admin/login/')
def staff_inventory_view(request):
    """Inventory stock counting and status overview."""
    products = Product.objects.select_related("category").all().order_by("category__name", "name")
    return render(request, "staff/inventory.html", {"products": products})


# ==============================================================================
# 5. EXECUTIVE ADMIN PORTAL (Requires is_superuser=True)
# ==============================================================================

@user_passes_test(lambda u: u.is_superuser, login_url='/admin/login/')
def executive_dashboard(request):
    """Executive management metrics reserved for superusers."""
    total_products = Product.objects.count()
    total_orders = Order.objects.count()
    low_stock_count = Product.objects.filter(stock__lte=5).count()
    orders = Order.objects.prefetch_related("items").all()
    total_rev = sum((o.total_cost for o in orders), Decimal("0.00"))

    return render(
        request,
        "admin/dashboard.html",
        {
            "total_products": total_products,
            "total_orders": total_orders,
            "low_stock_count": low_stock_count,
            "total_revenue": total_rev,
        },
    )
