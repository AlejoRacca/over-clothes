
import React, { useState } from 'react';
import Header from '../components/Header';
import HamburgerMenu from '../components/HamburgerMenu';
import ShopPage from '../components/ShopPage';
import Cart from '../components/Cart';
import Favorites from '../components/Favorites';
import LoginModal from '../components/LoginModal';
import './Index.css';

const Index = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [favoriteItems, setFavoriteItems] = useState([]);
  const [filters, setFilters] = useState({
    gender: '',
    category: ''
  });

  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const toggleFavorite = (product) => {
    setFavoriteItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev => 
      prev.map(item => 
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  return (
    <div className="app">
      <Header 
        onMenuToggle={() => setIsMenuOpen(!isMenuOpen)}
        onCartToggle={() => setIsCartOpen(!isCartOpen)}
        onFavoritesToggle={() => setIsFavoritesOpen(!isFavoritesOpen)}
        onLoginToggle={() => setIsLoginOpen(!isLoginOpen)}
        cartItemsCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
        favoritesCount={favoriteItems.length}
      />
      
      <HamburgerMenu 
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        filters={filters}
        onFilterChange={setFilters}
      />
      
      <main className="main-content">
        <ShopPage 
          filters={filters}
          onAddToCart={addToCart}
          onToggleFavorite={toggleFavorite}
          favoriteItems={favoriteItems}
        />
      </main>

      <Cart 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={removeFromCart}
        onUpdateQuantity={updateCartQuantity}
      />

      <Favorites 
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        items={favoriteItems}
        onAddToCart={addToCart}
        onRemoveFromFavorites={toggleFavorite}
      />

      <LoginModal 
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </div>
  );
};

export default Index;
