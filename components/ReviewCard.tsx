import React, { useState } from 'react';
import { InvoiceData } from '../types';

interface ReviewCardProps {
  data: InvoiceData;
  imagePreview?: string;
  onSave: (finalData: InvoiceData) => void;
  onCancel: () => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ data, imagePreview, onSave, onCancel }) => {
  const [formData, setFormData] = useState<InvoiceData>(data);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'totalAmount' || name === 'taxAmount' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="max-w-4xl mx-auto mt-6 bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
      <div className="flex flex-col md:flex-row h-full">
        {/* Image Preview Sidebar */}
        <div className="w-full md:w-1/3 bg-slate-100 border-r border-slate-200 p-6 flex flex-col items-center justify-center">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 w-full text-left">Scanned Document</h3>
          {imagePreview ? (
            <div className="relative rounded-lg overflow-hidden shadow-sm border border-slate-300 bg-white">
               <img src={imagePreview} alt="Receipt" className="max-h-96 object-contain" />
            </div>
          ) : (
            <div className="h-64 w-full bg-slate-200 rounded flex items-center justify-center text-slate-400">
              No Preview
            </div>
          )}
        </div>

        {/* Form Area */}
        <div className="w-full md:w-2/3 p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Review Data</h2>
            <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold uppercase">
              Ready to Import
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Seller Name */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Merchant / Seller</label>
                <input
                  type="text"
                  name="sellerName"
                  value={formData.sellerName}
                  onChange={handleChange}
                  className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
                />
              </div>

               {/* VAT Number */}
               <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">VAT Registration Number</label>
                <input
                  type="text"
                  name="vatNumber"
                  value={formData.vatNumber || ''}
                  onChange={handleChange}
                  placeholder="e.g. 3000..."
                  className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border font-mono text-sm"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Total Amount</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-slate-500 sm:text-sm">{formData.currency}</span>
                  </div>
                  <input
                    type="number"
                    name="totalAmount"
                    step="0.01"
                    value={formData.totalAmount}
                    onChange={handleChange}
                    className="block w-full rounded-lg border-slate-300 pl-12 focus:border-indigo-500 focus:ring-indigo-500 p-2 border font-mono font-semibold text-slate-900"
                  />
                </div>
              </div>

              {/* Tax */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tax / VAT</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-slate-500 sm:text-sm">{formData.currency}</span>
                  </div>
                  <input
                    type="number"
                    name="taxAmount"
                    step="0.01"
                    value={formData.taxAmount}
                    onChange={handleChange}
                    className="block w-full rounded-lg border-slate-300 pl-12 focus:border-indigo-500 focus:ring-indigo-500 p-2 border font-mono text-slate-600"
                  />
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border"
                />
              </div>

              {/* Invoice Number */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number</label>
                <input
                  type="text"
                  name="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={handleChange}
                  className="w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border font-mono text-sm"
                />
              </div>
            </div>

            {/* Raw Data Section */}
            <div className="mt-4 pt-4 border-t border-slate-100">
               <details className="group">
                  <summary className="flex cursor-pointer items-center text-sm font-medium text-slate-500 hover:text-indigo-600 list-none">
                     <svg className="mr-2 h-4 w-4 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                     </svg>
                     Show Raw QR Data
                  </summary>
                  <div className="mt-3">
                     <textarea 
                        readOnly
                        value={formData.rawText || "No raw data available"}
                        className="w-full h-32 p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-600 resize-y focus:outline-none"
                     />
                  </div>
               </details>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium transition-colors"
              >
                Discard
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-200 font-medium transition-all flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Confirm & Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};