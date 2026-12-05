import { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const chatContainerRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const newMessageId = Date.now().toString();
    const userMessage = {
      id: newMessageId,
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // TODO: Replace with actual API call to your local model
    // For now, simulate a response after 1 second
    setTimeout(() => {
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `This is a demo response. Connect this to your local model API!\n\nYour message: "${userMessage.content}"\n\nRemember, you're running a local 9B parameter model - perfect for experimenting!`,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-header">Chat History</div>
        <div className="chat-history">
          {messages.length === 0 ? (
            <div style={{ padding: '20px', color: '#888', fontSize: '13px' }}>
              No chat history yet. Start chatting!
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`history-item ${selectedChatId === msg.id ? 'active' : ''}`}
                onClick={() => setSelectedChatId(msg.id)}
              >
                {msg.content.substring(0, 50)}...
              </div>
            ))
          )}
        </div>
      </div>

      <div className="main-content">
        <button className="settings-button" onClick={() => alert('Settings coming soon!')}>
          ⚙ Settings
        </button>

        <div ref={chatContainerRef} className="chat-container">
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', color: '#888', padding: '40px' }}>
              <h3>Welcome to Local Chat Assistant</h3>
              <p style={{ fontSize: '14px', marginTop: '10px' }}>
                Start a conversation with your local AI model!
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="message-content">
                {/* TODO: Use marked for markdown rendering */}
                {msg.content.replace(/\n/g, '<br>')}
              </div>
              <div className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="message assistant">
              <div className="message-content">
                Thinking<span className="loading-dots"></span>
              </div>
            </div>
          )}
        </div>

        <div className="input-container">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            disabled={isLoading}
          />
          <button onClick={handleSendMessage} disabled={isLoading}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
