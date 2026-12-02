import React, { useState } from 'react';
import { X, ChevronDown, Footprints, Shirt, Backpack, Percent } from 'lucide-react';
import './HamburgerMenu.css';

// ==========================================
// COMPONENTE: HamburgerMenu (Menú Lateral Móvil)
// ==========================================
// Es el menú desplegable que aparece en pantallas chicas (o al tocar el ícono ☰).
// Contiene un acordeón para filtrar por Género (Hombre, Mujer, Unisex) y Categoría.

const HamburgerMenu = ({ isOpen, onClose, filters, onFilterChange }) => {
  // ESTADO LOCAL: Controla qué sección del acordeón está abierta (por defecto 'hombre')
  const [openSection, setOpenSection] = useState('hombre'); 

  // FUNCIÓN: Abrir/Cerrar sección
  const toggleSection = (section) => {
    setOpenSection(openSection === section ? '' : section);
  };

  // FUNCIÓN: Aplicar Filtro
  // Cuando el usuario toca una opción, actualiza el filtro global y cierra el menú
  const handleFilterSelect = (gender, category) => {
    onFilterChange({
      ...filters,
      gender: gender,
      category: category,
      search: '' // Limpia la búsqueda de texto si navega por el menú
    });
    onClose();
  };

  // Datos fijos para las secciones del menú
  const menuSections = [
    { id: 'hombre', label: 'HOMBRE' },
    { id: 'mujer', label: 'MUJER' },
    { id: 'unisex', label: 'UNISEX' },
  ];

  return (
    <>
      {/* FONDO OSCURO: Aparece detrás del menú. Si se hace clic, cierra el menú */}
      <div className={`menu-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      
      {/* EL MENÚ EN SÍ: Se desliza desde la izquierda */}
      <div className={`hamburger-menu ${isOpen ? 'open' : ''}`}>
        
        {/* CABECERA */}
        <div className="menu-header">
          <h2>MENÚ</h2>
          <button className="close-button" onClick={onClose}>
            <X size={28} />
          </button>
        </div>
        
        {/* CONTENIDO DEL ACORDEÓN */}
        <div className="menu-content">
          {menuSections.map((section) => (
            <div key={section.id} className="accordion-item">
              
              {/* Título de la sección (ej: HOMBRE) */}
              <button 
                className={`accordion-header ${openSection === section.id ? 'active' : ''}`}
                onClick={() => toggleSection(section.id)}
              >
                {section.label}
                <ChevronDown 
                  className={`chevron-icon ${openSection === section.id ? 'rotated' : ''}`} 
                  size={20} 
                />
              </button>
              
              {/* Opciones dentro de la sección (Calzado, Indumentaria, Accesorios) */}
              <div className={`accordion-body ${openSection === section.id ? 'open' : ''}`}>
                <div className="category-grid">
                  
                  <button className="category-btn" onClick={() => handleFilterSelect(section.id, 'calzado')}>
                    <Footprints size={32} className="cat-icon" />
                    <span>CALZADO</span>
                  </button>
                  
                  <button className="category-btn" onClick={() => handleFilterSelect(section.id, 'ropa')}>
                    <Shirt size={32} className="cat-icon" />
                    <span>INDUMENTARIA</span>
                  </button>
                  
                  <button className="category-btn" onClick={() => handleFilterSelect(section.id, 'accesorios')}>
                    <Backpack size={32} className="cat-icon" />
                    <span>ACCESORIOS</span>
                  </button>

                </div>
              </div>
            </div>
          ))}

          {/* BOTÓN OFERTAS (Link directo, no es un acordeón) */}
          <div className="accordion-item">
            <button 
              className="accordion-header direct-link"
              onClick={() => {
                 // Resetea los filtros para mostrar todo temporalmente (o podría apuntar a ofertas reales)
                 onFilterChange({ ...filters, gender: '', category: '' });
                 onClose();
              }}
            >
              <span style={{ color: 'var(--accent-primary)' }}>OFERTAS</span>
              <Percent size={20} color="var(--accent-primary)" />
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default HamburgerMenu;
