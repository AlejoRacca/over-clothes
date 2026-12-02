import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import './Favorites.css';

// ==========================================
// COMPONENTE: FavoritesPage (Página de Favoritos)
// ==========================================
// Muestra todos los productos que el usuario marcó con el corazón.

const FavoritesPage = ({ favoriteItems, onAddToCart, onToggleFavorite }) => {
  return (
    <div className="fav-page-container">
      <h1 className="page-title">TUS FAVORITOS</h1>

      {favoriteItems.length === 0 ? (
        // PANTALLA VACÍA: Si no hay favoritos, lo invitamos a buscar productos
        <div className="empty-state">
          <p>No tienes artículos guardados.</p>
          <Link to="/" className="btn-primary">DESCUBRIR PRODUCTOS <ArrowRight size={20} /></Link>
        </div>
      ) : (
        // PANTALLA LLENA: Grilla similar a la de ShopPage pero solo con favoritos
        <div className="products-grid fav-grid">
          {favoriteItems.map((product) => {
            return (
              <div key={product.id} className="product-card">
                <div className="product-card-inner">
                  <div className="product-image-container">
                    {/* Al hacer clic en la foto lo lleva al detalle del producto */}
                    <Link to={`/producto/${product.id}`}>
                      <img
                        src={product.image ? (product.image.startsWith('http') ? product.image : `http://127.0.0.1:8000${product.image}`) : 'https://via.placeholder.com/300'}
                        alt={product.name}
                        className="product-image"
                      />
                    </Link>
                    
                    {/* Botón para quitar de favoritos (siempre activo en rojo acá) */}
                    <button
                      className="favorite-btn active"
                      onClick={() => onToggleFavorite(product)}
                    >
                      <Heart fill="red" stroke="red" size={24} />
                    </button>
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="product-price">${product.price}</p>
                    
                    {/* Botón de acceso rápido para comprarlo */}
                    <button
                      className="add-to-cart-btn"
                      onClick={() => onAddToCart(product)}
                    >
                      <ShoppingBag size={18} style={{ marginRight: '8px' }} />
                      Mover al carrito
                    </button>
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

export default FavoritesPage;