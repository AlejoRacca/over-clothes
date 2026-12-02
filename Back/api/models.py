from django.db import models

# ==========================================
# MODELO: Usuario (Personalizado)
# ==========================================
# Almacena la información de los administradores o usuarios registrados.
# Nota: Si el proyecto usa el 'User' de django.contrib.auth, este modelo podría ser obsoleto.
class Usuario(models.Model):
    email = models.EmailField(unique=True)
    fullName = models.CharField(max_length=255)
    password = models.CharField(max_length=255)

    def __str__(self):
        return self.email

# ==========================================
# MODELO: Producto
# ==========================================
# Representa cada artículo a la venta en la tienda.
# Contiene el precio, stock, imagen principal y categorías.
class Producto(models.Model):
    # Definición de opciones para los campos de selección en el panel de admin
    GENDER_CHOICES = [
        ('hombre', 'Hombre'),
        ('mujer', 'Mujer'),
        ('unisex', 'Unisex'),
    ]
    
    CATEGORY_CHOICES = [
        ('calzado', 'Calzado'),
        ('ropa', 'Ropa'),
        ('accesorios', 'Accesorios'),
        ('deportes', 'Deportes'),
    ]

    name = models.CharField(max_length=200) # Nombre del producto
    price = models.DecimalField(max_digits=10, decimal_places=2) # Precio con 2 decimales
    image = models.ImageField(upload_to='productos/', null=True, blank=True) # Foto principal
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES) # Género al que aplica
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES) # Tipo de producto
    featured = models.BooleanField(default=False) # Si es True, aparece en secciones destacadas
    stock = models.PositiveIntegerField(default=0) # Unidades disponibles para la venta
    
    def __str__(self):
        return self.name

# ==========================================
# MODELO: ProductoImagen (Galería)
# ==========================================
# Permite adjuntar múltiples imágenes secundarias a un mismo producto.
class ProductoImagen(models.Model):
    # ForeignKey enlaza esta imagen con un Producto específico. 
    # 'related_name="images"' permite acceder a ellas desde el producto (ej: producto.images.all())
    producto = models.ForeignKey(Producto, related_name='images', on_delete=models.CASCADE)
    image = models.ImageField(upload_to='productos/galeria/')
    
    def __str__(self):
        return f"Imagen de {self.producto.name}"

# ==========================================
# MODELO: Cliente
# ==========================================
# Guarda los datos personales y de envío de la persona que realiza una compra.
class Cliente(models.Model):
    nombre = models.CharField(max_length=100)
    apellido = models.CharField(max_length=100)
    dni = models.CharField(max_length=20)
    telefono = models.CharField(max_length=20, null=True, blank=True)
    email = models.EmailField()
    direccion = models.CharField(max_length=255)
    ciudad = models.CharField(max_length=100)
    codigo_postal = models.CharField(max_length=20)
    fecha_registro = models.DateTimeField(auto_now_add=True) # Se llena automáticamente al crearse

    def __str__(self):
        return f"{self.nombre} {self.apellido}"

# ==========================================
# MODELO: Pedido (Orden de Compra)
# ==========================================
# Representa una transacción. Agrupa al cliente, el monto total y el estado del pago.
class Pedido(models.Model):
    METODOS_PAGO = [
        ('transferencia', 'Transferencia Bancaria'),
        ('efectivo', 'Efectivo / Pago Fácil'),
    ]

    # Relación con el Cliente que hizo la compra
    cliente = models.ForeignKey(Cliente, on_delete=models.CASCADE, related_name='pedidos')
    fecha_pedido = models.DateTimeField(auto_now_add=True)
    total = models.DecimalField(max_digits=10, decimal_places=2) # Suma total de los productos
    metodo_pago = models.CharField(max_length=50, choices=METODOS_PAGO)
    pagado = models.BooleanField(default=False) # Cambia a True cuando el administrador confirma el pago

    def __str__(self):
        return f"Pedido #{self.id} - {self.cliente}"

# ==========================================
# MODELO: ItemPedido
# ==========================================
# Representa un producto individual dentro de un carrito/pedido.
# Guarda el precio histórico y las variantes elegidas (talle/color).
class ItemPedido(models.Model):
    pedido = models.ForeignKey(Pedido, on_delete=models.CASCADE, related_name='items')
    # on_delete=SET_NULL permite que si borramos el producto de la tienda, el historial del pedido no se borre
    producto = models.ForeignKey(Producto, on_delete=models.SET_NULL, null=True)
    nombre_producto = models.CharField(max_length=200) # Se guarda por si el producto original es eliminado
    talle = models.CharField(max_length=10)
    color = models.CharField(max_length=50, null=True, blank=True)
    cantidad = models.PositiveIntegerField(default=1)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2) # Precio al momento de la compra

    def __str__(self):
        return f"{self.cantidad}x {self.nombre_producto} (Talle: {self.talle})"