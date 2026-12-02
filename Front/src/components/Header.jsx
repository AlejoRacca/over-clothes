
import React from 'react';
import { Menu, ShoppingBag, Heart, User } from 'lucide-react';
import './Header.css';

const Header = ({ 
  onMenuToggle, 
  onCartToggle, 
  onFavoritesToggle, 
  onLoginToggle,
  cartItemsCount,
  favoritesCount 
}) => {
  return (
    <header className="header">
      <div className="header-content">
        <button className="menu-button" onClick={onMenuToggle}>
          <Menu size={24} />
        </button>
        
        <div className="logo">
          <h1>SHOP</h1>
        </div>
        
        <div className="header-actions">
          <button className="header-btn" onClick={onLoginToggle}>
            <User size={20} />
          </button>
          
          <button className="header-btn favorites-btn" onClick={onFavoritesToggle}>
            <Heart size={20} />
            {favoritesCount > 0 && (
              <span className="badge">{favoritesCount}</span>
            )}
          </button>
          
          <button className="header-btn cart-btn" onClick={onCartToggle}>
            <ShoppingBag size={20} />
            {cartItemsCount > 0 && (
              <span className="badge">{cartItemsCount}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
