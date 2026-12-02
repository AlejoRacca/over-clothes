import os
import django

# 1. Configurar el entorno de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mysite.settings')
django.setup()

from api.models import Producto

def seed_productos():
    print("Iniciando la carga masiva de productos con imágenes...")

    # Borramos los productos anteriores para no duplicar si corrés el script varias veces
    Producto.objects.all().delete() 

    productos_mock = [
        # --- HOMBRE ---
        {
            "name": "Remera Oversize Vintage Black", 
            "price": 28000, 
            "stock": 15, 
            "category": "remeras", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Buzo Canguro Essential Gris", 
            "price": 45000, 
            "stock": 10, 
            "category": "buzos", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Pantalón Cargo Streetwear", 
            "price": 62000, 
            "stock": 12, 
            "category": "pantalones", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Camiseta Fútbol Retro Argentina", 
            "price": 75000, 
            "stock": 8, 
            "category": "camisetas", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Sneakers Jordan 4 Retro", 
            "price": 185000, 
            "stock": 5, 
            "category": "sneakers", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Botines de Fútbol Pro", 
            "price": 120000, 
            "stock": 20, 
            "category": "botines", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1511886929837-354d827aae26?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Campera Puffer Black", 
            "price": 95000, 
            "stock": 7, 
            "category": "camperas", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Gorrita Trucker Clásica", 
            "price": 15000, 
            "stock": 30, 
            "category": "accesorios", 
            "gender": "hombre", 
            "img": "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop"
        },

        # --- MUJER ---
        {
            "name": "Top Deportivo Seamless Rosa", 
            "price": 22000, 
            "stock": 25, 
            "category": "tops", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1608228079968-c76817032b90?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Calza Deportiva High Waist", 
            "price": 38000, 
            "stock": 18, 
            "category": "pantalones", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Remera Oversize Blanca", 
            "price": 25000, 
            "stock": 14, 
            "category": "remeras", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Sneakers Plataforma Chunky", 
            "price": 95000, 
            "stock": 9, 
            "category": "sneakers", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Zapatillas Running Ultra", 
            "price": 110000, 
            "stock": 6, 
            "category": "running", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1504198458649-3128b932f49e?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Buzo Crop Top", 
            "price": 32000, 
            "stock": 11, 
            "category": "buzos", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Mochila Urbana de Cuero", 
            "price": 55000, 
            "stock": 4, 
            "category": "accesorios", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Campera Rompevientos Neón", 
            "price": 48000, 
            "stock": 15, 
            "category": "camperas", 
            "gender": "mujer", 
            "img": "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop"
        },

        # --- UNISEX / OUTLET ---
        {
            "name": "Zapatillas Skate Old Skool", 
            "price": 75000, 
            "stock": 20, 
            "category": "skate", 
            "gender": "unisex", 
            "img": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Riñonera Crossbody Reflectiva", 
            "price": 18000, 
            "stock": 40, 
            "category": "accesorios", 
            "gender": "unisex", 
            "img": "https://images.unsplash.com/photo-1590845947376-2638caa89309?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Medias Altas Deportivas (Pack x3)", 
            "price": 12000, 
            "stock": 50, 
            "category": "accesorios", 
            "gender": "unisex", 
            "img": "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?q=80&w=800&auto=format&fit=crop"
        },
        {
            "name": "Camiseta Básica de Algodón Sale", 
            "price": 14000, 
            "stock": 100, 
            "category": "remeras", 
            "gender": "unisex", 
            "img": "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=80&w=800&auto=format&fit=crop"
        }
    ]

    # Preparamos los objetos de Django
    nuevos_productos = [
        Producto(
            name=item["name"],
            price=item["price"],
            stock=item["stock"],
            category=item["category"],
            gender=item["gender"],
            image=item["img"]
        )
        for item in productos_mock
    ]

    # Guardamos todo de un solo golpe
    Producto.objects.bulk_create(nuevos_productos)
    print(f"¡Éxito! Se cargaron {len(nuevos_productos)} productos de alta calidad a la base de datos.")

if __name__ == '__main__':
    seed_productos()