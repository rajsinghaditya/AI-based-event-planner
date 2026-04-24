import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi there! I am your EventCraft AI assistant. How can I help you plan your perfect event today?' }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = () => {
    if (!inputMsg.trim()) return;
    
    // User message
    const newMsg = { sender: 'user', text: inputMsg };
    setMessages(prev => [...prev, newMsg]);
    setInputMsg('');
    setIsTyping(true);

    // Mock AI Response
    setTimeout(() => {
      let botReply = 'I can help you build custom tasks, find the perfect vendors, or manage your budget for this event! What specific area are you stuck on?';
      
      const lowerInput = newMsg.text.toLowerCase();
      if (lowerInput.includes('venue') || lowerInput.includes('location')) {
        botReply = 'Finding a venue is crucial! You can navigate to the "Vendors" tab and filter by "Venue" to see options fitting your budget. I recommend Grand Hyatt for premium events!';
      } else if (lowerInput.includes('budget') || lowerInput.includes('money')) {
        botReply = 'The Budget Tracker helps you ensure you don\'t overspend. Try logging a new expense and I will calculate the remaining allocations for you.';
      } else if (lowerInput.includes('hi') || lowerInput.includes('hello')) {
        botReply = 'Hello! Ready to plan an amazing event?';
      }

      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
      setIsTyping(false);
    }, 1200);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  return (
    <>
      <div style={{ position: 'fixed', bottom: '160px', right: '20px', zIndex: 3000 }}>
        {!isOpen && (
          <button 
            onClick={() => setIsOpen(true)}
            style={{ 
              width: '56px', height: '56px', borderRadius: '50%', 
              backgroundColor: 'var(--primary-navy)', color: 'var(--dark-text)', 
              boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center' 
            }}
          >
            <MessageCircle size={28} />
          </button>
        )}
      </div>

      {isOpen && (
        <div style={{ 
          position: 'fixed', bottom: '90px', right: '20px', width: '320px', height: '400px', 
          backgroundColor: 'var(--white)', borderRadius: '16px', boxShadow: 'var(--shadow-lg)', 
          display: 'flex', flexDirection: 'column', zIndex: 3000, border: '1px solid var(--border-color)', overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{ backgroundColor: 'var(--primary-navy)', color: 'var(--dark-text)', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={20} />
              <span style={{ fontWeight: 600 }}>EventCraft AI</span>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ color: 'var(--dark-text)' }}>
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{ flex: 1, padding: '16px', overflowY: 'auto', backgroundColor: '#0B1120' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', marginBottom: '12px' }}>
                <div style={{ 
                  maxWidth: '80%', padding: '10px 14px', borderRadius: '12px', fontSize: '13px', lineHeight: '1.4',
                  backgroundColor: msg.sender === 'user' ? 'var(--primary-navy)' : 'var(--white)',
                  color: 'var(--dark-text)',
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  borderBottomRightRadius: msg.sender === 'user' ? '4px' : '12px',
                  borderBottomLeftRadius: msg.sender === 'bot' ? '4px' : '12px'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '12px' }}>
                 <div style={{ backgroundColor: 'var(--white)', padding: '10px 14px', borderRadius: '12px', border: '1px solid var(--border-color)', borderBottomLeftRadius: '4px' }}>
                   <span style={{ color: 'var(--light-text)', fontSize: '12px' }}>AI is typing...</span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px', backgroundColor: 'var(--white)' }}>
            <input 
              type="text" 
              placeholder="Ask me anything..." 
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyPress={handleKeyPress}
              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', outline: 'none', fontSize: '13px', background: 'transparent', color: 'var(--dark-text)' }}
            />
            <button 
              onClick={handleSend}
              style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--gold-accent)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
