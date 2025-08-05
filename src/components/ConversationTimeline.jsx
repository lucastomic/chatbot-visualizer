import React, { useState } from 'react';
import EventCard from './EventCard';
import { Activity, MessageSquare, Bot, Wrench } from 'lucide-react';

const ConversationTimeline = ({ conversations }) => {
  const [selectedConversation, setSelectedConversation] = useState(0);
  const [filterTypes, setFilterTypes] = useState({
    incoming_message: true,
    response_start: true,
    response_complete: true,
    llm_request: true,
    llm_response: true,
    tool_execution: true,
    tool_start: true,
    tool_result: true,
    response_message: true,
    training_response: true
  });

  const toggleFilter = (type) => {
    setFilterTypes(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const getFilteredEvents = () => {
    if (!conversations[selectedConversation]) return [];
    return conversations[selectedConversation].events.filter(
      event => filterTypes[event.type]
    );
  };

  const getEventStats = () => {
    if (!conversations[selectedConversation]) return {};
    const events = conversations[selectedConversation].events;
    const stats = {
      totalEvents: events.length,
      messages: events.filter(e => e.type === 'incoming_message').length,
      llmCalls: events.filter(e => e.type === 'llm_request').length,
      toolCalls: events.filter(e => e.type === 'tool_execution').length
    };
    return stats;
  };

  if (!conversations || conversations.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>No conversations found in the log file.</p>
      </div>
    );
  }

  const stats = getEventStats();
  const filteredEvents = getFilteredEvents();

  return (
    <div className="flex flex-col h-full">
      {/* Header with conversation selector */}
      <div className="bg-white shadow-sm border-b p-4 mb-4">
        <h2 className="text-2xl font-bold mb-4">Conversation Timeline</h2>
        
        {/* Conversation selector */}
        {conversations.length > 1 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Conversation
            </label>
            <select
              value={selectedConversation}
              onChange={(e) => setSelectedConversation(Number(e.target.value))}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              {conversations.map((conv, idx) => (
                <option key={idx} value={idx}>
                  Conversation {idx + 1} - {conv.startTime}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-gray-600" />
              <span className="text-sm text-gray-600">Total Events</span>
            </div>
            <p className="text-2xl font-semibold mt-1">{stats.totalEvents}</p>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Messages</span>
            </div>
            <p className="text-2xl font-semibold mt-1">{stats.messages}</p>
          </div>
          <div className="bg-purple-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600">LLM Calls</span>
            </div>
            <p className="text-2xl font-semibold mt-1">{stats.llmCalls}</p>
          </div>
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-yellow-600" />
              <span className="text-sm text-gray-600">Tool Calls</span>
            </div>
            <p className="text-2xl font-semibold mt-1">{stats.toolCalls}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Filter Events</h3>
          <div className="flex flex-wrap gap-2">
            {Object.keys(filterTypes).map(type => (
              <button
                key={type}
                onClick={() => toggleFilter(type)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filterTypes[type]
                    ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {type.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-4">
        {filteredEvents.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No events match the current filters.
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>
            
            {/* Events */}
            {filteredEvents.map((event, idx) => (
              <div key={idx} className="relative flex items-start mb-4">
                {/* Timeline dot */}
                <div className="absolute left-7 w-3 h-3 bg-white border-2 border-gray-400 rounded-full z-10"></div>
                
                {/* Event card */}
                <div className="ml-16 flex-1">
                  <EventCard event={event} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationTimeline;