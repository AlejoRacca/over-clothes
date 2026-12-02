import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import './ShopPage.css';

// ==========================================
// COMPONENTE: ShopPage (Página Principal)
// ==========================================
// Muestra la grilla o catálogo de productos disponibles.
// Se encarga de conectarse a la base de datos (Backend) para traer los productos
// y aplicar los filtros de búsqueda (categoría, género, texto).

const ShopPage = ({ filters, onAddToCart, onToggleFavorite, favoriteItems }) => {
  const navigate = useNavigate(); // Hook para cambiar de URL dinámicamente
  
  // ESTADOS LOCALES
  const [products, setProducts] = useState([]); // Lista cruda de productos desde el backend
  const [filteredProducts, setFilteredProducts] = useState([]); // Lista procesada tras aplicar filtros

  // EFECTO 1: CARGA DE DATOS INICIAL
  // Se conecta a Django y trae los productos. Se ejecuta una sola vez.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/api/v1/Productos/');
        setProducts(response.data);
        setFilteredProducts(response.data); // Inicialmente muestra todos
      } catch (error) {
        console.error("Error conectando con el backend:", error);
      }
    };
    fetchProducts();
  }, []);

  // EFECTO 2: SISTEMA DE FILTRADO
  // Escucha cambios en los `filters` o en `products`. Si alguno cambia, recalcula la lista visible.
  useEffect(() => {
    if (!filters) return;
    let result = products;

    // PRIORIDAD 1: Si el ChatBot (Gemini) devolvió IDs específicos, mostrar SOLO esos productos
    if (filters.matchedIds && filters.matchedIds.length > 0) {
      result = products.filter(p => filters.matchedIds.includes(p.id));
      setFilteredProducts(result);
      return; // No aplicar otros filtros, Gemini ya decidió qué mostrar
    }

    // Mapa lógico: Agrupa categorías de la base de datos en los 3 botones principales del Navbar
    const categoryMap = {
      calzado: ['zapatillas', 'botines', 'ojotas', 'calzado'],
      ropa: ['remeras', 'buzos', 'pantalones', 'camisetas', 'camperas', 'ropa', 'indumentaria'],
      accesorios: ['mochilas', 'gorras', 'medias', 'accesorios']
    };

    // 1. Filtrar por Categoría (Ropa, Calzado, Accesorios)
    if (filters.category && filters.category !== 'todo') {
      const allowedCategories = categoryMap[filters.category.toLowerCase()] || [filters.category.toLowerCase()];
      result = result.filter(p => p.category && allowedCategories.includes(p.category.toLowerCase()));
    }
    
    // 2. Filtrar por Género (Hombre, Mujer, Niño)
    if (filters.gender && filters.gender !== 'todos') {
      result = result.filter(p => p.gender && p.gender.toLowerCase() === filters.gender.toLowerCase());
    }
    
    // 3. Filtrar por texto libre (Buscador superior)
    if (filters.search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    
    // Actualizar la grilla con los resultados finales
    setFilteredProducts(result);
  }, [filters, products]);

  // RENDERIZADO (INTERFAZ VISUAL)
  return (
    <div className="shop-container">

      <h2 className="section-title">NUESTROS PRODUCTOS</h2>

      {filteredProducts.length === 0 ? (
        // Si los filtros no dejaron ningún producto, mostrar este mensaje
        <p className="no-products-msg">No se encontraron productos en stock para tu búsqueda.</p>
      ) : (
        <div className="products-grid">
          {/* Mapea la lista filtrada y genera una 'product-card' por cada producto */}
          {filteredProducts.map((product) => {
            // Revisa si este producto específico está en el arreglo global de favoritos
            const isFavorite = favoriteItems?.some(item => item.id === product.id);

            return (
              <div 
                key={product.id} 
                className="product-card"
                // Al hacer clic en la tarjeta, nos redirige al detalle completo del producto
                onClick={() => navigate(`/producto/${product.id}`)}
                style={{ cursor: 'pointer' }}
              >
                  <div className="product-image-container">
                    <img
                      // Ajuste de URL: Si viene de Django necesita el prefijo, si es externa se usa tal cual
                      src={
                        product.image
                          ? product.image.startsWith('http')
                            ? product.image
                            : `http://127.0.0.1:8000${product.image}`
                          : 'https://via.placeholder.com/300?text=Sin+Imagen'
                      }
                      alt={product.name}
                      className="product-image"
                    />
                    {/* Badge for Sale */}
                    <div className="product-badge">SUPER OFERTAS</div>

                    {/* Botón de Favorito: Se superpone a la foto. 'stopPropagation' evita que el click de la tarjeta (ir a detalle) se active al tocar el corazón */}
                    <button
                      className={`favorite-btn ${isFavorite ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(product);
                      }}
                      aria-label="Agregar a favoritos"
                    >
                      <Heart fill={isFavorite ? 'red' : 'none'} stroke={isFavorite ? 'red' : 'gray'} size={24} />
                    </button>
                  </div>

                  <div className="product-info">
                    <span className="product-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    
                    <div className="price-container">
                      {/* Simulación visual de precio tachado para dar sensación de oferta */}
                      <span className="original-price">${Math.round(product.price * 1.35).toLocaleString()}</span>
                      <span className="product-price">${product.price.toLocaleString()}</span>
                      <span className="discount-badge">-26%</span>
                    </div>

                    <p className="product-sku">SKU 1000{product.id}00{product.price.toString().substring(0,3)}</p>

                    <div className="add-to-cart-btn" style={{ textAlign: 'center' }}>
                      Ver Detalles
                    </div>
                  </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ShopPage;