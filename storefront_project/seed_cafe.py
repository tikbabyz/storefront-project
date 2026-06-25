import os
import django
import shutil
from django.core.files import File

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from store.models import User, Product
from django.conf import settings

# Create a Cafe Seller
seller, created = User.objects.get_or_create(username='cafe_master', defaults={'role': 'Seller', 'email': 'cafe@example.com'})
if created:
    seller.set_password('password123')
    seller.save()
    print("Created new seller: cafe_master")

# Define the products and the paths to the generated images
products = [
    {
        "title": "Velvet Midnight Espresso",
        "description": "A dark roast espresso with a hint of dark chocolate, brewed to perfection for a deep and rich flavor profile.",
        "unit_price": 4.50,
        "stock_quantity": 50,
        "image_source": r"C:\Users\chuti\.gemini\antigravity-ide\brain\dd9153ea-26bb-4be5-9bed-faee5ebb992e\midnight_espresso_1782408066212.png",
        "filename": "velvet_midnight_espresso.png"
    },
    {
        "title": "Matcha Cloud Latte",
        "description": "Ceremonial grade matcha blended with creamy oat milk and topped with a thick layer of whipped vanilla cold foam.",
        "unit_price": 6.75,
        "stock_quantity": 40,
        "image_source": r"C:\Users\chuti\.gemini\antigravity-ide\brain\dd9153ea-26bb-4be5-9bed-faee5ebb992e\matcha_latte_1782408078322.png",
        "filename": "matcha_cloud_latte.png"
    },
    {
        "title": "Caramel Macchiato Reserve",
        "description": "An artisan caramel drizzle cascades over perfectly pulled blonde espresso and steamed milk for a sweet, smooth finish.",
        "unit_price": 5.80,
        "stock_quantity": 60,
        "image_source": r"C:\Users\chuti\.gemini\antigravity-ide\brain\dd9153ea-26bb-4be5-9bed-faee5ebb992e\caramel_macchiato_1782408092602.png",
        "filename": "caramel_macchiato_reserve.png"
    },
    {
        "title": "Strawberry Breeze Refresher",
        "description": "A vibrant and refreshing iced fruit tea loaded with real strawberry slices and a hint of sparkling citrus.",
        "unit_price": 5.25,
        "stock_quantity": 45,
        "image_source": r"C:\Users\chuti\.gemini\antigravity-ide\brain\dd9153ea-26bb-4be5-9bed-faee5ebb992e\strawberry_refresher_1782408104352.png",
        "filename": "strawberry_breeze_refresher.png"
    }
]

# Ensure media directory exists
os.makedirs(os.path.join(settings.MEDIA_ROOT, 'products'), exist_ok=True)

for p_data in products:
    # Remove existing product with same name to avoid duplicates during seeding
    Product.objects.filter(title=p_data['title']).delete()
    
    product = Product(
        title=p_data['title'],
        description=p_data['description'],
        unit_price=p_data['unit_price'],
        stock_quantity=p_data['stock_quantity'],
        seller=seller
    )
    
    # Open the image file and attach it to the product model
    with open(p_data['image_source'], 'rb') as f:
        product.image.save(p_data['filename'], File(f), save=True)
    
    print(f"Added product: {product.title}")

print("Seeding complete!")
