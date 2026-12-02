from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include

# Customize Django Admin Header and Titles for EduCraft
admin.site.site_header = "EduCraft Admin"
admin.site.site_title = "EduCraft Admin Portal"
admin.site.index_title = "Welcome to EduCraft Management Portal"

urlpatterns = [
    # Django Admin site
    path('admin/', admin.site.urls),

    # Storefront & Ecommerce routes under 'ecommerce' namespace (app_name='ecommerce')
    path('', include('ecommerce.urls')),
]

# Serve media files in development mode
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
