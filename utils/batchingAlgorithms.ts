import { OrderData, BatchingConfig, Picklist } from '@/types';
import { addMinutes } from 'date-fns';

export function createPicklists(
  orders: OrderData[],
  currentTime: string,
  config: BatchingConfig
): Picklist[] {
  const currentDate = new Date(currentTime);
  const minTimeLimit = addMinutes(currentDate, config.MIN_TIME);
  const maxTimeLimit = addMinutes(currentDate, config.MAX_TIME);

  // Step 1: Filter orders based on the algorithm criteria
  const eligibleOrders = orders.filter(order => {
    const releaseTime = new Date(order.Release_Rcvd);
    const sbdtTime = new Date(order.SBDT);
    
    // Filter orders whose Release_Rcvd < Current Time
    if (releaseTime > currentDate) return false;
    
    // Filter orders where SBDT > MIN_TIME + Current Time and SBDT < MAX_TIME + Current Time
    if (sbdtTime <= minTimeLimit || sbdtTime >= maxTimeLimit) return false;
    
    return true;
  });

  // Step 2: Sort the filtered data by SBDT Ascending and Totes Estimated Ascending
  const sortedOrders = eligibleOrders.sort((a, b) => {
    const sbdtDiff = new Date(a.SBDT).getTime() - new Date(b.SBDT).getTime();
    if (sbdtDiff !== 0) return sbdtDiff;
    return a.Totes_Estimated - b.Totes_Estimated;
  });

  // Step 3: Fetch the top MAX_ORDERS number of orders from the list
  const selectedOrders = sortedOrders.slice(0, config.MAX_ORDERS);

  // Check if we have minimum orders to batch
  if (selectedOrders.length < config.MIN_ORDERS_TO_BATCH) {
    return [];
  }

  // Step 4: Create picklists by traversing sequentially through orders
  const picklists: Picklist[] = [];
  let currentPicklist: Picklist | null = null;
  let currentTotes = 0;
  const batchId = `BATCH_${Date.now()}`;

  selectedOrders.forEach(order => {
    // If no current picklist or adding this order would exceed MAX_TOTES, create new picklist
    if (!currentPicklist || currentTotes + order.Totes_Estimated > config.MAX_TOTES) {
      if (currentPicklist) {
        picklists.push(currentPicklist);
      }
      
      currentPicklist = {
        id: `PL_${batchId}_${picklists.length + 1}`,
        batch_id: batchId,
        created_ts: currentTime, // Use store current time instead of device time
        total_totes: 0,
        orders: []
      };
      currentTotes = 0;
    }

    // Add order to current picklist
    currentPicklist.orders.push({
      order_id: order.Order_ID,
      totes: order.Totes_Estimated
    });
    currentTotes += order.Totes_Estimated;
    currentPicklist.total_totes = currentTotes;
  });

  // Add the last picklist if it exists
  if (currentPicklist) {
    picklists.push(currentPicklist);
  }

  return picklists;
}

export function createCustomPicklists(
  orders: OrderData[],
  currentTime: string,
  config: BatchingConfig,
  customLogic: string
): Picklist[] {
  // For now, we'll use the default algorithm
  // In a real implementation, this would parse the customLogic and execute it
  // This could involve calling OpenAI API to convert natural language to executable code
  return createPicklists(orders, currentTime, config);
}

export function getFilteredOrders(
  orders: OrderData[],
  currentTime: string,
  config: BatchingConfig
): {
  eligible: OrderData[];
  upcoming: OrderData[];
  total: number;
} {
  const currentDate = new Date(currentTime);
  const minTimeLimit = addMinutes(currentDate, config.MIN_TIME);
  const maxTimeLimit = addMinutes(currentDate, config.MAX_TIME);

  const eligible = orders.filter(order => {
    const releaseTime = new Date(order.Release_Rcvd);
    const sbdtTime = new Date(order.SBDT);
    
    return releaseTime <= currentDate && 
           sbdtTime > minTimeLimit && 
           sbdtTime < maxTimeLimit;
  });

  const upcoming = orders.filter(order => {
    const releaseTime = new Date(order.Release_Rcvd);
    return releaseTime > currentDate;
  });

  return {
    eligible,
    upcoming,
    total: orders.length
  };
}
