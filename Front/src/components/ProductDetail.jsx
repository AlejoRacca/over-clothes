import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft } from 'lucide-react';
import './ProductDetail.css';

// ==========================================
// COMPONENTE: ProductDetail (Detalle de Producto)
// ==========================================
// Muestra la vista individual de un producto cuando el usuario hace clic en una tarjeta.
// Maneja la galería de imágenes, selección de talles y agregar al carrito.

const ProductDetail = ({ onAddToCart }) => {
  const { id } = useParams(); // Obtiene el ID del producto desde la URL (ej: /producto/3)
  const navigate = useNavigate(); // Hook para navegar entre páginas
  
  // ESTADOS LOCALES
  const [product, setProduct] = useState(null); // Datos del producto traídos de la API
  const [loading, setLoading] = useState(true); // Controla el estado de "Cargando..."
  const [selectedSize, setSelectedSize] = useState(null); // Guarda el talle elegido por el usuario
  const [activeThumb, setActiveThumb] = useState(0); // Índice de la foto principal visible en la galería

  // EFECTO: OBTENER DATOS DEL PRODUCTO
  // Se ejecuta al cargar la página o si cambia el 'id' en la URL.
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`http://127.0.0.1:8000/api/v1/Productos/${id}/`);
        setProduct(res.data);
      } catch (err) {
        console.error("Producto no encontrado");
      } finally {
        setLoading(false); // Termina de cargar, ya sea con éxito o con error
      }
    };
    fetchProduct();
  }, [id]);

  // Manejo de estados de carga y error (si no existe el ID)
  if (loading) return <div className="detail-loading">Cargando producto...</div>;
  if (!product) return <div className="detail-error">Error 404: Producto no encontrado.</div>;

  // FUNCIÓN AUXILIAR: Formateo de URL de imágenes
  // Como Django devuelve rutas relativas (ej: /media/fotos/remera.jpg), debemos pegarle la URL del servidor.
  const getFullImageUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/600?text=Sin+Imagen';
    return path.startsWith('http') ? path : `http://127.0.0.1:8000${path}`;
  };

  const mainImageUrl = getFullImageUrl(product.image);

  // LÓGICA DE GALERÍA: Combinamos la foto principal del producto con las fotos adicionales (si existen)
  const gallery = [mainImageUrl];
  if (product.images && product.images.length > 0) {
    product.images.forEach(img => {
      gallery.push(getFullImageUrl(img.image));
    });
  }

  // LÓGICA DE TALLES INTELIGENTE
  // Si la categoría del producto es ropa, mostramos talles S-M-L. 
  // Si es calzado o cualquier otra cosa, mostramos números (38-45).
  const clothingCategories = ['remeras', 'buzos', 'pantalones', 'tops', 'camisetas', 'sale-ropa', 'ropa', 'indumentaria'];
  const isClothing = clothingCategories.includes(product.category.toLowerCase());

  const availableSizes = isClothing
    ? ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    : ['38', '39', '40', '40.5', '41', '42', '42.5', '43', '44', '45'];

  // FUNCIÓN: Validar y agregar al carrito
  // Impide que se agregue si no seleccionó un talle primero.
  const handleAddToCartClick = () => {
    if (!selectedSize) {
      alert("Por favor, selecciona un talle antes de agregar a la bolsa.");
      return;
    }
    // Clona el producto y le inyecta el talle elegido para que el carrito sepa cuál pidió
    const productWithSize = { ...product, selectedSize, color: 'Negro/Gris Oscuro' };
    onAddToCart(productWithSize);
  };

  // FORMATO DE PRECIOS
  const formattedPrice = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(product.price);
  const installmentPrice = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(product.price / 3); // Precio dividido 3 cuotas

  // RENDERIZADO VISUAL
  return (
    <div className="product-detail-page">
      <div className="detail-container">
        
        {/* GALERÍA MINIATURAS (Izquierda) */}
        <div className="thumbnail-column">
          {gallery.map((img, index) => (
            <div 
              key={index} 
              // Si el índice coincide con 'activeThumb', se pinta un borde para indicar que está seleccionada
              className={`thumbnail-item ${activeThumb === index ? 'active' : ''}`}
              // Al pasar el mouse por la miniatura, se cambia la foto grande del centro
              onMouseEnter={() => setActiveThumb(index)}
            >
              <img src={img} alt={`Vista ${index + 1}`} />
            </div>
          ))}
        </div>

        {/* IMAGEN PRINCIPAL (Centro) */}
        <div className="main-image-column">
          {/* Muestra la foto según el índice activo. Si falla, usa la foto principal por defecto */}
          <img src={gallery[activeThumb] || mainImageUrl} alt={product.name} className="main-product-img" />
        </div>

        {/* DETALLES Y COMPRA (Derecha) */}
        <div className="product-info-column">
          <div className="breadcrumbs">
            Inicio / Marcas / OverClothes / {product.category.toUpperCase()}
          </div>
          
          <div className="category-badge">{product.category.toUpperCase()}</div>
          
          <h1 className="product-title">{product.name}</h1>
          
          <div className="reviews-summary">
            ⭐⭐⭐⭐⭐ <span className="reviews-text">0.0 (Sin reseñas)</span>
          </div>
          
          <div className="price-section">
            <div className="cuotas-badge">3 cuotas sin interés de {installmentPrice}</div>
            <div className="main-price">{formattedPrice}</div>
            <div className="tax-info">Impuestos Nacionales incluidos</div>
          </div>
          
          <div className="stock-info">
            <span className="stock-status">✓ En Stock</span>
            <span className="sku-info">SKU: OV-{product.id}-2024</span>
          </div>
          
          <div className="promo-badge">
             🔥 6 cuotas sin interés para compras mayores a $150.000
          </div>
          
          <div className="color-section">
            <span className="color-label">Color:</span>
            <span className="color-value">Negro/Gris Oscuro</span>
          </div>
          
          <div className="sizes-section">
            <div className="sizes-header">
              <span className="size-label">TALLE {isClothing ? 'AR' : 'EU'}:</span>
              <button className="size-guide">Guía de talles</button>
            </div>
            {/* GRILLA DE TALLES */}
            <div className="sizes-grid">
              {availableSizes.map((size) => (
                <button
                  key={size}
                  className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
            {/* Mensaje de error si intenta comprar sin elegir talle */}
            {!selectedSize && <p className="size-warning">Debes seleccionar un talle.</p>}
          </div>
          
          <button 
            className={`add-to-cart-large ${product.stock <= 0 ? 'disabled' : ''}`}
            disabled={product.stock <= 0}
            onClick={handleAddToCartClick}
          >
            {product.stock > 0 ? 'AGREGAR AL CARRITO' : 'SIN STOCK'}
          </button>
          
          <div className="product-description-panel">
            <p className="description-text">
              {product.description || "Diseño exclusivo de OverClothes. Comodidad y estilo urbano en una sola prenda, fabricada con materiales de alta calidad."}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetail;