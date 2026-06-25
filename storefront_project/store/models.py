from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator

# 1. ขยายตาราง User เพื่อแบ่งสิทธิ์ตามที่โจทย์กำหนด (Seller / Buyer) [cite: 21]
class User(AbstractUser):
    ROLE_CHOICES = (
        ('Seller', 'Seller'),
        ('Buyer', 'Buyer'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='Buyer')

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='store_user_set',
        blank=True
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='store_user_permissions_set',
        blank=True
    )

# 2. ตารางสินค้า (Products) [cite: 23, 24]
class Product(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    stock_quantity = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    image = models.ImageField(upload_to='products/', blank=True, null=True) # ใช้ upload_to เรียบร้อยครับ
    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name='products')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

# 3. ตารางใบสั่งซื้อ (Orders) [cite: 27]
class Order(models.Model):
    buyer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} by {self.buyer.username}"

# 4. ตารางรายการสินค้าในใบสั่งซื้อ (Order Items) [cite: 27]
class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    quantity = models.IntegerField(default=1, validators=[MinValueValidator(1)])
    price_at_purchase = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])

    def __str__(self):
        return f"{self.quantity} x {self.product.title if self.product else 'Unknown Product'}"