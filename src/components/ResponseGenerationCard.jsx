import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Hash, Users, Database, MessageCircle, Zap } from 'lucide-react';
import MessageThread from './MessageThread';
import ToolExecutionFlow from './ToolExecutionFlow';
import ConversationContext from './ConversationContext';

const ResponseGenerationCard = ({ event }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Parse the event content to extract structured information
  const parseEventContent = (content) => {
    const lines = content.split('\n');
    const parsed = {
      conversationId: null,
      leadId: null,
      messageCount: 0,
      boatCount: 0,
      llmRequests: [],
      toolExecutions: [],
      context: {}
    };

    let currentSection = null;
    let currentLLMRequest = null;
    let currentToolExecution = null;

    lines.forEach(line => {
      // Extract basic info
      if (line.includes('Conversation ID:')) {
        parsed.conversationId = line.split('Conversation ID:')[1].trim();
      } else if (line.includes('Lead ID:')) {
        parsed.leadId = line.split('Lead ID:')[1].trim();
      } else if (line.includes('Conversation History Messages:')) {
        parsed.messageCount = parseInt(line.split('Conversation History Messages:')[1].trim());
      } else if (line.includes('Available Boats Count:')) {
        parsed.boatCount = parseInt(line.split('Available Boats Count:')[1].trim());
      }
      
      // Detect sections
      if (line.includes('=== LLM REQUEST')) {
        const match = line.match(/#(\d+)/);
        currentLLMRequest = {
          id: match ? parseInt(match[1]) : 1,
          systemPromptLength: 0,
          systemPromptPreview: '',
          messages: [],
          toolCalls: []
        };
        currentSection = 'llm_request';
        parsed.llmRequests.push(currentLLMRequest);
      } else if (line.includes('=== LLM RESPONSE')) {
        const match = line.match(/#(\d+)/);
        const responseId = match ? parseInt(match[1]) : 1;
        const llmRequest = parsed.llmRequests.find(req => req.id === responseId);
        if (llmRequest) {
          currentLLMRequest = llmRequest;
        }
        currentSection = 'llm_response';
      } else if (line.includes('=== TOOL EXECUTION')) {
        const match = line.match(/#(\d+)/);
        currentToolExecution = {
          id: match ? parseInt(match[1]) : 1,
          name: '',
          arguments: '',
          success: false,
          result: ''
        };
        currentSection = 'tool_execution';
        parsed.toolExecutions.push(currentToolExecution);
      }

      // Parse content based on current section
      if (currentSection === 'llm_request' && currentLLMRequest) {
        if (line.includes('System Prompt Length:')) {
          currentLLMRequest.systemPromptLength = parseInt(line.split('System Prompt Length:')[1].replace('characters', '').trim());
        } else if (line.includes('System Prompt (first 500 chars):')) {
          const nextLineIndex = lines.indexOf(line) + 1;
          if (nextLineIndex < lines.length) {
            currentLLMRequest.systemPromptPreview = lines[nextLineIndex];
          }
        } else if (line.includes('Message #')) {
          const match = line.match(/Message #\d+ \[(\w+)\]: (.+)/);
          if (match) {
            currentLLMRequest.messages.push({
              role: match[1],
              content: match[2]
            });
          }
        }
      } else if (currentSection === 'llm_response' && currentLLMRequest) {
        if (line.includes('Response Message:')) {
          currentLLMRequest.responseMessage = line.split('Response Message:')[1].trim();
        } else if (line.includes('Response Tool Call:')) {
          try {
            const toolCallStr = line.split('Response Tool Call:')[1].trim();
            if (toolCallStr !== 'None (final message)') {
              const toolCall = JSON.parse(toolCallStr);
              currentLLMRequest.toolCalls.push(toolCall);
            }
          } catch (e) {
            // Handle parsing errors gracefully
          }
        }
      } else if (currentSection === 'tool_execution' && currentToolExecution) {
        if (line.includes('Tool Name:')) {
          currentToolExecution.name = line.split('Tool Name:')[1].trim();
        } else if (line.includes('Tool Arguments:')) {
          currentToolExecution.arguments = line.split('Tool Arguments:')[1].trim();
        } else if (line.includes('Tool Success:')) {
          currentToolExecution.success = line.includes('true');
        } else if (line.includes('Tool Result Content:')) {
          const resultStart = lines.indexOf(line) + 1;
          currentToolExecution.result = lines.slice(resultStart).join('\n');
        }
      }
    });

    return parsed;
  };

  const parsedData = parseEventContent(event.content || '');

  const getTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-4">
            <ConversationContext data={parsedData} />
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <MessageCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium">Messages</span>
                </div>
                <p className="text-xl font-semibold">{parsedData.messageCount}</p>
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Database className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-medium">Available Boats</span>
                </div>
                <p className="text-xl font-semibold">{parsedData.boatCount}</p>
              </div>
            </div>
          </div>
        );
      case 'messages':
        return <MessageThread llmRequests={parsedData.llmRequests} />;
      case 'tools':
        return <ToolExecutionFlow 
          llmRequests={parsedData.llmRequests} 
          toolExecutions={parsedData.toolExecutions} 
        />;
      default:
        return null;
    }
  };

  return (
    <div className="border-2 rounded-lg p-4 mb-4 transition-all bg-gradient-to-r from-green-50 to-blue-50 border-green-300">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-200 p-2 rounded-full">
              <Zap className="w-6 h-6 text-green-700" />
            </div>
            <div>
              <h3 className="font-bold text-xl text-gray-900">Response Generation Started</h3>
              <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {event.timestamp}
                </span>
                <span>Line {event.lineNumber}</span>
                {parsedData.conversationId && (
                  <span className="flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    Conv: {parsedData.conversationId}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Summary */}
          <div className="bg-white bg-opacity-60 rounded-lg p-3 mb-3">
            <div className="flex items-center gap-6 text-sm">
              <span className="flex items-center gap-1">
                <MessageCircle className="w-4 h-4 text-blue-600" />
                {parsedData.llmRequests.length} LLM Request{parsedData.llmRequests.length !== 1 ? 's' : ''}
              </span>
              <span className="flex items-center gap-1">
                <Zap className="w-4 h-4 text-yellow-600" />
                {parsedData.toolExecutions.length} Tool Call{parsedData.toolExecutions.length !== 1 ? 's' : ''}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4 text-purple-600" />
                {parsedData.messageCount} Message{parsedData.messageCount !== 1 ? 's' : ''} in History
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="ml-4 p-2 rounded-lg hover:bg-white hover:bg-opacity-50 transition-colors"
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-6 pt-4 border-t border-green-200">
          {/* Tab Navigation */}
          <div className="flex gap-1 mb-4 bg-white bg-opacity-50 rounded-lg p-1">
            {[
              { id: 'overview', label: 'Overview', icon: Database },
              { id: 'messages', label: 'Messages', icon: MessageCircle },
              { id: 'tools', label: 'Tool Calls', icon: Zap }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white text-green-700 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-white hover:bg-opacity-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="bg-white bg-opacity-50 rounded-lg p-4">
            {getTabContent()}
          </div>

          {/* Raw Content Toggle */}
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 font-medium">
              View raw event content
            </summary>
            <pre className="text-xs bg-gray-100 p-3 rounded-lg mt-2 overflow-x-auto border">
              {event.content}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};

export default ResponseGenerationCard;