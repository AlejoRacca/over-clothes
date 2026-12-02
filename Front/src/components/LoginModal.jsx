import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowRight, LogOut, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './LoginModal.css';

// ==========================================
// COMPONENTE: LoginPage (Página de Login y Registro)
// ==========================================
// Esta página maneja tanto el inicio de sesión como la creación de cuentas.
// Utiliza JWT (JSON Web Tokens) guardados en localStorage para mantener la sesión abierta.

const LoginPage = () => {
  const navigate = useNavigate();

  // ESTADOS GENERALES
  const [isLoggedIn, setIsLoggedIn] = useState(false); // ¿Está el usuario logueado actualmente?
  const [currentUser, setCurrentUser] = useState(''); // Nombre del usuario actual

  // ESTADOS FORMULARIO LOGIN
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // ESTADOS FORMULARIO REGISTRO
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // ESTADOS DE MENSAJES (Alertas de éxito o error)
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' o 'error'

  // EFECTO DE MONTAJE: Chequeo de Sesión Previa
  // Al cargar la página, se fija si ya hay un token guardado en el navegador.
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const savedUser = localStorage.getItem('username');
    if (token) {
      setIsLoggedIn(true);
      setCurrentUser(savedUser || 'Usuario');
    }
  }, []);

  // FUNCIÓN: Iniciar Sesión (Login)
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      // Envía credenciales al backend (Django SimpleJWT)
      const response = await axios.post('http://127.0.0.1:8000/api/v1/token/', {
        username: loginUsername,
        password: loginPassword
      });

      // Si es exitoso, guarda los tokens de acceso y refresco en el navegador
      localStorage.setItem('access_token', response.data.access);
      localStorage.setItem('refresh_token', response.data.refresh);
      localStorage.setItem('username', loginUsername);

      // Actualiza estados visuales
      setIsLoggedIn(true);
      setCurrentUser(loginUsername);
      setMessageType('success');
      setMessage('¡Sesión iniciada con éxito!');

    } catch (error) {
      console.error("Error en login:", error);
      setMessageType('error');
      setMessage('Usuario o contraseña incorrectos. Verifica tus datos.');
    }
  };

  // FUNCIÓN: Registrar Cuenta (Register)
  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      // Envía datos de nueva cuenta al backend
      await axios.post('http://127.0.0.1:8000/api/v1/register/', {
        username: regUsername,
        email: regEmail,
        password: regPassword
      });

      setMessageType('success');
      setMessage('¡Cuenta creada exitosamente! Ahora podés iniciar sesión en el panel izquierdo.');

      // Limpia el formulario
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');

    } catch (error) {
      console.error("Error en registro:", error);
      setMessageType('error');

      // NUEVO: Lógica de errores inteligentes para leer la respuesta de Django
      // Si el email o el usuario ya existen, Django devuelve un objeto con el error.
      if (error.response && error.response.data) {
        if (error.response.data.email) {
          setMessage(error.response.data.email[0]); // Muestra: "Este correo electrónico ya está registrado."
        } else if (error.response.data.username) {
          setMessage('Este nombre de usuario ya está en uso. Elegí otro.');
        } else {
          setMessage('Hubo un error al crear la cuenta. Verifica tus datos.');
        }
      } else {
        setMessage('Error de conexión con el servidor.');
      }
    }
  };

  // FUNCIÓN: Cerrar Sesión (Logout)
  const handleLogout = () => {
    // Borra los datos del localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('username');

    // Resetea todos los estados
    setIsLoggedIn(false);
    setCurrentUser('');
    setLoginUsername('');
    setLoginPassword('');

    setMessageType('success');
    setMessage('Has cerrado sesión correctamente.');
  };

  // RENDERIZADO CONDICIONAL 1: Pantalla de Panel de Control (Dashboard) si está logueado
  if (isLoggedIn) {
    return (
      <div className="login-page-container">
        {message && (
          <div className={`auth-message ${messageType === 'success' ? 'msg-success' : 'msg-error'}`}>
            {message}
          </div>
        )}
        <div className="dashboard-content">
          <div className="dashboard-header">
            <div className="user-avatar">
              <UserIcon size={50} color="#fff" />
            </div>
            <h2>HOLA, {currentUser.toUpperCase()}!</h2>
            <p>Bienvenido a tu panel de control de Over Clothes.</p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Mis Pedidos</h3>
              <p>Todavía no has realizado ninguna compra.</p>
              <button className="btn-secondary" onClick={() => navigate('/')}>IR A LA TIENDA</button>
            </div>
            <div className="dashboard-card">
              <h3>Mis Datos</h3>
              <p>Usuario: {currentUser}</p>
              <button className="btn-secondary" disabled>EDITAR PERFIL</button>
            </div>
          </div>

          <button className="btn-logout" onClick={handleLogout}>
            <LogOut size={20} /> CERRAR SESIÓN
          </button>
        </div>
      </div>
    );
  }

  // RENDERIZADO PRINCIPAL 2: Pantalla Dividida (Login Izquierda / Registro Derecha)
  return (
    <div className="login-page-container">
      {/* Alerta flotante (Éxito o Error) */}
      {message && (
        <div className={`auth-message ${messageType === 'success' ? 'msg-success' : 'msg-error'}`}>
          {message}
        </div>
      )}

      <div className="login-content">
        
        {/* LADO IZQUIERDO: Inicio de sesión */}
        <div className="login-section">
          <h2>INICIAR SESIÓN</h2>
          <p>Bienvenido de nuevo a Over Clothes.</p>

          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <input
                type="text"
                placeholder="Nombre de usuario"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Contraseña"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary btn-full">
              INICIAR SESIÓN <ArrowRight size={20} />
            </button>
          </form>
        </div>

        {/* LÍNEA DIVISORIA (CSS) */}
        <div className="login-divider"></div>

        {/* LADO DERECHO: Registro de cuenta */}
        <div className="register-section">
          <h2>CREAR UNA CUENTA</h2>
          <p className="register-benefits">
            Únete al club y consigue acceso a productos exclusivos, ofertas y envíos gratuitos.
          </p>

          <form onSubmit={handleRegister} className="login-form">
            <div className="input-group">
              <input
                type="text"
                placeholder="Nombre de usuario (ej: alejo14)"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <input
                type="email"
                placeholder="Correo electrónico"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Contraseña"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-secondary btn-full">
              REGISTRARSE <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;