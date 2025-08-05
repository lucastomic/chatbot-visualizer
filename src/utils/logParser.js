export const parseLogFile = (logContent) => {
  const lines = logContent.split('\n');
  const events = [];
  let currentEvent = null;
  let lineBuffer = [];

  const eventTypes = {
    'INCOMING MESSAGE': 'incoming_message',
    'CHATBOT RESPONSE GENERATION START': 'response_start',
    'CHATBOT RESPONSE GENERATION COMPLETE': 'response_complete',
    'LLM REQUEST': 'llm_request',
    'LLM RESPONSE': 'llm_response',
    'TOOL EXECUTION': 'tool_execution',
    'RESPONSE MESSAGE': 'response_message',
    'TRAINING MODE RESPONSE CREATED': 'training_response',
    'TOOL EXECUTOR START': 'tool_start',
    'TOOL EXECUTOR RESULT': 'tool_result'
  };

  const parseTimestamp = (line) => {
    const match = line.match(/^(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})/);
    return match ? match[1] : null;
  };

  const parseEventType = (line) => {
    for (const [pattern, type] of Object.entries(eventTypes)) {
      if (line.includes(`=== ${pattern} ===`)) {
        return type;
      }
    }
    return null;
  };

  const parseMessage = (lines, startIndex) => {
    const messageLine = lines[startIndex];
    const match = messageLine.match(/Message #\d+ \[(\w+)\]: (.+)/);
    if (match) {
      return {
        role: match[1],
        content: match[2]
      };
    }
    return null;
  };


  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const timestamp = parseTimestamp(line);
    const eventType = parseEventType(line);

    if (eventType) {
      if (currentEvent && lineBuffer.length > 0) {
        currentEvent.content = lineBuffer.join('\n');
        events.push(currentEvent);
      }

      currentEvent = {
        lineNumber: lineNum,
        timestamp,
        type: eventType,
        rawLine: line
      };
      lineBuffer = [];

      // Extract additional info based on event type
      if (eventType === 'llm_request' || eventType === 'llm_response') {
        const match = line.match(/#(\d+)/);
        if (match) {
          currentEvent.sequenceNumber = parseInt(match[1]);
        }
      }

      if (eventType === 'tool_execution') {
        const match = line.match(/#(\d+)/);
        if (match) {
          currentEvent.sequenceNumber = parseInt(match[1]);
        }
      }
    } else if (currentEvent) {
      // Parse specific content based on current event type
      if (line.includes('Message #') && (currentEvent.type === 'llm_request' || currentEvent.type === 'llm_response')) {
        const message = parseMessage(lines, index);
        if (message) {
          if (!currentEvent.messages) currentEvent.messages = [];
          currentEvent.messages.push(message);
        }
      } else if (line.includes('Response Message:') && currentEvent.type === 'llm_response') {
        currentEvent.responseMessage = line.split('Response Message:')[1].trim();
      } else if (line.includes('Tool Name:') && currentEvent.type === 'tool_execution') {
        currentEvent.toolName = line.split('Tool Name:')[1].trim();
      } else if (line.includes('Tool Arguments:') && currentEvent.type === 'tool_execution') {
        currentEvent.toolArguments = line.split('Tool Arguments:')[1].trim();
      } else if (line.includes('Tool Success:') && currentEvent.type === 'tool_result') {
        currentEvent.toolSuccess = line.includes('true');
      } else if (line.includes('Lead ID:')) {
        currentEvent.leadId = line.split('Lead ID:')[1].trim();
      } else if (line.includes('Conversation ID:')) {
        currentEvent.conversationId = line.split('Conversation ID:')[1].trim();
      } else if (line.includes('Organization:')) {
        currentEvent.organization = line.split('Organization:')[1].trim();
      } else if (line.includes('Message:') && currentEvent.type === 'incoming_message') {
        currentEvent.userMessage = line.split('Message:')[1].trim();
      } else if (line.includes('Generated Response:') && currentEvent.type === 'training_response') {
        currentEvent.generatedResponse = lines.slice(index).find(l => l.trim()).trim();
      } else if (line.includes('Available Boats Count:') && currentEvent.type === 'response_start') {
        currentEvent.boatCount = parseInt(line.split('Available Boats Count:')[1].trim());
      } else if (line.includes('Conversation History Messages:') && currentEvent.type === 'response_start') {
        currentEvent.messageCount = parseInt(line.split('Conversation History Messages:')[1].trim());
      } else if (line.includes('Tool Result Content:') && currentEvent.type === 'tool_execution') {
        // Extract tool result content for better parsing
        const resultStart = index + 1;
        let resultContent = '';
        for (let i = resultStart; i < lines.length; i++) {
          if (lines[i].includes('===') || lines[i].includes('Tool Result Success:')) {
            break;
          }
          resultContent += lines[i] + '\n';
        }
        currentEvent.toolResult = resultContent.trim();
      } else if (line.includes('Response Tool Call:') && currentEvent.type === 'llm_response') {
        const toolCallStr = line.split('Response Tool Call:')[1].trim();
        if (toolCallStr !== 'None (final message)') {
          try {
            currentEvent.toolCall = JSON.parse(toolCallStr);
          } catch (e) {
            currentEvent.toolCall = toolCallStr;
          }
        }
      }

      lineBuffer.push(line);
    }
  });

  // Don't forget the last event
  if (currentEvent && lineBuffer.length > 0) {
    currentEvent.content = lineBuffer.join('\n');
    events.push(currentEvent);
  }

  return events;
};

export const groupEventsByConversation = (events) => {
  const conversations = [];
  let currentConversation = null;

  events.forEach(event => {
    if (event.type === 'incoming_message') {
      if (currentConversation) {
        conversations.push(currentConversation);
      }
      currentConversation = {
        startTime: event.timestamp,
        events: [event]
      };
    } else if (currentConversation) {
      currentConversation.events.push(event);
      if (event.type === 'response_complete' || event.type === 'training_response') {
        currentConversation.endTime = event.timestamp;
      }
    }
  });

  if (currentConversation) {
    conversations.push(currentConversation);
  }

  return conversations;
};