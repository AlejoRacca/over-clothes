import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Building, Banknote, ShieldCheck, CheckCircle2 } from 'lucide-react';
import './Checkout.css';

// ==========================================
// COMPONENTE: Checkout (Página de Pago y Envío)
// ==========================================
// Es el paso final. Aquí el usuario ingresa sus datos (que se guardarán como Cliente en Django)
// y finaliza la compra. Al finalizar, descuenta el stock en el backend.

const Checkout = ({ cart, onClearCart }) => {
  const navigate = useNavigate();
  
  // ESTADOS LOCALES
  const [paymentMethod, setPaymentMethod] = useState('transferencia'); // Método de pago seleccionado
  const [isProcessing, setIsProcessing] = useState(false); // Estado de carga al apretar el botón
  const [success, setSuccess] = useState(false); // Si la compra fue exitosa, muestra la pantalla verde
  const [orderId, setOrderId] = useState(null); // Guarda el ID del pedido que devuelve Django
  const [finalTotal, setFinalTotal] = useState(''); // Congela el precio final por si el carrito se vacía
  
  // Datos del formulario de envío que se enviarán a Django para crear el Cliente
  const [shippingData, setShippingData] = useState({
    nombre: '',
    apellido: '',
    dni: '',
    telefono: '',
    email: '',
    direccion: '',
    ciudad: '',
    codigoPostal: ''
  });

  // CÁLCULO DEL TOTAL
  const total = cart.reduce((sum, item) => sum + parseFloat(item.price), 0);
  const formattedTotal = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(total);

  // FUNCIÓN: Manejo de Inputs
  // Actualiza dinámicamente el estado 'shippingData' a medida que el usuario escribe en el formulario
  const handleInputChange = (e) => {
    setShippingData({
      ...shippingData,
      [e.target.name]: e.target.value
    });
  };

  // FUNCIÓN: Procesar el Pago
  // Se comunica con la vista `checkout` de Django.
  const handleProcessPayment = async (e) => {
    e.preventDefault(); // Evita que la página se recargue
    if (cart.length === 0) return;
    
    // Validación básica: Chequea que los campos obligatorios estén completos
    if (!shippingData.nombre || !shippingData.apellido || !shippingData.dni || !shippingData.email || !shippingData.direccion) {
      alert("Por favor completa todos los datos obligatorios.");
      return;
    }

    setIsProcessing(true); // Deshabilita el botón temporalmente
    
    try {
      // Prepara el paquete de datos para Django
      const payload = {
        cart: cart, // El carrito con los productos y talles elegidos
        shipping_data: shippingData, // Los datos de la persona
        payment_method: paymentMethod // 'transferencia' o 'efectivo'
      };

      // Envía la petición POST a nuestra API
      const res = await axios.post('http://127.0.0.1:8000/api/v1/checkout/', payload);
      
      // Si la API responde OK, guardamos el número de orden (o generamos uno provisorio si falla)
      setOrderId(res.data.order_id || Math.floor(Math.random() * 90000) + 10000);
      setFinalTotal(formattedTotal); // Congelamos el total para mostrarlo en la pantalla verde
      setSuccess(true); // Cambiamos a la pantalla de éxito
      onClearCart(); // Vaciamos el carrito (estado global de App.jsx)
      
    } catch (error) {
      // Si Django lanza error (ej: Sin Stock), lo atrapamos y mostramos la alerta
      console.error("Error en el checkout:", error);
      alert(`❌ Error: ${error.response?.data?.error || "Hubo un problema al procesar el pedido."}`);
    } finally {
      setIsProcessing(false); // Rehabilitamos el botón
    }
  };

  // RENDERIZADO CONDICIONAL 1: Pantalla de Éxito
  if (success) {
    return (
      <div className="checkout-success">
        <CheckCircle2 size={80} color="#4CAF50" />
        <h1>¡Gracias por tu compra!</h1>
        <p>Tu pedido ha sido confirmado y está pendiente de pago.</p>
        <p className="order-number">Orden # {orderId}</p>
        {paymentMethod === 'transferencia' ? (
          <div className="success-instructions">
            <p>Por favor transfiere <strong>{finalTotal}</strong> a:</p>
            <p>CBU: 0000003100000000000000</p>
            <p>Alias: alejo.racca.0704</p>
            <p>Luego, envíanos el comprobante por WhatsApp con tu número de orden.</p>
          </div>
        ) : (
          <div className="success-instructions">
            <p>Acércate a un Pago Fácil o Rapipago con tu número de orden para abonar <strong>{finalTotal}</strong> en efectivo.</p>
          </div>
        )}
        <button className="btn-primary mt-4" onClick={() => navigate('/')}>VOLVER A LA TIENDA</button>
      </div>
    );
  }

  // RENDERIZADO CONDICIONAL 2: Carrito Vacío
  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Tu carrito está vacío</h2>
        <button className="btn-primary" onClick={() => navigate('/')}>IR A COMPRAR</button>
      </div>
    );
  }

  // RENDERIZADO PRINCIPAL: Pantalla de Checkout
  return (
    <div className="checkout-container">
      <div className="checkout-layout">
        
        {/* IZQUIERDA: FORMULARIOS */}
        <div className="checkout-form-section">
          <h2>1. Datos Personales</h2>
          <form className="shipping-form">
            <div className="form-group">
              <label>Email *</label>
              <input type="email" name="email" value={shippingData.email} onChange={handleInputChange} required placeholder="ejemplo@email.com" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Nombre *</label>
                <input type="text" name="nombre" value={shippingData.nombre} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Apellidos *</label>
                <input type="text" name="apellido" value={shippingData.apellido} onChange={handleInputChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>DNI * (sin puntos ni espacios)</label>
                <input type="text" name="dni" value={shippingData.dni} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input type="text" name="telefono" value={shippingData.telefono} onChange={handleInputChange} />
              </div>
            </div>
          </form>

          <h2 className="mt-4">2. Envío</h2>
          <form className="shipping-form">
            <div className="form-group">
              <label>Dirección (Calle y altura) *</label>
              <input type="text" name="direccion" value={shippingData.direccion} onChange={handleInputChange} required placeholder="Ej: Av del Libertador 1473" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Ciudad *</label>
                <input type="text" name="ciudad" value={shippingData.ciudad} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Código Postal *</label>
                <input type="text" name="codigoPostal" value={shippingData.codigoPostal} onChange={handleInputChange} required />
              </div>
            </div>
          </form>

          <h2 className="mt-4">3. Pago</h2>
          {/* BOTONES DE SELECCIÓN DE PAGO */}
          <div className="payment-methods">
            <div 
              className={`payment-method ${paymentMethod === 'transferencia' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('transferencia')}
            >
              <Building size={24} />
              <span>Transferencia Bancaria</span>
            </div>
            <div 
              className={`payment-method ${paymentMethod === 'efectivo' ? 'selected' : ''}`}
              onClick={() => setPaymentMethod('efectivo')}
            >
              <Banknote size={24} />
              <span>Efectivo (Pago Fácil / Rapipago)</span>
            </div>
          </div>

          <div className="payment-details">
            {paymentMethod === 'transferencia' && (
              <div className="transfer-mockup">
                <p>Al finalizar, te daremos los datos bancarios (CBU/Alias) para realizar la transferencia.</p>
              </div>
            )}
            {paymentMethod === 'efectivo' && (
              <div className="transfer-mockup">
                <p>Podrás pagar en cualquier sucursal de Pago Fácil o Rapipago dictando tu DNI y número de orden.</p>
              </div>
            )}
          </div>
        </div>

        {/* DERECHA: RESUMEN DE COMPRA */}
        <div className="checkout-summary-section">
          <h2>Resumen de compra</h2>
          {/* Muestra un pequeño resumen de lo que el usuario está por pagar */}
          <div className="checkout-items-preview">
            {cart.map((item, idx) => {
               const imageUrl = item.image
               ? (item.image.startsWith('http') ? item.image : `http://127.0.0.1:8000${item.image}`)
               : 'https://via.placeholder.com/150';
               
               return (
                <div key={idx} className="checkout-item">
                  <img src={imageUrl} alt={item.name} className="checkout-item-img" />
                  <div className="checkout-item-info">
                    <span className="item-name">{item.name}</span>
                    <span className="item-variant">Talle: {item.selectedSize} | Color: {item.color || 'Negro'}</span>
                    <span className="item-qty">Cantidad: 1</span>
                  </div>
                  <span className="item-price">${item.price}</span>
                </div>
               );
            })}
          </div>
          
          <div className="checkout-totals">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formattedTotal}</span>
            </div>
            <div className="summary-row">
              <span>Impuestos nacionales</span>
              <span>Incluidos</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{formattedTotal}</span>
            </div>
          </div>

          {/* BOTÓN FINAL DE PAGO */}
          <button 
            className="btn-pay-now" 
            onClick={handleProcessPayment}
            disabled={isProcessing}
          >
            {isProcessing ? 'PROCESANDO...' : 'Finalizar Compra'} <ShieldCheck size={20} />
          </button>
          
          <div className="security-badge mt-4">
            <button className="back-to-cart" onClick={() => navigate('/carrito')}>&lt; Volver carrito</button>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Checkout;
