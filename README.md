# Dynamic Batching Simulations

A comprehensive application for optimizing retail store fulfillment through intelligent order batching and picklist creation.

## Features

### 1. Order Data Upload
- Upload CSV files containing order data
- Automatic validation of required fields (Order_ID, Release_Rcvd_TS, SBDT, Totes_Estimated)
- Real-time preview and error handling

### 2. Order Management & Picklist Creation
- View orders in tabular format with aggregated metrics
- Control store current time for simulation purposes
- Create picklists using configurable batching algorithms
- Real-time filtering of eligible vs upcoming orders

### 3. Default Batching Algorithm
- **Configuration**: MAX_ORDERS: 3, MAX_TIME: 420min, MIN_TIME: 60min, MAX_TOTES: 6, MIN_ORDERS_TO_BATCH: 2
- **Logic**: 
  1. Filter orders where Release_Rcvd < Current Time
  2. Filter orders where SBDT is between MIN_TIME and MAX_TIME from current time
  3. Sort by SBDT ascending, then by Totes ascending
  4. Select top MAX_ORDERS for batching
  5. Create picklists with MAX_TOTES limit per picklist

### 4. Custom Algorithm Creation
- Create new batching algorithms with custom configurations
- Natural language description input (ready for OpenAI integration)
- Visual configuration editor for all parameters
- Save and manage multiple algorithms

### 5. Algorithm Comparison
- Side-by-side comparison of different batching results
- Key metrics: efficiency, utilization, speed
- Detailed picklist breakdown
- Visual performance indicators

## CSV Data Format

Your CSV file should contain the following columns:

| Column | Description | Example |
|--------|-------------|---------|
| Store | Store identifier | 2315 |
| Order | Unique identifier for the order | 138748587 |
| Release Rcvd | When the order was received (MM/DD/YY H:MM) | 03/09/25 1:06 |
| SBDT | Store By Date Time (MM/DD/YY H:MM) | 03/09/25 6:55 |
| Service Level | Priority level (REGULAR, EXPRESS, etc.) | REGULAR |
| Totes Estimated | Number of totes required for the order | 4 |
| Volume | Total volume of the order | 3525.993 |
| Qty | Quantity of items in the order | 14 |

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Upload Sample Data**
   - Use the provided `sample_orders.csv` file or create your own
   - Navigate to the Upload tab and select your CSV file

4. **Create Picklists**
   - Go to the "View Orders & Create Picklists" tab
   - Adjust the current time if needed
   - Click "Create Picklist" to generate batches

5. **Compare Algorithms**
   - Create multiple batches using different algorithms
   - Use the "Algorithm Comparison" tab to analyze results

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **CSV Processing**: Papa Parse
- **Date Handling**: date-fns

## Key Metrics

- **Efficiency**: Average orders per picklist
- **Utilization**: Percentage of tote capacity used
- **Speed**: Time to create and process batches
- **Throughput**: Total orders processed per batch

## Future Enhancements

- OpenAI integration for natural language algorithm creation
- Real-time store simulation mode
- Advanced analytics and reporting
- Performance optimization suggestions
- Integration with existing WMS systems

## Architecture

```
/app                 # Next.js app directory
  /page.tsx         # Main application with tab navigation
  /layout.tsx       # App layout and styling
  /globals.css      # Global styles

/components         # React components
  /FileUpload.tsx   # CSV upload functionality
  /OrdersView.tsx   # Order display and picklist creation
  /BatchingConfig.tsx # Algorithm configuration
  /ComparisonView.tsx # Results comparison

/types             # TypeScript type definitions
  /index.ts        # Core types and interfaces

/utils             # Utility functions
  /batchingAlgorithms.ts # Core batching logic
```
