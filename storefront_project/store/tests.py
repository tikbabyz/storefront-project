from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, Product

class StoreFrontTests(APITestCase):

    def setUp(self):
        # 1. จำลองข้อมูลผู้ใช้ฝั่ง Seller และ Buyer พร้อมรหัสผ่าน
        self.seller_user = User.objects.create_user(
            username='seller_test', 
            password='password123', 
            role='Seller'
        )

        self.buyer_user = User.objects.create_user(
            username='buyer_test', 
            password='password123', 
            role='Buyer'
        )
        
        # 2. จำลองสินค้าขึ้นมา 1 ชิ้น (มีสต็อกเหลืออยู่ 10 ชิ้น)
        self.product = Product.objects.create(
            title="Test Product",
            description="Testing inventory",
            unit_price=100.00,
            stock_quantity=10,
            seller=self.seller_user
        )
        
        # จัดเตรียมลิงก์สำหรับการทดสอบ API
        self.register_url = reverse('register')
        self.product_list_url = reverse('product-list')
        self.checkout_url = reverse('checkout')

    def test_user_registration_and_login(self):
        # 1. ทดสอบสมัครสมาชิกใหม่ผ่าน API
        reg_data = {"username": "new_buyer", "password": "securepass123", "role": "Buyer"}
        response = self.client.post(self.register_url, reg_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # 2. ทดสอบความสามารถในการเจน Token ของระบบ JWT สำหรับผู้ใช้ที่สร้างขึ้น
        token = RefreshToken.for_user(self.seller_user)
        
        # ตรวจสอบว่าระบบต้องสามารถออก Access Token และ Refresh Token ได้อย่างถูกต้องสมบูรณ์
        self.assertIsNotNone(token.access_token)
        self.assertIsNotNone(token)

    def test_role_based_access_on_products(self):
        product_data = {"title": "New Item", "unit_price": "50.00", "stock_quantity": 5}

        # บัญชีฝั่ง Buyer โดนบล็อกไม่ให้สร้างสินค้า (403 Forbidden)
        self.client.force_authenticate(user=self.buyer_user)
        response = self.client.post(self.product_list_url, product_data)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        # บัญชีฝั่ง Seller สามารถสร้างสินค้าได้ปกติ (201 Created)
        self.client.force_authenticate(user=self.seller_user)
        response = self.client.post(self.product_list_url, product_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_checkout_and_inventory_deduction(self):
        # ให้ Buyer ทำการสั่งซื้อสินค้าจำนวน 3 ชิ้น
        self.client.force_authenticate(user=self.buyer_user)

        order_data = {
            "items": [
                {"product_id": self.product.id, "quantity": 3}
            ]
        }
        
        response = self.client.post(self.checkout_url, order_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # ตรวจสอบว่าในฐานข้อมูลจำลอง สต็อกสินค้าต้องหักลบเหลือ 7 ชิ้นจริง ๆ
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 7)