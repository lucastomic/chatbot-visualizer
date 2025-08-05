import React, { useState, useCallback } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import ConversationTimeline from './components/ConversationTimeline';
import { parseLogFile, groupEventsByConversation } from './utils/logParser';
import './App.css';

function App() {
  const [logContent, setLogContent] = useState('');
  const [conversations, setConversations] = useState([]);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const processLogFile = (content) => {
    try {
      const events = parseLogFile(content);
      const groupedConversations = groupEventsByConversation(events);
      setConversations(groupedConversations);
      setLogContent(content);
      setError('');
    } catch (err) {
      setError('Error parsing log file: ' + err.message);
      console.error('Parse error:', err);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        processLogFile(e.target.result);
      };
      reader.onerror = () => {
        setError('Error reading file');
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        processLogFile(e.target.result);
      };
      reader.onerror = () => {
        setError('Error reading file');
      };
      reader.readAsText(file);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  // Load sample data
  const loadSampleData = async () => {
    try {
      const response = await fetch('/chatbot_interactions.log');
      const text = await response.text();
      processLogFile(text);
    } catch (err) {
      setError('Could not load sample data. Please upload a log file.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">Chatbot Conversation Visualizer</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {!logContent ? (
          <div
            className={`bg-white rounded-lg shadow-md p-8 ${
              isDragging ? 'border-4 border-dashed border-indigo-400' : 'border-2 border-dashed border-gray-300'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="text-center">
              <Upload className={`mx-auto h-12 w-12 ${isDragging ? 'text-indigo-600' : 'text-gray-400'}`} />
              <h3 className="mt-2 text-lg font-medium text-gray-900">Upload a log file</h3>
              <p className="mt-1 text-sm text-gray-500">
                Drag and drop your chatbot_interactions.log file here, or click to browse
              </p>
              <div className="mt-6">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    Select File
                  </span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    accept=".log,.txt"
                    onChange={handleFileSelect}
                  />
                </label>
              </div>
              <button
                onClick={loadSampleData}
                className="mt-3 text-sm text-indigo-600 hover:text-indigo-500"
              >
                Or load sample data
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md h-[calc(100vh-200px)] overflow-hidden">
            <ConversationTimeline conversations={conversations} />
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border-l-4 border-red-400 p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;