import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2 } from 'lucide-react';
import './CartSidebar.css';

// ==========================================
// COMPONENTE: CartSidebar (Panel Lateral del Carrito)
// ==========================================
// Este componente se desliza desde la derecha cuando el usuario hace clic en el ícono
// de la bolsa o después de agregar un producto. Funciona como una vista rápida.

const CartSidebar = ({ isOpen, onClose, cart, onRemoveFromCart }) => {
  const navigate = useNavigate();

  // CÁLCULO DEL TOTAL Y FORMATEO
  // Suma el precio de los items y los formatea como Moneda Argentina ($ 1.000,00)
  const total = cart.reduce((sum, item) => sum + parseFloat(item.price), 0);
  const formattedTotal = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(total);

  // FUNCIÓN: Ir a pagar
  // Cierra el panel lateral y redirige a la página principal de checkout
  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      {/* FONDO OSCURO: Aparece detrás del panel para oscurecer la tienda. Si se hace clic, cierra el panel */}
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}></div>
      
      {/* EL PANEL EN SÍ: Se desliza cambiando la clase CSS 'open' */}
      <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        
        {/* CABECERA: Título y botón X para cerrar */}
        <div className="cart-sidebar-header">
          <h2>MI COMPRA</h2>
          <button className="close-btn" onClick={onClose}><X size={24} /></button>
        </div>
        
        {/* BARRAS DE PROMOCIÓN (Visuales) */}
        <div className="cart-sidebar-promos">
          <p>¡Tenés envío gratis!</p>
          <div className="promo-bar">
            <div className="promo-progress" style={{ width: '100%' }}></div>
          </div>
          <p>¡Tenés 6 cuotas sin interés!</p>
          <div className="promo-bar">
            <div className="promo-progress" style={{ width: '100%' }}></div>
          </div>
        </div>

        {/* LISTA DE PRODUCTOS (SCROLLABLE) */}
        <div className="cart-sidebar-items">
          {cart.length === 0 ? (
            <div className="empty-cart-msg">Tu carrito está vacío.</div>
          ) : (
            cart.map((item, idx) => {
              // Resolver URL de imagen
              const imageUrl = item.image
                ? (item.image.startsWith('http') ? item.image : `http://127.0.0.1:8000${item.image}`)
                : 'https://via.placeholder.com/100';
              
              const formattedPrice = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(item.price);

              return (
                <div key={`${item.id}-${idx}`} className="cart-sidebar-item">
                  <img src={imageUrl} alt={item.name} />
                  
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    {/* Información del talle elegido */}
                    <p className="item-meta">Talle: {item.selectedSize} Color: {item.color || 'Negro'}</p>
                    
                    {/* Selector visual de cantidad (por ahora estático en 1) */}
                    <div className="item-quantity">
                      <button>-</button>
                      <span>1</span>
                      <button>+</button>
                    </div>
                  </div>
                  
                  {/* PRECIO Y BOTÓN BORRAR */}
                  <div className="cart-item-actions">
                    <button className="delete-btn" onClick={() => onRemoveFromCart(item.id)}>
                      <Trash2 size={20} />
                    </button>
                    <span className="item-price">{formattedPrice}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* PIE DEL PANEL (FOOTER) */}
        <div className="cart-sidebar-footer">
          {/* Calculador de envío (Estético por ahora) */}
          <div className="shipping-calc">
            <span>🚚 Introducí tu CP</span>
            <button>CALCULAR ENVÍO &gt;</button>
          </div>
          
          <div className="cart-totals">
            <span>TOTAL</span>
            <span className="total-price">{formattedTotal}</span>
          </div>
          
          <button className="checkout-btn" onClick={handleCheckout} disabled={cart.length === 0}>
            Finalizar Compra
          </button>
          
          <div className="footer-links">
            <button onClick={onClose}>&lt; Seguir comprando</button>
            <button onClick={() => { onClose(); navigate('/carrito'); }}>Ver carrito &gt;</button>
          </div>
        </div>
        
      </div>
    </>
  );
};

export default CartSidebar;
