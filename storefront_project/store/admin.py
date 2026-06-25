from django.contrib import admin
from .models import User, Product, Order, OrderItem

# นำตารางทั้งหมดในแอป store ไปลงทะเบียนให้แสดงในหน้า Admin
admin.site.register(User)
admin.site.register(Product)
admin.site.register(Order)
admin.site.register(OrderItem)