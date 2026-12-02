from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Producto, ProductoImagen

# ==========================================
# SERIALIZADORES
# ==========================================
# Los serializadores se encargan de convertir los modelos de Python (Base de datos)
# en formato JSON para que el Frontend (React) pueda leerlos, y viceversa.

class ProductoImagenSerializer(serializers.ModelSerializer):
    """
    Serializa las imágenes secundarias del producto.
    Solo expone el ID y la URL de la imagen.
    """
    class Meta:
        model = ProductoImagen
        fields = ['id', 'image']

class ProductoSerializer(serializers.ModelSerializer):
    """
    Serializador principal para los Productos.
    Convierte todos los datos del producto a JSON.
    'images' contiene la lista anidada de todas las fotos secundarias generadas por ProductoImagenSerializer.
    """
    images = ProductoImagenSerializer(many=True, read_only=True)

    class Meta:
        model = Producto
        fields = '__all__' # Incluye todos los campos definidos en models.py

class UserSerializer(serializers.ModelSerializer):
    """
    Serializador para leer datos de usuarios existentes.
    No incluye la contraseña por motivos de seguridad.
    """
    class Meta:
        model = User
        fields = ('id', 'username', 'email')

class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializador dedicado EXCLUSIVAMENTE a crear (registrar) nuevos usuarios.
    """
    # Forzamos a que el email sea obligatorio y válido
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password')
        # write_only: True garantiza que la contraseña se pueda enviar para crear la cuenta,
        # pero NUNCA se enviará de vuelta al frontend al consultar los datos.
        extra_kwargs = {'password': {'write_only': True}}

    def validate_email(self, value):
        """
        Validación estricta personalizada:
        Comprueba si el email ya existe en la base de datos antes de registrarlo.
        Si existe, lanza un error para evitar cuentas duplicadas.
        """
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Este correo electrónico ya está registrado.")
        return value

    def create(self, validated_data):
        """
        Método que se ejecuta cuando todos los datos son correctos.
        Usa 'create_user' de Django, el cual automáticamente encripta (hashea) la contraseña 
        antes de guardarla en la base de datos.
        """
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user