from django.core.management.base import BaseCommand
from django.utils.text import slugify
from ecommerce.models import Category, Product


class Command(BaseCommand):
    help = "Seed initial EduCraft categories and products"

    def handle(self, *args, **options):
        self.stdout.write("Seeding categories and products...")

        categories_data = [
            ("Writing Instruments", "writing-instruments"),
            ("Paper & Notebooks", "paper-notebooks"),
            ("Art & Drawing", "art-drawing"),
            ("Desk Tools & Fasteners", "desk-tools-fasteners"),
            ("Geometry & Measurement", "geometry-measurement"),
        ]

        categories = {}
        for name, slug in categories_data:
            cat, created = Category.objects.get_or_create(slug=slug, defaults={"name": name})
            categories[slug] = cat
            if created:
                self.stdout.write(f"Created category: {name}")

        products_data = [
            # Writing Instruments
            {
                "name": "Cedar Wood HB Graphite Pencils (Pack of 12)",
                "category": "writing-instruments",
                "price": "3.49",
                "stock": 45,
                "description": "Classic hexagonal cedar wood pencils with break-resistant graphite core and non-smear latex-free erasers.",
            },
            {
                "name": "Retractable Ballpoint Pens (Pack of 10, Black & Blue)",
                "category": "writing-instruments",
                "price": "4.99",
                "stock": 60,
                "description": "Ultra-smooth 1.0mm medium point ballpoint pens with quick-drying oil-based ink that will not skip or blob.",
            },
            {
                "name": "Fine Point 0.5mm Quick-Dry Gel Pens (Set of 6)",
                "category": "writing-instruments",
                "price": "6.29",
                "stock": 28,
                "description": "Precision Japanese-style needle tip gel pens with archival pigment ink that dries in under 1 second.",
            },
            {
                "name": "Mechanical Drafting Pencil 0.7mm with Lead Refill",
                "category": "writing-instruments",
                "price": "5.75",
                "stock": 20,
                "description": "Durable aluminum barrel mechanical pencil with knurled non-slip metal grip and bonus 2B lead reservoir tube.",
            },
            {
                "name": "Vintage Calligraphy Feather Pen & Ink Set",
                "category": "writing-instruments",
                "price": "14.99",
                "stock": 0,  # Out of stock to test Sold Out state
                "description": "Handcrafted antique goose feather quill with 5 interchangeable stainless steel nibs and 15ml bottle of black archival ink.",
            },

            # Paper & Notebooks
            {
                "name": "College Ruled Hardcover Notebook (160 Pages)",
                "category": "paper-notebooks",
                "price": "7.50",
                "stock": 35,
                "description": "Sturdy lay-flat thread-bound notebook with acid-free 100gsm cream paper that prevents ink feathering and ghosting.",
            },
            {
                "name": "Heavyweight Drawing Sketchbook A4 (80 Sheets)",
                "category": "paper-notebooks",
                "price": "9.95",
                "stock": 22,
                "description": "Spiral-bound 160gsm premium cartridge paper sketchbook designed for graphite, charcoal, watercolor, and ink.",
            },
            {
                "name": "Pastel Color Sticky Notes (6 Pads x 100 Sheets)",
                "category": "paper-notebooks",
                "price": "4.25",
                "stock": 50,
                "description": "Ultra-adhesive repositionable sticky notes in soft pastel hues. Leaves zero residue on textbooks or monitors.",
            },

            # Art & Drawing
            {
                "name": "Artist Grade Soft Core Colored Pencils (Set of 36)",
                "category": "art-drawing",
                "price": "18.99",
                "stock": 16,
                "description": "Richly pigmented blendable wax-based colored pencils with thick 3.8mm cores for seamless shading and layering.",
            },
            {
                "name": "Dual-Tip Watercolor Brush Markers (24 Colors)",
                "category": "art-drawing",
                "price": "15.49",
                "stock": 18,
                "description": "Flexible nylon brush tip for sweeping strokes plus a 0.4mm fineliner tip for intricate contour work.",
            },
            {
                "name": "Kneaded Art Eraser & Vinyl Eraser Combo",
                "category": "art-drawing",
                "price": "2.99",
                "stock": 40,
                "description": "Malleable putty rubber for precision graphite lifting alongside a high-density dust-free vinyl drafting eraser.",
            },

            # Desk Tools & Fasteners
            {
                "name": "Heavy Duty Desktop Stapler with 1000 Staples",
                "category": "desk-tools-fasteners",
                "price": "8.99",
                "stock": 25,
                "description": "All-metal inner mechanism stapler with low-force lever action and non-skid rubber base for high-volume classroom use.",
            },
            {
                "name": "Ergonomic 8-Inch Titanium Crafting Scissors",
                "category": "desk-tools-fasteners",
                "price": "6.75",
                "stock": 30,
                "description": "Titanium-fused stainless steel blades 3x harder than steel, with soft-cushion ambidextrous finger loops.",
            },

            # Geometry & Measurement
            {
                "name": "Stainless Steel Precision Compass & Protractor Set",
                "category": "geometry-measurement",
                "price": "7.99",
                "stock": 24,
                "description": "Technical drawing set with thumbwheel lock compass, 180-degree protractor, set squares, and 15cm ruler.",
            },
            {
                "name": "Clear Acrylic 30cm Metric & Imperial Drafting Ruler",
                "category": "geometry-measurement",
                "price": "2.25",
                "stock": 70,
                "description": "Shatterproof transparent acrylic ruler featuring beveled ink-drawing edges and scratch-resistant graduated markings.",
            },
        ]

        for p in products_data:
            cat = categories[p["category"]]
            slug = slugify(p["name"])
            prod, created = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": p["name"],
                    "category": cat,
                    "price": p["price"],
                    "stock": p["stock"],
                    "description": p["description"],
                    "is_active": True,
                },
            )
            if created:
                self.stdout.write(f"Created product: {p['name']} (${p['price']})")

        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
