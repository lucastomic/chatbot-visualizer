import React from 'react';
import { User, Bot } from 'lucide-react';

const MessageBubble = ({ message, role }) => {
  const isUser = role === 'user';
  const isAssistant = role === 'assistant';
  const isSystem = role === 'system';
  const isTool = role === 'tool';

  const getBubbleStyle = () => {
    if (isUser) return 'bg-blue-500 text-white ml-auto';
    if (isAssistant) return 'bg-gray-200 text-gray-800';
    if (isSystem) return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
    if (isTool) return 'bg-purple-100 text-purple-800 border border-purple-300';
    return 'bg-gray-100 text-gray-800';
  };

  const getIcon = () => {
    if (isUser) return <User className="w-5 h-5" />;
    if (isAssistant) return <Bot className="w-5 h-5" />;
    if (isSystem) return '⚙️';
    if (isTool) return '🔧';
    return '📄';
  };

  const getRoleLabel = () => {
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex items-start max-w-3xl ${isUser ? 'flex-row-reverse' : ''}`}>
        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
          isUser ? 'bg-blue-600 text-white ml-2' : 'bg-gray-300 text-gray-700 mr-2'
        }`}>
          {getIcon()}
        </div>
        
        <div>
          <div className={`text-xs text-gray-500 mb-1 ${isUser ? 'text-right' : ''}`}>
            {getRoleLabel()}
          </div>
          <div className={`rounded-lg px-4 py-2 ${getBubbleStyle()} max-w-xl`}>
            <p className="text-sm whitespace-pre-wrap break-words">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;