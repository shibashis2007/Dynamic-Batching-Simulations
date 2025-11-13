'use client';

import { useState } from 'react';
import { BarChart3, TrendingUp, Package, Clock, Users } from 'lucide-react';
import { format } from 'date-fns';
import { BatchResult } from '@/types';

interface ComparisonViewProps {
  batches: BatchResult[];
}

export default function ComparisonView({ batches }: ComparisonViewProps) {
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);
  const [comparisonMetric, setComparisonMetric] = useState<'efficiency' | 'utilization' | 'speed'>('efficiency');

  // Group batches by algorithm for easier comparison
  const batchesByAlgorithm = batches.reduce((acc, batch) => {
    if (!acc[batch.algorithm_name]) {
      acc[batch.algorithm_name] = [];
    }
    acc[batch.algorithm_name].push(batch);
    return acc;
  }, {} as Record<string, BatchResult[]>);

  const handleBatchSelection = (batchId: string, checked: boolean) => {
    if (checked) {
      setSelectedBatches(prev => [...prev, batchId]);
    } else {
      setSelectedBatches(prev => prev.filter(id => id !== batchId));
    }
  };

  const selectedBatchData = batches.filter(batch => selectedBatches.includes(batch.batch_id));

  const calculateMetrics = (batch: BatchResult) => {
    const avgTotesPerPicklist = batch.total_totes / batch.picklists.length;
    const avgOrdersPerPicklist = batch.total_orders / batch.picklists.length;
    const picklistUtilization = batch.picklists.map(pl => {
      // Assuming max capacity is around 6 totes (can be made configurable)
      return (pl.total_totes / 6) * 100;
    });
    const avgUtilization = picklistUtilization.reduce((sum, util) => sum + util, 0) / picklistUtilization.length;
    
    return {
      totalPicklists: batch.picklists.length,
      avgTotesPerPicklist: Math.round(avgTotesPerPicklist * 100) / 100,
      avgOrdersPerPicklist: Math.round(avgOrdersPerPicklist * 100) / 100,
      avgUtilization: Math.round(avgUtilization * 100) / 100,
      efficiency: Math.round((batch.total_orders / batch.picklists.length) * 100) / 100
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Algorithm Comparison</h2>
        <div className="text-sm text-gray-600">
          Compare different batching algorithms to optimize your picking efficiency
        </div>
      </div>

      {batches.length === 0 ? (
        <div className="text-center py-12">
          <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Batches to Compare</h3>
          <p className="text-gray-600">
            Create some picklists using different algorithms to see comparison data here.
          </p>
        </div>
      ) : (
        <>
          {/* Batch Selection */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Select Batches to Compare</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(batchesByAlgorithm).map(([algorithmName, algorithmBatches]) => (
                <div key={algorithmName} className="border rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">{algorithmName}</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {algorithmBatches.map(batch => (
                      <label key={batch.batch_id} className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={selectedBatches.includes(batch.batch_id)}
                          onChange={(e) => handleBatchSelection(batch.batch_id, e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">{batch.batch_id}</div>
                          <div className="text-xs text-gray-600">
                            {format(new Date(batch.created_ts), 'MMM dd, HH:mm')} • 
                            {batch.picklists.length} picklists • 
                            {batch.total_orders} orders
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Metrics Selection */}
          {selectedBatchData.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Comparison View</h3>
                <select
                  value={comparisonMetric}
                  onChange={(e) => setComparisonMetric(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="efficiency">Efficiency Metrics</option>
                  <option value="utilization">Utilization Metrics</option>
                  <option value="speed">Speed Metrics</option>
                </select>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Package className="h-8 w-8 text-blue-600 mr-2" />
                    <div>
                      <div className="text-sm font-medium text-blue-900">Total Picklists</div>
                      <div className="text-2xl font-bold text-blue-900">
                        {selectedBatchData.reduce((sum, batch) => sum + batch.picklists.length, 0)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-green-600 mr-2" />
                    <div>
                      <div className="text-sm font-medium text-green-900">Total Orders</div>
                      <div className="text-2xl font-bold text-green-900">
                        {selectedBatchData.reduce((sum, batch) => sum + batch.total_orders, 0)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-purple-600 mr-2" />
                    <div>
                      <div className="text-sm font-medium text-purple-900">Total Totes</div>
                      <div className="text-2xl font-bold text-purple-900">
                        {selectedBatchData.reduce((sum, batch) => sum + batch.total_totes, 0)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center">
                    <Clock className="h-8 w-8 text-orange-600 mr-2" />
                    <div>
                      <div className="text-sm font-medium text-orange-900">Avg Efficiency</div>
                      <div className="text-2xl font-bold text-orange-900">
                        {Math.round(
                          selectedBatchData.reduce((sum, batch) => sum + calculateMetrics(batch).efficiency, 0) / 
                          selectedBatchData.length * 100
                        ) / 100}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Comparison Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Batch Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Algorithm
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Picklists
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Orders/Picklist
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Totes/Picklist
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilization %
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Efficiency Score
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedBatchData.map(batch => {
                      const metrics = calculateMetrics(batch);
                      return (
                        <tr key={batch.batch_id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{batch.batch_id}</div>
                            <div className="text-sm text-gray-500">
                              {format(new Date(batch.created_ts), 'MMM dd, HH:mm')}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {batch.algorithm_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {metrics.totalPicklists}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {metrics.avgOrdersPerPicklist}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {metrics.avgTotesPerPicklist}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="text-sm text-gray-900">{metrics.avgUtilization}%</div>
                              <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${Math.min(metrics.avgUtilization, 100)}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              metrics.efficiency >= 2.5 
                                ? 'bg-green-100 text-green-800'
                                : metrics.efficiency >= 2
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {metrics.efficiency}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Side-by-side Picklist Details */}
              <div className="mt-8">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Detailed Picklist Comparison</h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {selectedBatchData.map(batch => (
                    <div key={batch.batch_id} className="border rounded-lg">
                      <div className="bg-gray-50 px-4 py-3 border-b">
                        <h5 className="font-medium text-gray-900">{batch.batch_id}</h5>
                        <p className="text-sm text-gray-600">{batch.algorithm_name}</p>
                      </div>
                      
                      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                        {batch.picklists.map(picklist => (
                          <div key={picklist.id} className="bg-white border rounded p-3">
                            <div className="flex justify-between items-start mb-2">
                              <span className="font-medium text-sm">{picklist.id}</span>
                              <span className="text-xs text-gray-600">{picklist.total_totes} totes</span>
                            </div>
                            <div className="space-y-1">
                              {picklist.orders.map(order => (
                                <div key={order.order_id} className="flex justify-between text-xs text-gray-600">
                                  <span>{order.order_id}</span>
                                  <span>{order.totes}t</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}




