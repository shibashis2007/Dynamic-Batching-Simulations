'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Save, X, Cpu } from 'lucide-react';
import { BatchingAlgorithm, BatchingConfig as BatchingConfigType } from '@/types';

interface BatchingConfigProps {
  algorithms: BatchingAlgorithm[];
  updateAlgorithms: (algorithms: BatchingAlgorithm[]) => void;
}

export default function BatchingConfig({ algorithms, updateAlgorithms }: BatchingConfigProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState<Partial<BatchingAlgorithm>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  const defaultConfig: BatchingConfigType = {
    MAX_ORDERS: 3,
    MAX_TIME: 420,
    MIN_TIME: 60,
    MAX_TOTES: 6,
    MIN_ORDERS_TO_BATCH: 2,
    TIME_TO_RELEASE_SINGLE_PICKLIST: 60
  };

  const handleCreate = () => {
    setFormData({
      name: '',
      description: '',
      config: { ...defaultConfig },
      logic: '',
      isDefault: false
    });
    setShowCreateForm(true);
  };

  const handleEdit = (algorithm: BatchingAlgorithm) => {
    setFormData({ ...algorithm });
    setEditingId(algorithm.id);
  };

  const handleSave = () => {
    if (!formData.name || !formData.config) return;

    const newAlgorithm: BatchingAlgorithm = {
      id: editingId || `alg_${Date.now()}`,
      name: formData.name,
      description: formData.description || '',
      config: formData.config,
      logic: formData.logic || '',
      isDefault: formData.isDefault || false
    };

    if (editingId) {
      updateAlgorithms(algorithms.map(a => a.id === editingId ? newAlgorithm : a));
    } else {
      updateAlgorithms([...algorithms, newAlgorithm]);
    }

    handleCancel();
  };

  const handleCancel = () => {
    setFormData({});
    setEditingId(null);
    setShowCreateForm(false);
  };

  const handleDelete = (id: string) => {
    if (algorithms.find(a => a.id === id)?.isDefault) {
      alert('Cannot delete the default algorithm');
      return;
    }
    updateAlgorithms(algorithms.filter(a => a.id !== id));
  };

  const generateAlgorithmFromDescription = async (description: string) => {
    setIsGenerating(true);
    try {
      // In a real implementation, this would call OpenAI API
      // For now, we'll create a simple logic based on keywords
      let generatedLogic = description;
      let config = { ...defaultConfig };

      // Simple keyword-based generation (placeholder for AI integration)
      if (description.toLowerCase().includes('priority')) {
        generatedLogic += ' (Priority-based sorting implemented)';
        config.MAX_ORDERS = 5; // Increase for priority handling
      }
      
      if (description.toLowerCase().includes('large')) {
        config.MAX_TOTES = 10;
        config.MAX_ORDERS = 5;
      }
      
      if (description.toLowerCase().includes('small')) {
        config.MAX_TOTES = 3;
        config.MAX_ORDERS = 2;
      }

      setFormData(prev => ({
        ...prev,
        logic: generatedLogic,
        config
      }));

    } catch (error) {
      console.error('Error generating algorithm:', error);
      alert('Error generating algorithm. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const updateConfigField = (field: keyof BatchingConfigType, value: number) => {
    setFormData(prev => ({
      ...prev,
      config: {
        ...prev.config!,
        [field]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Batching Configuration</h2>
        <button
          onClick={handleCreate}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create New Algorithm
        </button>
      </div>

      {/* Existing Algorithms */}
      <div className="grid gap-6">
        {algorithms.map(algorithm => (
          <div key={algorithm.id} className="bg-white rounded-lg shadow border">
            {editingId === algorithm.id ? (
              // Edit Form
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Algorithm Name
                      </label>
                      <input
                        type="text"
                        value={formData.name || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Algorithm Logic (Natural Language)
                      </label>
                      <textarea
                        value={formData.logic || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, logic: e.target.value }))}
                        rows={4}
                        placeholder="Describe the batching logic in plain English..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => generateAlgorithmFromDescription(formData.logic || '')}
                        disabled={isGenerating || !formData.logic}
                        className="mt-2 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                      >
                        {isGenerating ? 'Generating...' : '🤖 Generate Configuration from Description'}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Configuration Parameters</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Max Orders
                        </label>
                        <input
                          type="number"
                          value={formData.config?.MAX_ORDERS || 0}
                          onChange={(e) => updateConfigField('MAX_ORDERS', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Max Totes
                        </label>
                        <input
                          type="number"
                          value={formData.config?.MAX_TOTES || 0}
                          onChange={(e) => updateConfigField('MAX_TOTES', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Min Time (min)
                        </label>
                        <input
                          type="number"
                          value={formData.config?.MIN_TIME || 0}
                          onChange={(e) => updateConfigField('MIN_TIME', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Max Time (min)
                        </label>
                        <input
                          type="number"
                          value={formData.config?.MAX_TIME || 0}
                          onChange={(e) => updateConfigField('MAX_TIME', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Min Orders to Batch
                        </label>
                        <input
                          type="number"
                          value={formData.config?.MIN_ORDERS_TO_BATCH || 0}
                          onChange={(e) => updateConfigField('MIN_ORDERS_TO_BATCH', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Single Picklist Time (min)
                        </label>
                        <input
                          type="number"
                          value={formData.config?.TIME_TO_RELEASE_SINGLE_PICKLIST || 0}
                          onChange={(e) => updateConfigField('TIME_TO_RELEASE_SINGLE_PICKLIST', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={handleCancel}
                    className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Algorithm
                  </button>
                </div>
              </div>
            ) : (
              // Display Mode
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 flex items-center">
                      {algorithm.name}
                      {algorithm.isDefault && (
                        <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                          Default
                        </span>
                      )}
                    </h3>
                    <p className="text-gray-600 mt-1">{algorithm.description}</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(algorithm)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    {!algorithm.isDefault && (
                      <button
                        onClick={() => handleDelete(algorithm.id)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Algorithm Logic</h4>
                    <p className="text-sm text-gray-600 bg-gray-50 rounded p-3">
                      {algorithm.logic || 'No logic description provided'}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Configuration</h4>
                    <div className="bg-gray-50 rounded p-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>Max Orders: <span className="font-medium">{algorithm.config.MAX_ORDERS}</span></div>
                        <div>Max Totes: <span className="font-medium">{algorithm.config.MAX_TOTES}</span></div>
                        <div>Min Time: <span className="font-medium">{algorithm.config.MIN_TIME}min</span></div>
                        <div>Max Time: <span className="font-medium">{algorithm.config.MAX_TIME}min</span></div>
                        <div>Min Orders to Batch: <span className="font-medium">{algorithm.config.MIN_ORDERS_TO_BATCH}</span></div>
                        <div>Single Picklist Time: <span className="font-medium">{algorithm.config.TIME_TO_RELEASE_SINGLE_PICKLIST}min</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create New Algorithm Form */}
      {showCreateForm && (
        <div className="bg-white rounded-lg shadow border p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Cpu className="h-5 w-5 mr-2" />
            Create New Batching Algorithm
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Algorithm Name *
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Priority-based Batching"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  placeholder="Brief description of the algorithm's purpose"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Algorithm Logic (Natural Language)
                </label>
                <textarea
                  value={formData.logic || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, logic: e.target.value }))}
                  rows={4}
                  placeholder="Describe how the algorithm should work in plain English..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={() => generateAlgorithmFromDescription(formData.logic || '')}
                  disabled={isGenerating || !formData.logic}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                >
                  {isGenerating ? 'Generating...' : '🤖 Generate Configuration from Description'}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Configuration Parameters</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Orders
                  </label>
                  <input
                    type="number"
                    value={formData.config?.MAX_ORDERS || defaultConfig.MAX_ORDERS}
                    onChange={(e) => updateConfigField('MAX_ORDERS', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Totes
                  </label>
                  <input
                    type="number"
                    value={formData.config?.MAX_TOTES || defaultConfig.MAX_TOTES}
                    onChange={(e) => updateConfigField('MAX_TOTES', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Time (min)
                  </label>
                  <input
                    type="number"
                    value={formData.config?.MIN_TIME || defaultConfig.MIN_TIME}
                    onChange={(e) => updateConfigField('MIN_TIME', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Time (min)
                  </label>
                  <input
                    type="number"
                    value={formData.config?.MAX_TIME || defaultConfig.MAX_TIME}
                    onChange={(e) => updateConfigField('MAX_TIME', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Orders to Batch
                  </label>
                  <input
                    type="number"
                    value={formData.config?.MIN_ORDERS_TO_BATCH || defaultConfig.MIN_ORDERS_TO_BATCH}
                    onChange={(e) => updateConfigField('MIN_ORDERS_TO_BATCH', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Single Picklist Time (min)
                  </label>
                  <input
                    type="number"
                    value={formData.config?.TIME_TO_RELEASE_SINGLE_PICKLIST || defaultConfig.TIME_TO_RELEASE_SINGLE_PICKLIST}
                    onChange={(e) => updateConfigField('TIME_TO_RELEASE_SINGLE_PICKLIST', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={handleCancel}
              className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!formData.name}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4 mr-2" />
              Create Algorithm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}




