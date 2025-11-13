export interface OrderData {
  Store: string;
  Order_ID: string;
  Release_Rcvd: string; // Date in MM/DD/YY H:MM format
  SBDT: string; // Date in MM/DD/YY H:MM format
  Service_Level: string; // REGULAR, EXPRESS, etc.
  Totes_Estimated: number;
  Volume: number;
  Qty: number;
}

export interface BatchingConfig {
  MAX_ORDERS: number;
  MAX_TIME: number; // in minutes
  MIN_TIME: number; // in minutes
  MAX_TOTES: number;
  MIN_ORDERS_TO_BATCH: number;
  TIME_TO_RELEASE_SINGLE_PICKLIST: number; // in minutes
}

export interface Picklist {
  id: string;
  batch_id: string;
  created_ts: string;
  total_totes: number;
  orders: Array<{
    order_id: string;
    totes: number;
  }>;
}

export interface BatchResult {
  batch_id: string;
  algorithm_name: string;
  created_ts: string;
  picklists: Picklist[];
  total_orders: number;
  total_totes: number;
}

export interface BatchingAlgorithm {
  id: string;
  name: string;
  description: string;
  config: BatchingConfig;
  logic: string; // Natural language description
  isDefault: boolean;
}

export interface StoreState {
  currentTime: string; // ISO timestamp
  orders: OrderData[];
  algorithms: BatchingAlgorithm[];
  batches: BatchResult[];
}
