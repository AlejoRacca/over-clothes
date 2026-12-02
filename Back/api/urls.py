from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductoViewSet, RegisterView, checkout, chatbot_response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

# ==========================================
# RUTAS DE LA API (Endpoints)
# ==========================================

# 1. Router para ViewSets:
# DefaultRouter crea automáticamente todas las rutas estándar (GET, POST, PUT, DELETE) 
# para un modelo. En este caso, para los productos.
router = DefaultRouter()
router.register(r'Productos', ProductoViewSet)

urlpatterns = [
    # Incluimos todas las rutas generadas por el router (ej: /api/v1/Productos/)
    path('', include(router.urls)),
    
    # 2. Rutas de Autenticación:
    # Ruta para que un usuario se registre
    path('register/', RegisterView.as_view(), name='auth_register'),
    
    # Rutas generadas por simplejwt para iniciar sesión (obtener token) y refrescarlo
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # 3. Ruta de Compra:
    # Ruta personalizada para procesar el carrito de compras y generar el pedido
    path('checkout/', checkout, name='checkout'),
    
    # 4. Ruta de Chatbot:
    path('chat/', chatbot_response, name='chatbot'),
]
