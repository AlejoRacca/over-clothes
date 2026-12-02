from rest_framework import viewsets, generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db import transaction
from django.contrib.auth.models import User
from .models import Producto, Cliente, Pedido, ItemPedido
from .serializers import ProductoSerializer, RegisterSerializer
import os
import json
from google import genai
from google.genai import types

# ==========================================
# VISTAS DE LA API (Controladores)
# ==========================================
# Las vistas definen CÓMO la aplicación responde a las peticiones del frontend.

class ProductoViewSet(viewsets.ModelViewSet):
    """
    Vista automatizada para Productos.
    Al heredar de ModelViewSet, Django crea de fondo todas las operaciones CRUD:
    - GET (Listar todos / Ver uno)
    - POST (Crear nuevo)
    - PUT (Editar existente)
    - DELETE (Borrar)
    """
    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer
    # Cualquiera puede ver el catálogo, pero solo usuarios autenticados (JWT) pueden crear, editar o borrar productos.
    permission_classes = [IsAuthenticatedOrReadOnly]

class RegisterView(generics.CreateAPIView):
    """
    Vista exclusiva para la creación (POST) de usuarios.
    """
    queryset = User.objects.all()
    serializer_class = RegisterSerializer

@api_view(['POST'])
def checkout(request):
    """
    Función principal para procesar una compra.
    Recibe el carrito de compras, los datos del cliente y el método de pago desde React.
    Si todo es correcto, descuenta el stock y guarda el pedido.
    """
    data = request.data
    cart_items = data.get('cart', [])
    shipping_data = data.get('shipping_data', {})
    payment_method = data.get('payment_method', 'transferencia')
    
    # Validación inicial
    if not cart_items:
        return Response({"error": "El carrito está vacío"}, status=400)

    try:
        # Usamos transaction.atomic():
        # Si algo falla a la mitad (ej: se acaba el stock del producto 2), 
        # NADA se guarda en la base de datos (se hace un rollback).
        with transaction.atomic():
            
            # 1. GESTIÓN DEL CLIENTE
            # Busca si el cliente ya compró antes usando su email. 
            # Si no existe, lo crea con los datos del formulario.
            cliente, created = Cliente.objects.get_or_create(
                email=shipping_data.get('email'),
                defaults={
                    'nombre': shipping_data.get('nombre', ''),
                    'apellido': shipping_data.get('apellido', ''),
                    'dni': shipping_data.get('dni', ''),
                    'telefono': shipping_data.get('telefono', ''),
                    'direccion': shipping_data.get('direccion', ''),
                    'ciudad': shipping_data.get('ciudad', ''),
                    'codigo_postal': shipping_data.get('codigoPostal', '')
                }
            )
            
            # Si el cliente ya existía, actualizamos sus datos por si se mudó o cambió el teléfono
            if not created:
                cliente.nombre = shipping_data.get('nombre', cliente.nombre)
                cliente.apellido = shipping_data.get('apellido', cliente.apellido)
                cliente.dni = shipping_data.get('dni', cliente.dni)
                cliente.telefono = shipping_data.get('telefono', cliente.telefono)
                cliente.direccion = shipping_data.get('direccion', cliente.direccion)
                cliente.ciudad = shipping_data.get('ciudad', cliente.ciudad)
                cliente.codigo_postal = shipping_data.get('codigoPostal', cliente.codigo_postal)
                cliente.save()

            # 2. CALCULAR TOTAL
            # Suma el precio * cantidad de cada producto en el carrito
            total = sum([float(item.get('price', 0)) * item.get('quantity', 1) for item in cart_items])
            
            # 3. CREAR EL PEDIDO
            # Genera la cabecera (el recibo general) asociado a este cliente
            pedido = Pedido.objects.create(
                cliente=cliente,
                total=total,
                metodo_pago=payment_method,
                pagado=False # Siempre inicia en False. El admin lo cambia cuando ve la plata.
            )

            # 4. GUARDAR ITEMS Y DESCONTAR STOCK
            for item in cart_items:
                pid = item.get('id')
                
                # 'select_for_update' bloquea la fila en la base de datos.
                # Evita que dos personas compren la última remera al mismo milisegundo.
                producto = Producto.objects.select_for_update().get(id=pid)
                
                if producto.stock > 0:
                    # Si hay stock, lo descuenta y guarda
                    producto.stock -= 1
                    producto.save()
                    
                    # Guarda el registro histórico de qué compró y a qué precio
                    ItemPedido.objects.create(
                        pedido=pedido,
                        producto=producto,
                        nombre_producto=producto.name,
                        talle=item.get('selectedSize', 'Único'),
                        color=item.get('color', 'No especificado'),
                        cantidad=item.get('quantity', 1),
                        precio_unitario=producto.price
                    )
                else:
                    # Si un producto se quedó sin stock justo cuando clickeó pagar,
                    # se lanza una excepción. Esto activa el rollback y cancela la compra entera.
                    raise Exception(f"Lo sentimos, alguien acaba de comprar la última unidad de: {producto.name}")
                    
        # Si llega hasta acá, todo salió bien
        return Response({"message": "¡Pedido registrado con éxito!", "order_id": pedido.id}, status=200)
        
    except Producto.DoesNotExist:
        # Error por si mandan un ID de producto borrado
        return Response({"error": "Uno de los productos en tu carrito ya no existe en el sistema."}, status=404)
    except Exception as e:
        # Cualquier otro error (ej: falta de stock) se envía al frontend
        return Response({"error": str(e)}, status=400)

