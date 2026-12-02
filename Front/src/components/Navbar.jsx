import React, { useState } from 'react';
import { Search, User, Heart, ShoppingBag, Menu, Footprints, Shirt, Backpack } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import HamburgerMenu from './HamburgerMenu';
import './Navbar.css';

// ==========================================
// COMPONENTE: Navbar (Barra de Navegación)
// ==========================================
// Controla el menú superior de la página, la barra de búsqueda, los accesos directos
// (carrito, favoritos, login) y los mega-menús desplegables de categorías.

const Navbar = ({ cartCount, favoriteCount, setFilters, filters, onCartClick }) => {
  const navigate = useNavigate(); // Para redirigir al inicio cuando hacen click en el logo
  
  // ESTADOS LOCALES
  const [activeMenu, setActiveMenu] = useState(null); // Sabe qué menú desplegable está abierto (hombre/mujer/unisex)
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false); // Sabe si el menú móvil (hamburguesa) está abierto

  // FUNCIÓN: Seleccionar Filtro
  // Cuando se hace clic en una categoría (ej: Calzado de Hombre), se actualizan los filtros globales
  // y se redirige a la página principal (/) para ver los resultados.
  const handleFilterSelect = (gender, category) => {
    setFilters(prev => ({ ...prev, gender, category, search: '', matchedIds: null }));
    setActiveMenu(null); // Cierra el menú desplegable
    navigate('/');
  };

  // FUNCIÓN: Renderizar Mega Menú
  // Crea el panel desplegable gigante que aparece al pasar el mouse por Hombre/Mujer/Unisex
  const renderMegaMenu = (genderLabel) => (
    <div className="mega-menu">
      <div className="mega-menu-content categories-grid">
        {/* Cada botón dispara el filtro correspondiente y redirige a la tienda */}
        <button className="mega-category-card" onClick={() => handleFilterSelect(genderLabel, 'calzado')}>
          <Footprints size={48} className="mega-icon" />
          <span>CALZADO</span>
        </button>
        <button className="mega-category-card" onClick={() => handleFilterSelect(genderLabel, 'ropa')}>
          <Shirt size={48} className="mega-icon" />
          <span>INDUMENTARIA</span>
        </button>
        <button className="mega-category-card" onClick={() => handleFilterSelect(genderLabel, 'accesorios')}>
          <Backpack size={48} className="mega-icon" />
          <span>ACCESORIOS</span>
        </button>
      </div>
    </div>
  );

  return (
    // onMouseLeave: Si el mouse sale de todo el header, cierra el menú desplegable
    <header className="site-header" onMouseLeave={() => setActiveMenu(null)}>
      {/* Barra de anuncio negra superior */}
      <div className="top-bar-black">
        <p>NUEVA COLECCIÓN OVERSIZED YA DISPONIBLE 🚀 ENVIOS A TODO EL PAÍS</p>
      </div>

      <div className="main-nav">
        {/* LOGO Y MENÚ MÓVIL */}
        <div className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {/* Botón de Menú Hamburguesa (Sólo visible en pantallas pequeñas gracias al CSS) */}
          <button className="mobile-menu-btn icon-btn" onClick={() => setIsHamburgerOpen(true)}>
            <Menu size={24} color="var(--text-primary)" />
          </button>
          {/* Logo principal: Al hacer click limpia los filtros y va al inicio */}
          <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-primary)' }} onClick={() => handleFilterSelect('', '')}>
            <h2>OVER CLOTHES</h2>
          </Link>
        </div>

        {/* ENLACES CENTRALES (HOMBRE, MUJER, UNISEX, OFERTAS) */}
        <nav className="nav-links">
          {/* onMouseEnter abre el menú desplegable correspondiente */}
          <div className="nav-item-wrapper" onMouseEnter={() => setActiveMenu('hombre')}>
            <button className="nav-btn" onClick={() => handleFilterSelect('hombre', '')}>HOMBRE</button>
            {activeMenu === 'hombre' && renderMegaMenu('hombre')}
          </div>

          <div className="nav-item-wrapper" onMouseEnter={() => setActiveMenu('mujer')}>
            <button className="nav-btn" onClick={() => handleFilterSelect('mujer', '')}>MUJER</button>
            {activeMenu === 'mujer' && renderMegaMenu('mujer')}
          </div>

          <div className="nav-item-wrapper" onMouseEnter={() => setActiveMenu('unisex')}>
            <button className="nav-btn" onClick={() => handleFilterSelect('unisex', '')}>UNISEX</button>
            {activeMenu === 'unisex' && renderMegaMenu('unisex')}
          </div>

          <div className="nav-item-wrapper" onMouseEnter={() => setActiveMenu('ofertas')}>
            {/* Ofertas just filters for all and we could add a special 'ofertas' flag if the backend had it */}
            <button className="nav-btn nav-highlight" onClick={() => handleFilterSelect('', '')}>OFERTAS</button>
          </div>
        </nav>

        {/* ICONOS DERECHOS (BUSCADOR, LOGIN, FAVORITOS, CARRITO) */}
        <div className="nav-icons">
          {/* Buscador de texto: Actualiza el estado global 'search' al escribir */}
          <div className="search-bar">
            <input
              type="text"
              placeholder="Buscar"
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, matchedIds: null }))}
            />
            <Search size={20} className="search-icon" />
          </div>

          <Link to="/login" className="icon-btn"><User size={24} color="var(--text-primary)" /></Link>
          
          <Link to="/favoritos" className="icon-btn">
            <Heart size={24} color="var(--text-primary)" />
            {/* Si hay favoritos, muestra una pequeña burbuja (badge) con el número */}
            {favoriteCount > 0 && <span className="badge">{favoriteCount}</span>}
          </Link>
          
          <button className="icon-btn" onClick={onCartClick} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <ShoppingBag size={24} color="var(--text-primary)" />
            {/* Si hay productos en el carrito, muestra la burbuja numérica */}
            {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Barra promocional inferior gris */}
      <div className="promo-bar-gray">
        <p>TU EXPERIENCIA PERSONALIZADA TE ESPERA. <Link to="/login">INICIÁ SESIÓN Y DESCUBRILA.</Link></p>
      </div>

      {/* COMPONENTE MENÚ MÓVIL: Se dibuja aquí pero se controla con el estado isHamburgerOpen */}
      <HamburgerMenu 
        isOpen={isHamburgerOpen} 
        onClose={() => setIsHamburgerOpen(false)} 
        filters={filters || {}} 
        onFilterChange={setFilters} 
      />
    </header>
  );
};

export default Navbar;