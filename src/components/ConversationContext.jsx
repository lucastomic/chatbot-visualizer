import React from 'react';
import { Hash, User, Anchor, MessageCircle, Info } from 'lucide-react';

const ConversationContext = ({ data }) => {
  const contextItems = [
    {
      icon: Hash,
      label: 'Conversation ID',
      value: data.conversationId,
      color: 'blue'
    },
    {
      icon: User,
      label: 'Lead ID',
      value: data.leadId && data.leadId !== '<nil>' ? data.leadId : 'Not Set',
      color: 'purple'
    },
    {
      icon: Anchor,
      label: 'Available Boats',
      value: data.boatCount,
      color: 'green'
    },
    {
      icon: MessageCircle,
      label: 'History Messages',
      value: data.messageCount,
      color: 'yellow'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-700 border-blue-200',
      purple: 'bg-purple-50 text-purple-700 border-purple-200',
      green: 'bg-green-50 text-green-700 border-green-200',
      yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="bg-white bg-opacity-60 rounded-lg p-4 border border-gray-200">
      <div className="flex items-center gap-2 mb-3">
        <Info className="w-4 h-4 text-gray-600" />
        <h6 className="font-semibold text-gray-800">Conversation Context</h6>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {contextItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className={`border rounded-lg p-3 text-center ${getColorClasses(item.color)}`}
            >
              <div className="flex items-center justify-center mb-2">
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium mb-1">{item.label}</p>
              <p className="text-xs font-semibold">
                {item.value !== null && item.value !== undefined ? item.value : 'N/A'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ConversationContext;