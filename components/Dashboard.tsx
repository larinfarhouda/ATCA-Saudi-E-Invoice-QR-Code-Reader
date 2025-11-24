import React from 'react';
import { InvoiceData } from '../types';

interface DashboardProps {
  invoices: InvoiceData[];
  onNewScan: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ invoices, onNewScan }) => {
  // Calculate stats
  const totalSpend = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalTax = invoices.reduce((sum, inv) => sum + inv.taxAmount, 0);

  return (
    <div className="max-w-7xl mx-auto mt-8 px-4 sm:px-6 lg:px-8 pb-12">
      
      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Total Processed</p>
          <p className="text-3xl font-bold text-slate-800 mt-2">{invoices.length} Invoices</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500">Total Spend</p>
          <p className="text-3xl font-bold text-indigo-600 mt-2">
            SAR {totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
             <div>
                <p className="text-sm font-medium text-slate-500">Total Tax Reclaimable</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2">
                    SAR {totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
             </div>
             <button 
                onClick={onNewScan}
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-lg shadow-md transition-all"
                title="Scan New Invoice"
             >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
             </button>
          </div>
        </div>
      </div>

      {/* Database Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="font-semibold text-slate-800">Database Records</h3>
          <div className="flex gap-2">
            <button className="text-sm text-slate-600 hover:text-indigo-600 font-medium px-3 py-1 rounded-md hover:bg-slate-200 transition">Export CSV</button>
          </div>
        </div>
        
        {invoices.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
                <div className="mb-4 inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100">
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <h3 className="text-lg font-medium text-slate-900">No invoices yet</h3>
                <p className="mt-1">Scan your first invoice to populate the database.</p>
                <button onClick={onNewScan} className="mt-6 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm">
                    Start Scanning
                </button>
            </div>
        ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-xs tracking-wider">
                <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Merchant</th>
                    <th className="px-6 py-3">VAT ID</th>
                    <th className="px-6 py-3">Invoice #</th>
                    <th className="px-6 py-3 text-right">Tax</th>
                    <th className="px-6 py-3 text-right">Total</th>
                    <th className="px-6 py-3 text-center">Status</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">{inv.date}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{inv.sellerName}</td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">{inv.vatNumber || '-'}</td>
                    <td className="px-6 py-4 font-mono text-xs">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4 text-right text-slate-500">
                        {inv.currency} {inv.taxAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                        {inv.currency} {inv.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        Saved
                        </span>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        )}
      </div>
    </div>
  );
};