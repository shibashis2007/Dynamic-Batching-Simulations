'use client';

import { useState, useRef } from 'react';
import { Upload, File, AlertCircle, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';
import { OrderData } from '@/types';

interface FileUploadProps {
  onOrdersUploaded: (orders: OrderData[]) => void;
}

export default function FileUpload({ onOrdersUploaded }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [preview, setPreview] = useState<OrderData[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setSuccess(false);
    setPreview(null);

    try {
      if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
        throw new Error('Please upload a CSV file');
      }

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const orders = results.data.map((row: any, index: number) => {
              // Validate required fields
              if (!row.Store || !row['Order'] || !row['Release Rcvd'] || !row.SBDT || !row['Service Level'] || !row['Totes Estimated']) {
                throw new Error(`Row ${index + 1}: Missing required fields (Store, Order, Release Rcvd, SBDT, Service Level, Totes Estimated)`);
              }

              // Parse dates in MM/DD/YY H:MM format
              const parseDate = (dateStr: string) => {
                // Handle MM/DD/YY H:MM format
                const parts = dateStr.split(' ');
                if (parts.length !== 2) {
                  throw new Error(`Invalid date format: ${dateStr}`);
                }
                
                const datePart = parts[0]; // MM/DD/YY
                const timePart = parts[1]; // H:MM
                
                const [month, day, year] = datePart.split('/');
                const [hour, minute] = timePart.split(':');
                
                // Convert 2-digit year to 4-digit (assuming 20XX)
                const fullYear = `20${year}`;
                
                const date = new Date(parseInt(fullYear), parseInt(month) - 1, parseInt(day), parseInt(hour), parseInt(minute));
                
                if (isNaN(date.getTime())) {
                  throw new Error(`Invalid date: ${dateStr}`);
                }
                
                return date;
              };

              const releaseDate = parseDate(row['Release Rcvd']);
              const sbdtDate = parseDate(row.SBDT);

              // Validate numeric fields
              const totes = parseInt(row['Totes Estimated']);
              if (isNaN(totes) || totes <= 0) {
                throw new Error(`Row ${index + 1}: Totes Estimated must be a positive number`);
              }

              const volume = parseFloat(row.Volume);
              if (isNaN(volume) || volume <= 0) {
                throw new Error(`Row ${index + 1}: Volume must be a positive number`);
              }

              const qty = parseInt(row.Qty);
              if (isNaN(qty) || qty <= 0) {
                throw new Error(`Row ${index + 1}: Qty must be a positive number`);
              }

              return {
                Store: row.Store.toString(),
                Order_ID: row['Order'].toString(),
                Release_Rcvd: releaseDate.toISOString(),
                SBDT: sbdtDate.toISOString(),
                Service_Level: row['Service Level'].toString(),
                Totes_Estimated: totes,
                Volume: volume,
                Qty: qty
              } as OrderData;
            });

            if (orders.length === 0) {
              throw new Error('No valid orders found in the file');
            }

            setPreview(orders.slice(0, 5)); // Show first 5 orders as preview
            setSuccess(true);
            setUploading(false);
            
            // Auto-confirm after 2 seconds or wait for user confirmation
            setTimeout(() => {
              onOrdersUploaded(orders);
            }, 2000);

          } catch (err) {
            setError(err instanceof Error ? err.message : 'Error processing file');
            setUploading(false);
          }
        },
        error: (error) => {
          setError(`CSV parsing error: ${error.message}`);
          setUploading(false);
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error reading file');
      setUploading(false);
    }
  };

  const confirmUpload = () => {
    if (preview) {
      // Get the full dataset by re-parsing (in a real app, you'd store this)
      const file = fileInputRef.current?.files?.[0];
      if (file) {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parseDate = (dateStr: string) => {
              const parts = dateStr.split(' ');
              const datePart = parts[0];
              const timePart = parts[1];
              const [month, day, year] = datePart.split('/');
              const [hour, minute] = timePart.split(':');
              const fullYear = `20${year}`;
              return new Date(parseInt(fullYear), parseInt(month) - 1, parseInt(day), parseInt(hour), parseInt(minute));
            };

            const orders = results.data.map((row: any) => ({
              Store: row.Store.toString(),
              Order_ID: row['Order'].toString(),
              Release_Rcvd: parseDate(row['Release Rcvd']).toISOString(),
              SBDT: parseDate(row.SBDT).toISOString(),
              Service_Level: row['Service Level'].toString(),
              Totes_Estimated: parseInt(row['Totes Estimated']),
              Volume: parseFloat(row.Volume),
              Qty: parseInt(row.Qty)
            })) as OrderData[];
            onOrdersUploaded(orders);
          }
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Order Data</h2>
        <p className="text-gray-600 mb-8">
          Upload a CSV file containing order data to begin creating picklists and analyzing batching efficiency.
        </p>
      </div>

      {/* File Upload Area */}
      <div className="max-w-lg mx-auto">
        <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
          <div className="space-y-1 text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="file-upload"
                className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
              >
                <span>Upload a CSV file</span>
                <input
                  ref={fileInputRef}
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  accept=".csv"
                  className="sr-only"
                  onChange={handleFileSelect}
                  disabled={uploading}
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">CSV files only</p>
          </div>
        </div>
      </div>

      {/* Expected Format */}
      <div className="max-w-2xl mx-auto bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-3">Expected CSV Format</h3>
        <div className="bg-white rounded border overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Store</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Order</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Release Rcvd</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">SBDT</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Service Level</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Totes Estimated</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Volume</th>
                <th className="px-2 py-2 text-left font-medium text-gray-900">Qty</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t">
                <td className="px-2 py-2">2315</td>
                <td className="px-2 py-2">138748587</td>
                <td className="px-2 py-2">03/09/25 1:06</td>
                <td className="px-2 py-2">03/09/25 6:55</td>
                <td className="px-2 py-2">REGULAR</td>
                <td className="px-2 py-2">4</td>
                <td className="px-2 py-2">3525.993</td>
                <td className="px-2 py-2">14</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Loading State */}
      {uploading && (
        <div className="max-w-lg mx-auto text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing file...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="max-w-lg mx-auto bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Upload Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Success State with Preview */}
      {success && preview && (
        <div className="max-w-4xl mx-auto bg-green-50 border border-green-200 rounded-md p-6">
          <div className="flex items-center mb-4">
            <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
            <h3 className="text-sm font-medium text-green-800">
              File uploaded successfully! Showing first 5 orders:
            </h3>
          </div>
          
          <div className="bg-white rounded border overflow-hidden mb-4">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Store</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Order ID</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Release Time</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">SBDT</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Service Level</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Totes</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Volume</th>
                  <th className="px-2 py-2 text-left font-medium text-gray-900">Qty</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((order, index) => (
                  <tr key={index} className="border-t">
                    <td className="px-2 py-2">{order.Store}</td>
                    <td className="px-2 py-2">{order.Order_ID}</td>
                    <td className="px-2 py-2">{new Date(order.Release_Rcvd).toLocaleString()}</td>
                    <td className="px-2 py-2">{new Date(order.SBDT).toLocaleString()}</td>
                    <td className="px-2 py-2">{order.Service_Level}</td>
                    <td className="px-2 py-2">{order.Totes_Estimated}</td>
                    <td className="px-2 py-2">{order.Volume.toFixed(2)}</td>
                    <td className="px-2 py-2">{order.Qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={confirmUpload}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              Confirm & Continue
            </button>
            <button
              onClick={() => {
                setSuccess(false);
                setPreview(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
