import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import ShopPage from './components/ShopPage';
import ProductDetail from './components/ProductDetail';
import Navbar from './components/Navbar';
import Cart from './components/Cart';
import CartSidebar from './components/CartSidebar';
import Favorites from './components/Favorites';
import LoginModal from './components/LoginModal';
import ChatBot from './components/ChatBot';
import Checkout from './components/Checkout';

// ==========================================
// ARCHIVO PRINCIPAL (Raíz de React)
// ==========================================
// Este archivo actúa como el "cerebro" central de la aplicación Frontend.
// Aquí se almacena el estado global (carrito, favoritos, productos) 
// y se define qué componente cargar según la URL (Enrutamiento / Router).

function App() {
  // ESTADOS GLOBALES DE LA APLICACIÓN
  const [cart, setCart] = useState([]); // Guarda los productos añadidos al carrito
  const [isCartOpen, setIsCartOpen] = useState(false); // Controla si el panel lateral del carrito está visible
  const [favoriteItems, setFavoriteItems] = useState([]); // Guarda los productos marcados con el corazón
  const [filters, setFilters] = useState({ category: 'todo', gender: 'todos', search: '' }); // Criterios de búsqueda y filtros
  const [allProducts, setAllProducts] = useState([]); // Lista completa de productos (usada por el ChatBot)

  // EFECTO DE CARGA INICIAL
  // Se ejecuta una sola vez al abrir la página. Busca todos los productos en el backend 
  // para que el chatbot tenga el contexto necesario para responder preguntas.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/v1/Productos/');
        setAllProducts(res.data);
      } catch (err) {
        console.error('Error fetching products for chatbot:', err);
      }
    };
    fetchProducts();
  }, []);

  // FUNCIÓN: Añadir al carrito
  // Recibe un producto, verifica si tiene stock y lo agrega al arreglo 'cart'.
  // Luego, abre automáticamente el panel lateral (sidebar) para que el usuario lo vea.
  const handleAddToCart = (product) => {
    if (product.stock > 0) {
      setCart([...cart, product]);
      setIsCartOpen(true); 
    } else {
      alert("Lo sentimos, no hay stock disponible.");
    }
  };

  // FUNCIÓN: Eliminar del carrito
  // Filtra el arreglo actual, quitando el producto cuyo ID coincida con el que queremos borrar.
  const handleRemoveFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  // FUNCIÓN: Vaciar carrito completo
  // Usado principalmente después de que una compra se realiza con éxito en el Checkout.
  const handleClearCart = () => {
    setCart([]);
  };

  // FUNCIÓN: Alternar Favoritos
  // Si el producto ya está en favoritos, lo quita. Si no está, lo agrega a la lista.
  const handleToggleFavorite = (product) => {
    const isFav = favoriteItems.find(item => item.id === product.id);
    if (isFav) {
      setFavoriteItems(favoriteItems.filter(item => item.id !== product.id));
    } else {
      setFavoriteItems([...favoriteItems, product]);
    }
  };

  return (
    <Router>
      {/* EL NAVBAR SE MUESTRA SIEMPRE: Le pasamos los contadores y filtros para que funcione la barra superior */}
      <Navbar 
        cartCount={cart.length} 
        favoriteCount={favoriteItems.length} 
        setFilters={setFilters} 
        filters={filters}
        onCartClick={() => setIsCartOpen(true)}
      />
      
      {/* EL SIDEBAR DEL CARRITO: Está oculto por defecto, se superpone a la pantalla cuando 'isOpen' es true */}
      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cart={cart} 
        onRemoveFromCart={handleRemoveFromCart} 
      />
      
      {/* ENRUTAMIENTO: Aquí definimos qué componente (pantalla) se carga según la URL actual */}
      <Routes>
        <Route 
          path="/" 
          element={
            <ShopPage 
              onAddToCart={handleAddToCart} 
              onToggleFavorite={handleToggleFavorite}
              favoriteItems={favoriteItems}
              filters={filters} 
            />
          } 
        />
        <Route 
          path="/producto/:id" 
          element={<ProductDetail onAddToCart={handleAddToCart} />} 
        />
        
        <Route 
          path="/carrito" 
          element={
            <Cart 
              cart={cart} 
              onRemoveFromCart={handleRemoveFromCart} 
              onClearCart={handleClearCart}
            />
          } 
        />
        <Route 
          path="/checkout" 
          element={
            <Checkout 
              cart={cart}
              onClearCart={handleClearCart}
            />
          }
        />
        <Route 
          path="/favoritos" 
          element={
            <Favorites
              favoriteItems={favoriteItems} 
              onAddToCart={handleAddToCart} 
              onToggleFavorite={handleToggleFavorite} 
            />
          } 
        />
        <Route path="/login" element={<LoginModal />} />
      </Routes>
      
      {/* EL CHATBOT SE MUESTRA SIEMPRE COMO UNA BURBUJA FLOTANTE */}
      <ChatBot products={allProducts} setFilters={setFilters} />
    </Router>
  );
}

export default App;