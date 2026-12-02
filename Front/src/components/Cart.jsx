import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import './Cart.css';

// ==========================================
// COMPONENTE: CartPage (Página del Carrito Completa)
// ==========================================
// Esta es la pantalla a la que el usuario accede desde la URL (/carrito).
// Muestra una lista detallada de los productos elegidos y el total a pagar.

const CartPage = ({ cart, onRemoveFromCart, onClearCart }) => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  // CÁLCULO DEL TOTAL: 
  // Recorre el arreglo de productos (cart) y va sumando los precios para obtener el total a pagar.
  const total = cart.reduce((sum, item) => sum + parseFloat(item.price), 0);

  // FUNCIÓN: Ir al Checkout
  // Si hay productos en el carrito, nos envía a la pantalla final de pago y envío.
  const handleCheckout = () => {
    if (cart.length === 0) return;
    navigate('/checkout');
  };

  return (
    <div className="cart-page-container">
      <h1 className="page-title">TU BOLSA</h1>

      {cart.length === 0 ? (
        // PANTALLA VACÍA: Si no hay nada, invita a seguir comprando.
        <div className="empty-state">
          <p>Tu bolsa está vacía.</p>
          <Link to="/" className="btn-primary">IR DE COMPRAS <ArrowRight size={20} /></Link>
        </div>
      ) : (
        // PANTALLA LLENA: Muestra los ítems y el resumen
        <div className="cart-content">
          <div className="cart-items-section">
            {/* Iteramos el arreglo 'cart' para dibujar un bloque por cada producto */}
            {cart.map((item, index) => {
              // Ajusta la URL de la imagen según venga del backend o sea externa
              const imageUrl = item.image
                ? (item.image.startsWith('http') ? item.image : `http://127.0.0.1:8000${item.image}`)
                : 'https://via.placeholder.com/150';

              return (
                <div key={`${item.id}-${index}`} className="cart-item">
                  <img src={imageUrl} alt={item.name} className="cart-item-img" />
                  
                  <div className="cart-item-details">
                    <div className="cart-item-header">
                      <h3>{item.name}</h3>
                      <p className="cart-item-price">${item.price}</p>
                    </div>
                    
                    {/* Muestra la categoría y, muy importante, el talle elegido previamente */}
                    <p className="cart-item-category">
                      {item.category} | Talle: <strong>{item.selectedSize || 'Único'}</strong>
                    </p>
                    
                    {/* Botón para sacar este producto del carrito llamando a la función global */}
                    <button
                      className="btn-remove"
                      onClick={() => onRemoveFromCart(item.id)}
                    >
                      <Trash2 size={18} /> Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* COLUMNA DE RESUMEN (Derecha) */}
          <div className="cart-summary-section">
            <h2>RESUMEN DEL PEDIDO</h2>
            <div className="summary-row">
              <span>Subtotal ({cart.length} productos)</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Envío a domicilio</span>
              <span>Gratis</span>
            </div>
            <div className="summary-row total-row">
              <span>TOTAL</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button
              className="btn-primary btn-checkout"
              onClick={handleCheckout}
            >
              CONTINUAR COMPRA <ArrowRight size={20} />
            </button>
            <p className="summary-note">Podrás elegir tu método de pago y datos de envío en el siguiente paso.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;