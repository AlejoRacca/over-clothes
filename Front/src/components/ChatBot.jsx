import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import './ChatBot.css';

// ==========================================
// COMPONENTE: ChatBot (Asistente Virtual)
// ==========================================
// Es un pequeño chat flotante que permite al usuario buscar productos usando lenguaje natural.
// Utiliza expresiones regulares (Regex) para interpretar lo que el usuario escribe y filtra
// el array global de productos.

const WELCOME_MSG = {
  sender: 'bot',
  text: '¡Hola! 👋 Soy el asistente de **Over Clothes**. Puedo ayudarte a encontrar productos por nombre, categoría, género o precio. ¡Preguntame lo que necesites!',
};

// Sugerencias iniciales para que el usuario sepa qué preguntar
const SUGGESTIONS = [
  '¿Qué remeras tenés?',
  'Mostrame camperas',
  'Productos para mujer',
  'Algo barato',
];

// ── ELIMINADA LÓGICA LOCAL DE REGEX (Ahora la IA de Gemini hace el trabajo) ──

import axios from 'axios';

// Función auxiliar para convertir Markdown básico (**negrita**) a HTML
function formatText(text) {
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================
const ChatBot = ({ products = [], setFilters }) => {
  const [isOpen, setIsOpen] = useState(false); // Visibilidad de la ventana
  const [messages, setMessages] = useState([WELCOME_MSG]); // Historial de chat
  const [input, setInput] = useState(''); // Lo que escribe el usuario
  const [isTyping, setIsTyping] = useState(false); // Animación de "escribiendo..."
  const messagesEndRef = useRef(null);

  // Auto-scroll hacia abajo cada vez que hay un mensaje nuevo
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // FUNCIÓN: Enviar mensaje al backend (Gemini AI)
  const handleSend = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;

    // Agrega el mensaje del usuario al historial
    setMessages(prev => [...prev, { sender: 'user', text: msg }]);
    setInput('');
    setIsTyping(true); // Muestra la animación del bot

    try {
      // LLAMADA A GEMINI VÍA DJANGO — La IA conoce todo el catálogo real
      const response = await axios.post('http://127.0.0.1:8000/api/v1/chat/', {
        message: msg
      });
      
      const data = response.data;
      
      // Agrega la respuesta amigable de Gemini al chat
      setMessages(prev => [...prev, { sender: 'bot', text: data.message }]);
      
      // Si Gemini devolvió IDs de productos, filtramos la tienda para mostrar SOLO esos
      if (setFilters && data.product_ids && data.product_ids.length > 0) {
        setFilters(prev => ({
          ...prev,
          category: 'todo',
          gender: 'todos',
          search: '',
          matchedIds: data.product_ids  // Nuevo: IDs exactos devueltos por la IA
        }));
      }
      
    } catch (error) {
      console.error("Error hablando con la IA:", error);
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: '¡Uy! Tuve un problema de conexión con mi cerebro artificial. 🧠❌ ¿Me repetís?' 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <>
      {/* BOTÓN FLOTANTE (Abajo a la derecha) */}
      <button
        className={`chatbot-fab ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Abrir chat de ayuda"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* VENTANA DEL CHAT */}
      {isOpen && (
        <div className="chatbot-window">
          {/* CABECERA */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <Bot size={22} />
              <div>
                <h4>Over Bot</h4>
                <span>En línea</span>
              </div>
            </div>
            <button className="chatbot-close" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* ÁREA DE MENSAJES (Scrollable) */}
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot-msg ${msg.sender}`}>
                <div className="msg-avatar">
                  {msg.sender === 'bot' ? <Bot size={16} /> : <User size={16} />}
                </div>
                {/* Ojo: usamos dangerouslySetInnerHTML para renderizar el <strong> del Markdown */}
                <div
                  className="msg-bubble"
                  dangerouslySetInnerHTML={{ __html: formatText(msg.text) }}
                />
              </div>
            ))}
            
            {/* Animación "Escribiendo..." */}
            {isTyping && (
              <div className="chatbot-msg bot">
                <div className="msg-avatar"><Bot size={16} /></div>
                <div className="msg-bubble typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            {/* Ancla para el auto-scroll */}
            <div ref={messagesEndRef} />
          </div>

          {/* BOTONES DE SUGERENCIA (Solo se muestran si el chat está recién abierto) */}
          {messages.length <= 1 && (
            <div className="chatbot-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} onClick={() => handleSend(s)}>{s}</button>
              ))}
            </div>
          )}

          {/* INPUT (Donde escribe el usuario) */}
          <div className="chatbot-input">
            <input
              type="text"
              placeholder="Escribí tu consulta..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button onClick={() => handleSend()} disabled={!input.trim()}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
