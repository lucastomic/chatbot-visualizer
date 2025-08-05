import React, { useState } from 'react';
import { Wrench, ChevronDown, ChevronUp, CheckCircle, XCircle } from 'lucide-react';

const ToolCallVisualization = ({ toolCall }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatToolArguments = (args) => {
    try {
      // Try to parse as JSON for better formatting
      if (typeof args === 'string' && args.includes('map[')) {
        // Handle Go map format
        return args.replace(/map\[([^\]]+)\]/g, (match, content) => {
          return '{\n' + content.split(' ').map(pair => '  ' + pair).join(',\n') + '\n}';
        });
      }
      return JSON.stringify(JSON.parse(args), null, 2);
    } catch {
      return args;
    }
  };

  const formatToolResult = (result) => {
    try {
      // Try to parse as JSON for better formatting
      if (typeof result === 'string' && result.startsWith('{')) {
        const parsed = JSON.parse(result);
        // Truncate large results
        const stringified = JSON.stringify(parsed, null, 2);
        if (stringified.length > 500) {
          return stringified.substring(0, 500) + '...';
        }
        return stringified;
      }
      return result;
    } catch {
      return result;
    }
  };

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <div className="bg-yellow-200 p-2 rounded-full">
            <Wrench className="w-5 h-5 text-yellow-700" />
          </div>
          
          <div className="flex-1">
            <h4 className="font-semibold text-lg flex items-center gap-2">
              {toolCall.toolName || 'Tool Execution'}
              {toolCall.sequenceNumber && (
                <span className="text-sm text-gray-500">#{toolCall.sequenceNumber}</span>
              )}
            </h4>
            
            {toolCall.toolSuccess !== undefined && (
              <div className="flex items-center gap-2 mt-1">
                {toolCall.toolSuccess ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600">Success</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-600">Failed</span>
                  </>
                )}
              </div>
            )}

            {toolCall.toolArguments && !isExpanded && (
              <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                Arguments: {toolCall.toolArguments}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="ml-4 p-1 rounded hover:bg-yellow-100 transition-colors"
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 pl-11">
          {toolCall.toolArguments && (
            <div className="mb-4">
              <h5 className="text-sm font-semibold text-gray-700 mb-2">Arguments:</h5>
              <pre className="bg-white p-3 rounded border border-yellow-200 text-xs overflow-x-auto">
                {formatToolArguments(toolCall.toolArguments)}
              </pre>
            </div>
          )}

          {toolCall.toolResult && (
            <div>
              <h5 className="text-sm font-semibold text-gray-700 mb-2">Result:</h5>
              <pre className="bg-white p-3 rounded border border-yellow-200 text-xs overflow-x-auto">
                {formatToolResult(toolCall.toolResult)}
              </pre>
            </div>
          )}

          {toolCall.content && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                View raw execution log
              </summary>
              <pre className="text-xs bg-gray-100 p-2 rounded mt-2 overflow-x-auto">
                {toolCall.content}
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
};

export default ToolCallVisualization;