from rest_framework import serializers
from .models import User, Product, Order, OrderItem

# 1. ตัวแปลงข้อมูลสำหรับ สมัครสมาชิก (Register)
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'role']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            role=validated_data.get('role', 'Buyer')
        )
        user.set_password(validated_data['password'])
        user.save()
        return user

# 2. ตัวแปลงข้อมูลสำหรับดูข้อมูลผู้ใช้
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

# 3. ตัวแปลงข้อมูลสำหรับจัดการสินค้า (Products)
class ProductSerializer(serializers.ModelSerializer):
    seller = UserSerializer(read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'title', 'description', 'unit_price', 'stock_quantity', 'image', 'seller', 'created_at']

# 4. ตัวแปลงข้อมูลสำหรับแสดงรายการสินค้าที่ถูกซื้อใน Order
class OrderItemSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source='product.title', read_only=True)
    buyer_username = serializers.CharField(source='order.buyer.username', read_only=True)
    created_at = serializers.DateTimeField(source='order.created_at', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_title', 'quantity', 'price_at_purchase', 'buyer_username', 'created_at']

# 5. ตัวแปลงข้อมูลสำหรับใบสั่งซื้อ (Orders)
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    buyer = UserSerializer(read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'buyer', 'total_amount', 'items', 'created_at']

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'username': self.user.username,
            'role': self.user.role,
        }
        return data