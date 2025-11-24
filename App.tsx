import React, { useState, useEffect } from 'react';
import { NavBar } from './components/NavBar';
import { Scanner } from './components/Scanner';
import { ReviewCard } from './components/ReviewCard';
import { Dashboard } from './components/Dashboard';
import { AppState, InvoiceData } from './types';
import { extractInvoiceData } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.DASHBOARD);
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [currentScan, setCurrentScan] = useState<InvoiceData | null>(null);
  const [currentImage, setCurrentImage] = useState<string | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load mock data on init
  useEffect(() => {
    const mockData: InvoiceData[] = [
      {
        id: '1',
        sellerName: 'Al Baik Food Systems',
        vatNumber: '300293881100003',
        totalAmount: 45.50,
        taxAmount: 6.82,
        date: '2023-10-25',
        invoiceNumber: 'JED-55231',
        currency: 'SAR'
      },
      {
        id: '2',
        sellerName: 'Jarir Bookstore',
        vatNumber: '310123998800003',
        totalAmount: 3499.00,
        taxAmount: 456.39,
        date: '2023-10-28',
        invoiceNumber: 'INV-998822',
        currency: 'SAR'
      }
    ];
    setInvoices(mockData);
  }, []);

  const handleImageSelected = async (base64: string) => {
    setCurrentImage(base64);
    setIsProcessing(true);
    setError(null);

    try {
      const data = await extractInvoiceData(base64);
      setCurrentScan(data);
      setAppState(AppState.REVIEW);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process image");
      setCurrentScan(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = (finalData: InvoiceData) => {
    setInvoices(prev => [finalData, ...prev]);
    setAppState(AppState.DASHBOARD);
    setCurrentScan(null);
    setCurrentImage(undefined);
  };

  const handleCancelReview = () => {
    setAppState(AppState.DASHBOARD);
    setCurrentScan(null);
    setCurrentImage(undefined);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <NavBar />

      <main>
        {appState === AppState.DASHBOARD && (
          <Dashboard 
            invoices={invoices} 
            onNewScan={() => setAppState(AppState.SCANNING)} 
          />
        )}

        {appState === AppState.SCANNING && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
             <div className="mb-6 flex items-center justify-between">
                <button 
                  onClick={() => setAppState(AppState.DASHBOARD)}
                  className="flex items-center text-slate-500 hover:text-slate-800 transition"
                >
                  <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  Back to Dashboard
                </button>
                <h1 className="text-2xl font-bold text-slate-800">Scan New Invoice</h1>
                <div className="w-20"></div> {/* Spacer for alignment */}
             </div>
             
             <Scanner 
                onImageSelected={handleImageSelected} 
                isProcessing={isProcessing} 
             />

             {error && (
               <div className="max-w-xl mx-auto mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-3 animate-fade-in">
                  <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span>{error}</span>
               </div>
             )}
          </div>
        )}

        {appState === AppState.REVIEW && currentScan && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
             <ReviewCard 
                data={currentScan}
                imagePreview={currentImage}
                onSave={handleSave}
                onCancel={handleCancelReview}
             />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;