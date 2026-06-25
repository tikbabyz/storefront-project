from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, ProductViewSet, CheckoutView, CustomTokenObtainPairView, BuyerOrderHistoryView, SellerSalesHistoryView

# ใช้ Router ของ Django REST Framework สำหรับเจนลิงก์ CRUD สินค้าให้อัตโนมัติ
router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')

urlpatterns = [
    # ลิงก์สำหรับการสมัครสมาชิกและจัดการระบบสิทธิ์ผู้ใช้ [cite: 21]
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'), # ล็อกอินเพื่อรับ JWT Token [cite: 49]
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # ลิงก์สำหรับการสั่งซื้อสินค้าและตัดสต็อก [cite: 26, 27]
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    
    # ลิงก์ประวัติการสั่งซื้อและประวัติการขาย
    path('orders/history/', BuyerOrderHistoryView.as_view(), name='buyer_order_history'),
    path('sales/history/', SellerSalesHistoryView.as_view(), name='seller_sales_history'),
    
    # รวมลิงก์สินค้าเข้ามารวมกันในนี้
    path('', include(router.urls)),
]