
import React, { useState } from 'react';
import { Friend, ChatMessage, User } from '../types';
import { LANGUAGES } from '../constants';

interface ChatProps {
  user: User;
  friend: Friend;
  onClose: () => void;
}

const ChatSystem: React.FC<ChatProps> = ({ user, friend, onClose }) => {
  const t = LANGUAGES[user.language];
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', senderId: friend.id, text: 'Ei! Como estão os estudos pro TOLC?', timestamp: new Date() },
  ]);
  const [inputText, setInputText] = useState('');

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: user.id,
      text: inputText,
      timestamp: new Date(),
    };
    setMessages([...messages, newMessage]);
    setInputText('');
    
    // Auto-reply mock
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: (Date.now()+1).toString(),
        senderId: friend.id,
        text: 'Ótima pergunta! Eu também tive dúvida nisso.',
        timestamp: new Date()
      }]);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 md:inset-auto md:right-8 md:bottom-8 md:w-96 h-full md:h-[600px] bg-white z-[110] shadow-2xl rounded-t-3xl md:rounded-3xl border border-slate-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between bg-slate-50 rounded-t-3xl">
        <div className="flex items-center gap-3">
          <img src={friend.avatar} className="w-10 h-10 rounded-full border-2 border-white" alt="" />
          <div>
            <p className="font-black text-slate-800 leading-none">{friend.name}</p>
            <p className="text-[10px] font-bold uppercase text-green-500 mt-1">{t.statusOnline}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-all">✕</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[80%] p-4 rounded-3xl font-medium text-sm
              ${msg.senderId === user.id ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'}
             shadow-sm`}>
              {msg.text}
              <p className={`text-[9px] mt-2 opacity-50 ${msg.senderId === user.id ? 'text-white' : 'text-slate-500'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-white rounded-b-3xl">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={t.typeMessage}
            className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button 
            onClick={handleSendMessage}
            className="bg-blue-500 text-white p-3 rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-100"
          >
            {t.send}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSystem;
