import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Hash } from 'lucide-react';
import ResponseGenerationCard from './ResponseGenerationCard';

const EventCard = ({ event }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Use specialized component for response_start events
  if (event.type === 'response_start') {
    return <ResponseGenerationCard event={event} />;
  }

  const getEventColor = (type) => {
    const colors = {
      'incoming_message': 'bg-blue-100 border-blue-300',
      'response_start': 'bg-green-100 border-green-300',
      'response_complete': 'bg-green-100 border-green-300',
      'llm_request': 'bg-purple-100 border-purple-300',
      'llm_response': 'bg-purple-100 border-purple-300',
      'tool_execution': 'bg-yellow-100 border-yellow-300',
      'tool_start': 'bg-yellow-100 border-yellow-300',
      'tool_result': 'bg-yellow-100 border-yellow-300',
      'response_message': 'bg-indigo-100 border-indigo-300',
      'training_response': 'bg-gray-100 border-gray-300'
    };
    return colors[type] || 'bg-gray-100 border-gray-300';
  };

  const getEventIcon = (type) => {
    const icons = {
      'incoming_message': '💬',
      'response_start': '🚀',
      'response_complete': '✅',
      'llm_request': '🤖',
      'llm_response': '🤖',
      'tool_execution': '🔧',
      'tool_start': '🔧',
      'tool_result': '📊',
      'response_message': '💌',
      'training_response': '🎓'
    };
    return icons[type] || '📄';
  };

  const getEventTitle = (type) => {
    const titles = {
      'incoming_message': 'Incoming Message',
      'response_start': 'Response Generation Start',
      'response_complete': 'Response Generation Complete',
      'llm_request': 'LLM Request',
      'llm_response': 'LLM Response',
      'tool_execution': 'Tool Execution',
      'tool_start': 'Tool Executor Start',
      'tool_result': 'Tool Executor Result',
      'response_message': 'Response Message',
      'training_response': 'Training Mode Response'
    };
    return titles[type] || 'Event';
  };

  return (
    <div className={`border-2 rounded-lg p-4 mb-4 transition-all duration-200 ${getEventColor(event.type)}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{getEventIcon(event.type)}</span>
            <h3 className="font-semibold text-lg">{getEventTitle(event.type)}</h3>
            {event.sequenceNumber && (
              <span className="flex items-center gap-1 text-sm text-gray-600">
                <Hash className="w-3 h-3" />
                {event.sequenceNumber}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {event.timestamp}
            </span>
            <span>Line {event.lineNumber}</span>
          </div>

          {/* Quick preview based on event type */}
          {event.type === 'incoming_message' && event.userMessage && (
            <p className="mt-2 text-gray-800">{event.userMessage}</p>
          )}
          
          {event.type === 'tool_execution' && event.toolName && (
            <p className="mt-2 text-gray-800">Tool: {event.toolName}</p>
          )}

          {event.responseMessage && (
            <p className="mt-2 text-gray-800 line-clamp-2">{event.responseMessage}</p>
          )}

          {event.messages && event.messages.length > 0 && (
            <div className="mt-2">
              <p className="text-sm text-gray-600">Messages: {event.messages.length}</p>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="ml-4 p-1 rounded hover:bg-gray-200 transition-colors"
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-300">
          {/* Additional details based on event type */}
          {event.conversationId && (
            <p className="text-sm mb-1"><strong>Conversation ID:</strong> {event.conversationId}</p>
          )}
          
          {event.leadId && (
            <p className="text-sm mb-1"><strong>Lead ID:</strong> {event.leadId}</p>
          )}

          {event.organization && (
            <p className="text-sm mb-1"><strong>Organization:</strong> {event.organization}</p>
          )}

          {event.toolArguments && (
            <div className="mb-2">
              <p className="text-sm font-semibold">Tool Arguments:</p>
              <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">{event.toolArguments}</pre>
            </div>
          )}

          {event.toolSuccess !== undefined && (
            <p className="text-sm mb-1">
              <strong>Tool Success:</strong> 
              <span className={`ml-2 ${event.toolSuccess ? 'text-green-600' : 'text-red-600'}`}>
                {event.toolSuccess ? 'Yes' : 'No'}
              </span>
            </p>
          )}

          {event.messages && event.messages.length > 0 && (
            <div className="mb-2">
              <p className="text-sm font-semibold mb-1">Messages:</p>
              {event.messages.map((msg, idx) => (
                <div key={idx} className="bg-white p-2 rounded mb-1">
                  <span className="text-xs font-medium text-gray-600">[{msg.role}]:</span>
                  <p className="text-sm mt-1">{msg.content}</p>
                </div>
              ))}
            </div>
          )}

          {event.generatedResponse && (
            <div className="mb-2">
              <p className="text-sm font-semibold">Generated Response:</p>
              <p className="text-sm bg-white p-2 rounded mt-1">{event.generatedResponse}</p>
            </div>
          )}

          {/* Raw content */}
          {event.content && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                View raw content
              </summary>
              <pre className="text-xs bg-gray-100 p-2 rounded mt-2 overflow-x-auto">
                {event.content}
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
};

export default EventCard;