'use client';

import { useState } from 'react';
import { Upload, Database, Settings, BarChart3 } from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import OrdersView from '@/components/OrdersView';
import BatchingConfig from '@/components/BatchingConfig';
import ComparisonView from '@/components/ComparisonView';
import { OrderData, StoreState, BatchingAlgorithm, BatchingConfig as BatchingConfigType } from '@/types';

const defaultBatchingConfig: BatchingConfigType = {
  MAX_ORDERS: 3,
  MAX_TIME: 420,
  MIN_TIME: 60,
  MAX_TOTES: 6,
  MIN_ORDERS_TO_BATCH: 2,
  TIME_TO_RELEASE_SINGLE_PICKLIST: 60
};

const defaultAlgorithm: BatchingAlgorithm = {
  id: 'default',
  name: 'Default Batching Algorithm',
  description: 'Standard batching logic with time and tote constraints',
  config: defaultBatchingConfig,
  logic: 'Filter orders by release time and SBDT constraints, sort by SBDT and totes ascending, batch into picklists with max totes limit',
  isDefault: true
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<'upload' | 'orders' | 'config' | 'comparison'>('upload');
  const [storeState, setStoreState] = useState<StoreState>({
    currentTime: '',
    orders: [],
    algorithms: [defaultAlgorithm],
    batches: []
  });

  const handleOrdersUploaded = (orders: OrderData[]) => {
    const minReleaseTime = orders.reduce((min, order) => {
      const releaseTime = new Date(order.Release_Rcvd).getTime();
      return releaseTime < min ? releaseTime : min;
    }, new Date(orders[0]?.Release_Rcvd).getTime());

    setStoreState(prev => ({
      ...prev,
      orders,
      currentTime: new Date(minReleaseTime).toISOString()
    }));
    setActiveTab('orders');
  };

  const updateStoreState = (updates: Partial<StoreState>) => {
    setStoreState(prev => ({ ...prev, ...updates }));
  };

  const tabs = [
    { id: 'upload', label: 'Upload Orders', icon: Upload, disabled: false },
    { id: 'orders', label: 'View Orders & Create Picklists', icon: Database, disabled: storeState.orders.length === 0 },
    { id: 'config', label: 'Batching Configuration', icon: Settings, disabled: false },
    { id: 'comparison', label: 'Algorithm Comparison', icon: BarChart3, disabled: storeState.batches.length === 0 }
  ];

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(({ id, label, icon: Icon, disabled }) => (
            <button
              key={id}
              onClick={() => !disabled && setActiveTab(id as any)}
              className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : disabled
                  ? 'border-transparent text-gray-400 cursor-not-allowed'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              disabled={disabled}
            >
              <Icon className={`mr-2 h-5 w-5 ${
                activeTab === id
                  ? 'text-blue-500'
                  : disabled
                  ? 'text-gray-400'
                  : 'text-gray-400 group-hover:text-gray-500'
              }`} />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'upload' && (
          <FileUpload onOrdersUploaded={handleOrdersUploaded} />
        )}
        
        {activeTab === 'orders' && (
          <OrdersView 
            storeState={storeState} 
            updateStoreState={updateStoreState}
          />
        )}
        
        {activeTab === 'config' && (
          <BatchingConfig 
            algorithms={storeState.algorithms}
            updateAlgorithms={(algorithms) => updateStoreState({ algorithms })}
          />
        )}
        
        {activeTab === 'comparison' && (
          <ComparisonView batches={storeState.batches} />
        )}
      </div>
    </div>
  );
}
