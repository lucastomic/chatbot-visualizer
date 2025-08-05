import React, { useState } from 'react';
import { Wrench, CheckCircle, XCircle, ChevronDown, ChevronUp, ArrowRight, Play, Target } from 'lucide-react';
import StructuredDataViewer from './StructuredDataViewer';

const ToolExecutionFlow = ({ llmRequests, toolExecutions }) => {
  const [expandedTools, setExpandedTools] = useState(new Set());

  const toggleTool = (toolId) => {
    const newExpanded = new Set(expandedTools);
    if (newExpanded.has(toolId)) {
      newExpanded.delete(toolId);
    } else {
      newExpanded.add(toolId);
    }
    setExpandedTools(newExpanded);
  };

  // Match tool executions with their LLM requests
  const getToolFlow = () => {
    const flow = [];
    
    llmRequests.forEach((request, requestIndex) => {
      if (request.toolCalls && request.toolCalls.length > 0) {
        request.toolCalls.forEach((toolCall, toolIndex) => {
          // Find matching tool execution
          const execution = toolExecutions.find(exec => 
            exec.name === toolCall.name || exec.id === toolCall.id
          );
          
          flow.push({
            id: `${request.id}-${toolIndex}`,
            requestId: request.id,
            toolCall,
            execution,
            index: flow.length + 1
          });
        });
      }
    });
    
    return flow;
  };

  const toolFlow = getToolFlow();

  const formatArguments = (args) => {
    if (typeof args === 'string') {
      try {
        return JSON.stringify(JSON.parse(args), null, 2);
      } catch {
        return args;
      }
    }
    return JSON.stringify(args, null, 2);
  };

  if (toolFlow.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <Wrench className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p>No tool executions found in this event</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Play className="w-5 h-5 text-blue-600" />
        <h4 className="font-semibold text-lg">Tool Execution Flow</h4>
        <span className="text-sm text-gray-500">({toolFlow.length} execution{toolFlow.length !== 1 ? 's' : ''})</span>
      </div>

      {toolFlow.map((flow, index) => {
        const isExpanded = expandedTools.has(flow.id);
        const hasExecution = !!flow.execution;
        
        return (
          <div key={flow.id} className="relative">
            {/* Connection line to next tool */}
            {index < toolFlow.length - 1 && (
              <div className="absolute left-6 top-16 w-0.5 h-8 bg-gray-300 z-0"></div>
            )}
            
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden relative z-10">
              {/* Tool Header */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-b p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-yellow-200 p-2 rounded-full">
                      <Wrench className="w-5 h-5 text-yellow-700" />
                    </div>
                    <div>
                      <h5 className="font-semibold text-lg flex items-center gap-2">
                        {flow.toolCall.name}
                        <span className="text-sm text-gray-500">#{flow.index}</span>
                      </h5>
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <span>From LLM Request #{flow.requestId}</span>
                        <ArrowRight className="w-3 h-3" />
                        <span className="flex items-center gap-1">
                          {hasExecution ? (
                            flow.execution.success ? (
                              <>
                                <CheckCircle className="w-3 h-3 text-green-600" />
                                <span className="text-green-600">Executed Successfully</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3 text-red-600" />
                                <span className="text-red-600">Execution Failed</span>
                              </>
                            )
                          ) : (
                            <span className="text-gray-500">No execution data</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => toggleTool(flow.id)}
                    className="p-1 rounded hover:bg-yellow-100 transition-colors"
                  >
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Tool Content */}
              <div className="p-4">
                {/* Quick Summary */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">Tool ID</span>
                    </div>
                    <p className="text-xs font-mono text-gray-700">{flow.toolCall.id}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium">Status</span>
                    </div>
                    <p className="text-sm font-semibold">
                      {hasExecution ? (flow.execution.success ? 'Success' : 'Failed') : 'Unknown'}
                    </p>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-4 border-t pt-4">
                    {/* Tool Arguments */}
                    <div>
                      <h6 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Play className="w-4 h-4" />
                        Arguments
                      </h6>
                      <div className="bg-gray-50 border rounded-lg p-3">
                        <pre className="text-xs overflow-x-auto">
                          {formatArguments(flow.toolCall.args)}
                        </pre>
                      </div>
                    </div>

                    {/* Execution Details */}
                    {hasExecution && flow.execution.arguments && (
                      <div>
                        <h6 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <Wrench className="w-4 h-4" />
                          Execution Arguments
                        </h6>
                        <div className="bg-gray-50 border rounded-lg p-3">
                          <pre className="text-xs overflow-x-auto">
                            {flow.execution.arguments}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Tool Results */}
                    {hasExecution && flow.execution.result && (
                      <div>
                        <h6 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                          <Target className="w-4 h-4" />
                          Execution Result
                        </h6>
                        <StructuredDataViewer 
                          data={flow.execution.result} 
                          toolName={flow.toolCall.name}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 mt-6">
        <h6 className="font-semibold text-blue-800 mb-2">Execution Summary</h6>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{toolFlow.length}</p>
            <p className="text-gray-600">Total Tools</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {toolFlow.filter(f => f.execution?.success).length}
            </p>
            <p className="text-gray-600">Successful</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {toolFlow.filter(f => f.execution && !f.execution.success).length}
            </p>
            <p className="text-gray-600">Failed</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolExecutionFlow;