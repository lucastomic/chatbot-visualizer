import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Anchor, MapPin, Users, DollarSign, Calendar, Info, Database } from 'lucide-react';

const StructuredDataViewer = ({ data, toolName }) => {
  const [viewMode, setViewMode] = useState('structured');
  const [expandedSections, setExpandedSections] = useState(new Set(['boats']));

  const toggleSection = (section) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const parseToolResult = (data) => {
    try {
      if (typeof data === 'string') {
        return JSON.parse(data);
      }
      return data;
    } catch {
      return null;
    }
  };

  const parsed = parseToolResult(data);

  const renderBoatSearchResults = (results) => {
    if (!results || !results.exact_matches) return null;

    return (
      <div className="space-y-4">
        {/* Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{results.total_boats_found || 0}</p>
              <p className="text-gray-600">Boats Found</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{results.exact_matches?.length || 0}</p>
              <p className="text-gray-600">Exact Matches</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{results.alternative_matches?.length || 0}</p>
              <p className="text-gray-600">Alternatives</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{results.lead_id || 'N/A'}</p>
              <p className="text-gray-600">Lead ID</p>
            </div>
          </div>
        </div>

        {/* Boats */}
        {results.exact_matches && results.exact_matches.length > 0 && (
          <div>
            <button
              onClick={() => toggleSection('boats')}
              className="flex items-center justify-between w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Anchor className="w-5 h-5 text-blue-600" />
                <span className="font-semibold">Available Boats ({results.exact_matches.length})</span>
              </div>
              {expandedSections.has('boats') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>

            {expandedSections.has('boats') && (
              <div className="mt-3 space-y-3">
                {results.exact_matches.map((boat, index) => (
                  <div key={boat.boat_id || index} className="bg-white border rounded-lg p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-semibold text-lg text-gray-900">
                          {boat.boat_name || 'Unnamed Boat'}
                        </h5>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <Anchor className="w-3 h-3" />
                            ID: {boat.boat_id}
                          </span>
                          {boat.boat_type && (
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                              {boat.boat_type}
                            </span>
                          )}
                        </div>
                      </div>
                      {boat.capacity > 0 && (
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span className="text-sm">Max {boat.capacity}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Location & Availability */}
                      <div>
                        {boat.city && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                            <MapPin className="w-3 h-3" />
                            <span>{boat.city}</span>
                          </div>
                        )}
                        {boat.available_from && boat.available_to && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                            <Calendar className="w-3 h-3" />
                            <span>{boat.available_from} to {boat.available_to}</span>
                          </div>
                        )}
                      </div>

                      {/* Pricing */}
                      <div>
                        {(boat.price_per_day > 0 || boat.price_per_hour > 0) && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                            <DollarSign className="w-3 h-3" />
                            <span>
                              {boat.price_per_day > 0 && `${boat.price_per_day} ${boat.currency || 'EUR'}/day`}
                              {boat.price_per_hour > 0 && `${boat.price_per_hour} ${boat.currency || 'EUR'}/hour`}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Extras */}
                    {boat.available_extras && boat.available_extras.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Available Extras</h6>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {boat.available_extras.map((extra, extraIndex) => (
                            <div key={extra.id || extraIndex} className="bg-gray-50 rounded p-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">{extra.name}</span>
                                <div className="flex items-center gap-2">
                                  {extra.price > 0 && (
                                    <span className="text-xs text-gray-600">
                                      {extra.price} {boat.currency || 'EUR'}
                                      {extra.price_per_pax && '/pax'}
                                      {extra.price_per_day && '/day'}
                                    </span>
                                  )}
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    extra.optionality === 'Obligatory' ? 'bg-red-100 text-red-800' :
                                    extra.optionality === 'Included' ? 'bg-green-100 text-green-800' :
                                    'bg-blue-100 text-blue-800'
                                  }`}>
                                    {extra.optionality}
                                  </span>
                                </div>
                              </div>
                              {extra.description && (
                                <p className="text-xs text-gray-600 mt-1">{extra.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search Parameters */}
        {results.search_parameters && (
          <div>
            <button
              onClick={() => toggleSection('search')}
              className="flex items-center justify-between w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-600" />
                <span className="font-semibold">Search Parameters</span>
              </div>
              {expandedSections.has('search') ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>

            {expandedSections.has('search') && (
              <div className="mt-3 bg-white border rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {Object.entries(results.search_parameters).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
                      <span className="font-medium">{Array.isArray(value) ? value.join(', ') : String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderGenericJSON = (data) => {
    return (
      <div className="bg-gray-50 border rounded-lg p-3">
        <pre className="text-xs overflow-x-auto whitespace-pre-wrap">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    );
  };

  const renderStructuredView = () => {
    if (!parsed) {
      return (
        <div className="text-center text-gray-500 py-4">
          <Info className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p>Unable to parse tool result data</p>
        </div>
      );
    }

    // Handle different tool types
    if (toolName === 'search_boats_and_save_lead' || (parsed.exact_matches && parsed.total_boats_found !== undefined)) {
      return renderBoatSearchResults(parsed);
    }

    // Generic JSON fallback
    return renderGenericJSON(parsed);
  };

  return (
    <div className="space-y-3">
      {/* View Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setViewMode('structured')}
          className={`px-3 py-1 text-sm rounded ${
            viewMode === 'structured' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Structured View
        </button>
        <button
          onClick={() => setViewMode('raw')}
          className={`px-3 py-1 text-sm rounded ${
            viewMode === 'raw' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Raw JSON
        </button>
      </div>

      {/* Content */}
      {viewMode === 'structured' ? renderStructuredView() : renderGenericJSON(parsed)}
    </div>
  );
};

export default StructuredDataViewer;