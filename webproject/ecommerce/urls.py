from django.urls import path
from . import views

app_name = "ecommerce"

urlpatterns = [
    # 1. Customer Storefront (Public Access)
    path("", views.home, name="home"),
    path("products/", views.product_list, name="product_list"),
    path("category/<slug:category_slug>/", views.product_list, name="product_list_by_category"),
    path("product/<slug:slug>/", views.product_detail, name="product_detail"),

    # 2. Session Shopping Cart
    path("cart/", views.cart_detail, name="cart_detail"),
    path("cart/add/<int:product_id>/", views.cart_add, name="cart_add"),
    path("cart/remove/<int:product_id>/", views.cart_remove, name="cart_remove"),

    # 3. Atomic Checkout & Order Receipt
    path("checkout/", views.checkout, name="checkout"),
    path("order/success/<int:order_id>/", views.order_success, name="order_success"),

    # 4. Warehouse Staff Operations Portal (Requires is_staff=True)
    path("staff/orders/", views.staff_orders_view, name="staff_orders"),
    path("staff/inventory/", views.staff_inventory_view, name="staff_inventory"),

    # 5. Executive Admin Portal (Requires is_superuser=True)
    path("manage/dashboard/", views.executive_dashboard, name="executive_dashboard"),
    path("staff/dashboard/", views.executive_dashboard, name="staff_dashboard"),
    path("dashboard/", views.executive_dashboard, name="dashboard"),
]
