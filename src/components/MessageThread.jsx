import React, { useState } from 'react';
import { User, Bot, Settings, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';

const MessageThread = ({ llmRequests }) => {
  const [expandedRequests, setExpandedRequests] = useState(new Set());

  const toggleRequest = (requestId) => {
    const newExpanded = new Set(expandedRequests);
    if (newExpanded.has(requestId)) {
      newExpanded.delete(requestId);
    } else {
      newExpanded.add(requestId);
    }
    setExpandedRequests(newExpanded);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'user':
        return <User className="w-4 h-4" />;
      case 'assistant':
        return <Bot className="w-4 h-4" />;
      case 'system':
        return <Settings className="w-4 h-4" />;
      case 'tool':
        return <MessageSquare className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'user':
        return 'bg-blue-500 text-white';
      case 'assistant':
        return 'bg-gray-200 text-gray-800';
      case 'system':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
      case 'tool':
        return 'bg-purple-100 text-purple-800 border border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatToolCall = (toolCall) => {
    return {
      name: toolCall.name,
      arguments: toolCall.args ? JSON.stringify(toolCall.args, null, 2) : '',
      id: toolCall.id
    };
  };

  if (!llmRequests || llmRequests.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p>No messages found in this event</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {llmRequests.map((request, requestIndex) => (
        <div key={request.id || requestIndex} className="border rounded-lg overflow-hidden">
          {/* LLM Request Header */}
          <div className="bg-purple-50 border-b p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-purple-200 p-2 rounded-full">
                  <Bot className="w-5 h-5 text-purple-700" />
                </div>
                <div>
                  <h4 className="font-semibold text-lg">LLM Request #{request.id}</h4>
                  {request.systemPromptLength > 0 && (
                    <p className="text-sm text-gray-600">
                      System prompt: {request.systemPromptLength.toLocaleString()} characters
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => toggleRequest(request.id)}
                className="p-1 rounded hover:bg-purple-100 transition-colors"
              >
                {expandedRequests.has(request.id) ? 
                  <ChevronUp className="w-5 h-5" /> : 
                  <ChevronDown className="w-5 h-5" />
                }
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="p-4 space-y-4">
            {/* System Prompt Preview */}
            {request.systemPromptPreview && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Settings className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-800">System Prompt Preview</span>
                </div>
                <p className="text-sm text-gray-700 italic">
                  "{request.systemPromptPreview.substring(0, 200)}..."
                </p>
              </div>
            )}

            {/* Conversation Messages */}
            {request.messages && request.messages.map((message, msgIndex) => (
              <div
                key={msgIndex}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
              >
                <div className={`flex items-start max-w-3xl ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                    message.role === 'user' ? 'bg-blue-600 text-white ml-2' : 'bg-gray-300 text-gray-700 mr-2'
                  }`}>
                    {getRoleIcon(message.role)}
                  </div>
                  
                  <div>
                    <div className={`text-xs text-gray-500 mb-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                      {message.role.charAt(0).toUpperCase() + message.role.slice(1)}
                    </div>
                    <div className={`rounded-lg px-4 py-2 ${getRoleColor(message.role)} max-w-xl`}>
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Tool Calls */}
            {request.toolCalls && request.toolCalls.length > 0 && (
              <div className="border-t pt-4">
                <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Tool Calls Generated
                </h5>
                <div className="space-y-3">
                  {request.toolCalls.map((toolCall, toolIndex) => {
                    const formatted = formatToolCall(toolCall);
                    return (
                      <div key={toolIndex} className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="bg-purple-200 p-1 rounded">
                            <MessageSquare className="w-3 h-3 text-purple-700" />
                          </div>
                          <span className="font-medium text-purple-800">{formatted.name}</span>
                          <span className="text-xs text-gray-500">ID: {formatted.id}</span>
                        </div>
                        {formatted.arguments && (
                          <details className="mt-2">
                            <summary className="cursor-pointer text-xs text-gray-600 hover:text-gray-800">
                              View arguments
                            </summary>
                            <pre className="text-xs bg-white p-2 rounded mt-1 overflow-x-auto border">
                              {formatted.arguments}
                            </pre>
                          </details>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Response Message */}
            {request.responseMessage && (
              <div className="border-t pt-4">
                <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  Generated Response
                </h5>
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">
                    {request.responseMessage}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MessageThread;