@api_view(['POST'])
def chatbot_response(request):
    """
    Controlador inteligente del ChatBot usando Google Gemini.
    Lee el catálogo REAL de productos desde la base de datos y se lo envía
    a Gemini para que la IA pueda buscar y recomendar con conocimiento real
    de lo que hay en la tienda.
    """
    user_message = request.data.get('message', '')
    
    if not user_message:
        return Response({"error": "No message provided"}, status=400)
    
    try:
        # 1. Obtener la API key
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            print("[ChatBot] ERROR: GEMINI_API_KEY no está configurada")
            raise Exception("API Key no configurada")
        
        # 2. Consultar TODOS los productos reales de la base de datos
        productos = Producto.objects.all()
        catalogo_lines = []
        for p in productos:
            catalogo_lines.append(
                f"ID:{p.id} | Nombre:{p.name} | Precio:${p.price} | "
                f"Categoría:{p.category} | Género:{p.gender} | Stock:{p.stock}"
            )
        catalogo_texto = "\n".join(catalogo_lines)
        
        print(f"[ChatBot] Catálogo con {len(catalogo_lines)} productos enviado a Gemini")
        
        # 3. Inicializar el cliente de Gemini
        client = genai.Client(api_key=api_key)
        
        # 4. Prompt inteligente: Gemini conoce TODO el catálogo real
        system_prompt = (
            'Eres "Over Bot", el asistente de ventas de la tienda "Over Clothes".\n'
            'A continuación te doy el catálogo COMPLETO de productos disponibles:\n\n'
            f'{catalogo_texto}\n\n'
            'INSTRUCCIONES:\n'
            '1. Analiza el mensaje del cliente y busca productos que coincidan.\n'
            '2. Busca por nombre, categoría, género, precio, o cualquier combinación.\n'
            '3. Sé flexible e inteligente: si dice "zapatillas" busca en nombres que tengan esa palabra. '
            'Si dice "algo barato" filtra por precio bajo. Si dice "de hombre" filtra por género.\n'
            '4. Responde siempre en español argentino, de forma simpática y breve.\n'
            '5. Menciona los productos encontrados por nombre en tu respuesta.\n\n'
            'FORMATO DE RESPUESTA (SOLO JSON, nada más):\n'
            '{"message": "tu respuesta amigable mencionando los productos encontrados", '
            '"product_ids": [1, 5, 12] (array con los IDs de productos que coinciden, o array vacío si no hay coincidencias)}'
        )
        
        # 5. Enviar a Gemini
        print(f"[ChatBot] Enviando mensaje: '{user_message}'")
        response = client.models.generate_content(
            model='gemini-3.5-flash-lite',
            contents=system_prompt + "\n\nMensaje del cliente: " + user_message,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.3
            ),
        )
        
        # 6. Limpiar y parsear la respuesta
        response_text = response.text.strip()
        print(f"[ChatBot] Respuesta cruda: {response_text[:300]}")
        
        # Limpiar bloques markdown si aparecen
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        elif response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        response_text = response_text.strip()
        
        json_data = json.loads(response_text)
        
        # Asegurar que product_ids sea siempre una lista de enteros válidos
        product_ids = json_data.get("product_ids", [])
        if not isinstance(product_ids, list):
            product_ids = []
        product_ids = [int(pid) for pid in product_ids if str(pid).isdigit()]
        
        print(f"[ChatBot] IDs de productos encontrados: {product_ids}")
        
        return Response({
            "message": json_data.get("message", "¡Mirá lo que encontré!"),
            "product_ids": product_ids
        }, status=200)
        
    except json.JSONDecodeError as e:
        print(f"[ChatBot] ERROR JSON: {e}")
        return Response({
            "message": "Mmm, me trabé un poco. ¿Podés decirme de otra forma qué buscás?",
            "product_ids": []
        }, status=200)
        
    except Exception as e:
        print(f"[ChatBot] ERROR: {type(e).__name__}: {e}")
        return Response({
            "message": "¡Uy! Tuve un problemita técnico. ¿Me repetís lo que buscabas?",
            "product_ids": []
        }, status=200)