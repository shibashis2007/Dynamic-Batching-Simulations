'use client';

import { useState } from 'react';
import { Clock, Play, Settings, Package, ChevronDown, ChevronRight } from 'lucide-react';
import { format, addMinutes } from 'date-fns';
import { StoreState, OrderData, Picklist, BatchResult, BatchingAlgorithm } from '@/types';
import { createPicklists } from '@/utils/batchingAlgorithms';

interface OrdersViewProps {
  storeState: StoreState;
  updateStoreState: (updates: Partial<StoreState>) => void;
}

export default function OrdersView({ storeState, updateStoreState }: OrdersViewProps) {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>(storeState.algorithms[0]?.id || '');
  const [isCreatingPicklist, setIsCreatingPicklist] = useState(false);
  const [expandedBatches, setExpandedBatches] = useState<Set<string>>(new Set());

  const handleTimeChange = (newTime: string) => {
    updateStoreState({ currentTime: newTime });
  };

  const toggleBatchExpansion = (batchId: string) => {
    const newExpanded = new Set(expandedBatches);
    if (newExpanded.has(batchId)) {
      newExpanded.delete(batchId);
    } else {
      newExpanded.add(batchId);
    }
    setExpandedBatches(newExpanded);
  };

  const handleCreatePicklist = async () => {
    setIsCreatingPicklist(true);
    
    try {
      const algorithm = storeState.algorithms.find(a => a.id === selectedAlgorithm);
      if (!algorithm) {
        throw new Error('Selected algorithm not found');
      }

      const picklists = createPicklists(
        storeState.orders,
        storeState.currentTime,
        algorithm.config
      );

      const batchResult: BatchResult = {
        batch_id: picklists.length > 0 ? picklists[0].batch_id : `BATCH_${Date.now()}`,
        algorithm_name: algorithm.name,
        created_ts: storeState.currentTime, // Use store current time
        picklists,
        total_orders: picklists.reduce((sum, pl) => sum + pl.orders.length, 0),
        total_totes: picklists.reduce((sum, pl) => sum + pl.total_totes, 0)
      };

      updateStoreState({
        batches: [...storeState.batches, batchResult]
      });
    } catch (error) {
      console.error('Error creating picklist:', error);
      alert('Error creating picklist. Please check the console for details.');
    } finally {
      setIsCreatingPicklist(false);
    }
  };

  // Filter orders based on current time
  const eligibleOrders = storeState.orders.filter(order => {
    const releaseTime = new Date(order.Release_Rcvd);
    const currentTime = new Date(storeState.currentTime);
    return releaseTime <= currentTime;
  });

  const upcomingOrders = storeState.orders.filter(order => {
    const releaseTime = new Date(order.Release_Rcvd);
    const currentTime = new Date(storeState.currentTime);
    return releaseTime > currentTime;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Orders & Picklist Creation</h2>
        <div className="text-sm text-gray-500">
          Total Orders: {storeState.orders.length} | Eligible: {eligibleOrders.length}
        </div>
      </div>

      {/* Store Time Controls */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Clock className="h-5 w-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Store Current Time</h3>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Time in Store
            </label>
            <input
              type="datetime-local"
              value={storeState.currentTime ? format(new Date(storeState.currentTime), "yyyy-MM-dd'T'HH:mm") : ''}
              onChange={(e) => handleTimeChange(new Date(e.target.value).toISOString())}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <div className="text-sm text-gray-600">
              <p>Initial time was set to the earliest Release_Rcvd_TS</p>
              <p className="font-medium text-gray-900">
                {storeState.currentTime && format(new Date(storeState.currentTime), 'PPpp')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Current Batching Algorithm */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Settings className="h-5 w-5 text-green-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Batching Configuration</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Algorithm
            </label>
            <select
              value={selectedAlgorithm}
              onChange={(e) => setSelectedAlgorithm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {storeState.algorithms.map(algorithm => (
                <option key={algorithm.id} value={algorithm.id}>
                  {algorithm.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {selectedAlgorithm && (() => {
              const algorithm = storeState.algorithms.find(a => a.id === selectedAlgorithm);
              return algorithm ? (
                <div className="bg-gray-50 rounded p-3">
                  <h4 className="font-medium text-gray-900 mb-2">Current Configuration:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Max Orders: {algorithm.config.MAX_ORDERS}</div>
                    <div>Max Totes: {algorithm.config.MAX_TOTES}</div>
                    <div>Min Time: {algorithm.config.MIN_TIME}min</div>
                    <div>Max Time: {algorithm.config.MAX_TIME}min</div>
                  </div>
                </div>
              ) : null;
            })()}
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleCreatePicklist}
            disabled={isCreatingPicklist || eligibleOrders.length === 0}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isCreatingPicklist ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Create Picklist
              </>
            )}
          </button>
        </div>
      </div>

      {/* Orders Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eligible Orders */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Eligible Orders ({eligibleOrders.length})
            </h3>
            <p className="text-sm text-gray-600">Orders ready for batching</p>
          </div>
          
          <div className="overflow-x-auto max-h-96">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Store</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">SBDT</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Service Level</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Totes</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Volume</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {eligibleOrders.map(order => (
                  <tr key={order.Order_ID} className="hover:bg-gray-50">
                    <td className="px-2 py-2 text-sm text-gray-900">{order.Store}</td>
                    <td className="px-2 py-2 text-sm text-gray-900">{order.Order_ID}</td>
                    <td className="px-2 py-2 text-sm text-gray-600">
                      {format(new Date(order.SBDT), 'MMM dd, HH:mm')}
                    </td>
                    <td className="px-2 py-2 text-sm text-gray-600">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.Service_Level === 'EXPRESS' 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {order.Service_Level}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-sm text-gray-600">{order.Totes_Estimated}</td>
                    <td className="px-2 py-2 text-sm text-gray-600">{order.Volume.toFixed(1)}</td>
                    <td className="px-2 py-2 text-sm text-gray-600">{order.Qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Orders */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Upcoming Orders ({upcomingOrders.length})
            </h3>
            <p className="text-sm text-gray-600">Orders not yet released</p>
          </div>
          
          <div className="overflow-x-auto max-h-96">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Store</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Release Time</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Service Level</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Totes</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Volume</th>
                  <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {upcomingOrders.slice(0, 10).map(order => (
                  <tr key={order.Order_ID} className="hover:bg-gray-50">
                    <td className="px-2 py-2 text-sm text-gray-900">{order.Store}</td>
                    <td className="px-2 py-2 text-sm text-gray-900">{order.Order_ID}</td>
                    <td className="px-2 py-2 text-sm text-gray-600">
                      {format(new Date(order.Release_Rcvd), 'MMM dd, HH:mm')}
                    </td>
                    <td className="px-2 py-2 text-sm text-gray-600">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.Service_Level === 'EXPRESS' 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {order.Service_Level}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-sm text-gray-600">{order.Totes_Estimated}</td>
                    <td className="px-2 py-2 text-sm text-gray-600">{order.Volume.toFixed(1)}</td>
                    <td className="px-2 py-2 text-sm text-gray-600">{order.Qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Batches */}
      {storeState.batches.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <Package className="h-5 w-5 text-purple-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Recent Picklists</h3>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {storeState.batches.slice(-5).reverse().map(batch => {
              const isExpanded = expandedBatches.has(batch.batch_id);
              
              return (
                <div key={batch.batch_id} className="border rounded-lg overflow-hidden">
                  {/* Batch Header - Clickable */}
                  <div 
                    className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => toggleBatchExpansion(batch.batch_id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-gray-600" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-600" />
                        )}
                        <div>
                          <h4 className="font-medium text-gray-900">{batch.batch_id}</h4>
                          <p className="text-sm text-gray-600">
                            {batch.algorithm_name} • {format(new Date(batch.created_ts), 'MMM dd, HH:mm')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right text-sm text-gray-600">
                        <div className="font-medium">{batch.picklists.length} picklists</div>
                        <div>{batch.total_orders} orders, {batch.total_totes} totes</div>
                      </div>
                    </div>
                  </div>

                  {/* Collapsible Picklists Content */}
                  {isExpanded && (
                    <div className="p-4 bg-white border-t">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {batch.picklists.map(picklist => (
                          <div key={picklist.id} className="bg-gray-50 rounded-lg p-3 border">
                            <div className="flex justify-between items-start mb-3">
                              <span className="font-medium text-sm text-gray-900">{picklist.id}</span>
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                {picklist.total_totes} totes
                              </span>
                            </div>
                            <div className="space-y-2">
                              <div className="text-xs text-gray-600 font-medium border-b pb-1">
                                Orders ({picklist.orders.length}):
                              </div>
                              {picklist.orders.map(order => (
                                <div key={order.order_id} className="flex justify-between text-xs">
                                  <span className="text-gray-700 font-mono">{order.order_id}</span>
                                  <span className="text-gray-600 bg-gray-200 px-1 rounded">
                                    {order.totes}t
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
