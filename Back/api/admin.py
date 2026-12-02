from django.contrib import admin
from import_export.admin import ImportExportModelAdmin
from .models import Producto, ProductoImagen, Cliente, Pedido, ItemPedido

class ProductoImagenInline(admin.TabularInline):
    model = ProductoImagen
    extra = 3  # Espacios vacíos por defecto

# Al usar ImportExportModelAdmin, automáticamente te aparecen los botones 
# de "Importar" y "Exportar" arriba a la derecha en tu panel de Django.
@admin.register(Producto)
class ProductoAdmin(ImportExportModelAdmin):
    # Esto también mejora cómo ves los productos en la lista del admin
    list_display = ('id', 'name', 'price', 'stock', 'category', 'gender')
    search_fields = ('name', 'description')
    list_filter = ('category', 'gender')
    inlines = [ProductoImagenInline]
    
    # Si querés que el ID se asigne solo al importar, no hace falta tocar más nada.

class ItemPedidoInline(admin.TabularInline):
    model = ItemPedido
    extra = 0
    readonly_fields = ('precio_unitario', 'nombre_producto')

@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ('id', 'cliente', 'fecha_pedido', 'total', 'metodo_pago', 'pagado')
    list_filter = ('pagado', 'metodo_pago', 'fecha_pedido')
    search_fields = ('cliente__nombre', 'cliente__apellido', 'cliente__email')
    inlines = [ItemPedidoInline]

@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'apellido', 'email', 'dni', 'fecha_registro')
    search_fields = ('nombre', 'apellido', 'email', 'dni')