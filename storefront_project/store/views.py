from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.permissions import AllowAny 
from .models import User, Product, Order, OrderItem
from .serializers import RegisterSerializer, UserSerializer, ProductSerializer, OrderSerializer

# 1. API สำหรับการสมัครสมาชิก (ทุกคนเข้าถึงได้)
class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "User registered successfully"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from .serializers import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

# 2. ตัวเช็คสิทธิ์ (Custom Permission): ล็อกให้เฉพาะ "Seller เท่านั้น" ที่ เพิ่ม/แก้ไข/ลบ สินค้าได้
class IsSellerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'Seller'

    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        # Write permissions are only allowed to the seller of the product
        return obj.seller == request.user

# 3. API สำหรับจัดการสินค้า (Products)
class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsSellerOrReadOnly]

    def get_queryset(self):
        # ถ้าเป็นการดึงข้อมูลในฐานะ Seller เพื่อจัดการสินค้าตัวเอง (ส่ง query param ?my_products=true มา)
        if self.request.query_params.get('my_products') == 'true' and self.request.user.is_authenticated:
            return Product.objects.filter(seller=self.request.user, is_active=True).order_by('-created_at')
        return Product.objects.filter(is_active=True).order_by('-created_at')

    def perform_create(self, serializer):
        # ผูกข้อมูลโดยอัตโนมัติว่าใครเป็นคนสร้างสินค้านี้ (สืบจาก Token ล็อกอิน)
        serializer.save(seller=self.request.user)

    def perform_destroy(self, instance):
        # แทนที่จะลบทิ้ง เราจะเปลี่ยน is_active เป็น False (Soft Delete)
        instance.is_active = False
        instance.save()

# 4. API สำหรับการสั่งซื้อและระบบตัดสต็อกสินค้า (Checkout & Inventory Management)
class CheckoutView(APIView):
  
    permission_classes = [permissions.IsAuthenticated]
   
    def post(self, request):
        buyer = request.user
        # ตรวจสอบสิทธิ์เบื้องต้น: เฉพาะ Buyer เท่านั้นที่มีสิทธิ์สั่งซื้อสินค้า
        if buyer.role != 'Buyer':
            return Response({"error": "Only buyers can place orders."}, status=status.HTTP_403_FORBIDDEN)

        items_data = request.data.get('items', []) # รับข้อมูลสินค้าที่ต้องการซื้อ เช่น [{"product_id": 1, "quantity": 2}]
        if not items_data:
            return Response({"error": "No items in cart."}, status=status.HTTP_400_BAD_REQUEST)

        total_amount = 0
        order_items_to_create = []

        # เริ่มต้น Logic การตรวจสอบคลังและการตัดสต็อก
        for item in items_data:
            try:
                product = Product.objects.get(id=item['product_id'])
            except Product.DoesNotExist:
                return Response({"error": f"Product ID {item['product_id']} not found."}, status=status.HTTP_404_NOT_FOUND)
            
            quantity = int(item['quantity'])
            
            # เช็คว่าสินค้าในคลังพอขายไหม
            if product.stock_quantity < quantity:
                return Response({"error": f"Not enough stock for {product.title}. Available: {product.stock_quantity}"}, status=status.HTTP_400_BAD_REQUEST)
            
            # คำนวณราคาสินค้ารวม ณ ตอนที่ซื้อ
            total_amount += product.unit_price * quantity
            
            # บันทึกข้อมูลรอการผูกออเดอร์
            order_items_to_create.append({
                'product': product,
                'quantity': quantity,
                'price_at_purchase': product.unit_price
            })

        # บันทึกข้อมูลใบสั่งซื้อหลักลงตาราง Orders
        order = Order.objects.create(buyer=buyer, total_amount=total_amount)

        # ทำการลดสต็อกสินค้าจริง และสร้างรายการย่อยลงตาราง OrderItems
        for item_info in order_items_to_create:
            p = item_info['product']
            p.stock_quantity -= item_info['quantity'] # ตัดสต็อกสินค้าคงเหลือในระบบ
            p.save()

            OrderItem.objects.create(
                order=order,
                product=p,
                quantity=item_info['quantity'],
                price_at_purchase=item_info['price_at_purchase']
            )

        # ส่งข้อมูลผลลัพธ์การสั่งซื้อกลับไปให้หน้าบ้าน
        serializer = OrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

# 5. API สำหรับดึงประวัติการสั่งซื้อ (Buyer)
class BuyerOrderHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'Buyer':
            return Response({"error": "Only buyers can view order history."}, status=status.HTTP_403_FORBIDDEN)
        orders = Order.objects.filter(buyer=request.user).order_by('-created_at')
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)

# 6. API สำหรับดึงประวัติการขาย (Seller)
class SellerSalesHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != 'Seller':
            return Response({"error": "Only sellers can view sales history."}, status=status.HTTP_403_FORBIDDEN)
        items = OrderItem.objects.filter(product__seller=request.user).order_by('-order__created_at')
        from .serializers import OrderItemSerializer
        serializer = OrderItemSerializer(items, many=True)
        return Response(serializer.data)