import React, { useState, useRef } from 'react';
import CostTable from './components/CostTable';
import data from './data.json';

function App() {
  const [exchangeRate, setExchangeRate] = useState(data.exchangeRate || 156.2);
  const [isExporting, setIsExporting] = useState(false);
  const [siteName, setSiteName] = useState('');
  const [createdDate, setCreatedDate] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [checker, setChecker] = useState('');
  const [approver, setApprover] = useState('');
  const tableRef = useRef(null);

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <div className="h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-hidden print:h-auto print:overflow-visible">
      <header className="bg-white shadow-sm shrink-0 z-50 print:shadow-none print:mb-2 print:static">
        {/* Print-only header with 現場名 and 作成日 */}
        <div className="hidden print:block max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
          <div className="flex justify-between items-start">
            <h1 className="text-2xl font-bold print:text-black print:text-2xl">
              原価計算表（社内確認用）
            </h1>
            <div className="text-sm print:text-[12px]">
              <span className="font-semibold">作成日：</span>
              <span className="inline-block min-w-[120px] border-b border-black pb-0.5">{createdDate}</span>
            </div>
          </div>
          <div className="mt-2 text-sm print:text-[12px]">
            <span className="font-semibold">現場名：</span>
            <span className="inline-block min-w-[250px] border-b border-black pb-0.5">{siteName}</span>
          </div>
        </div>

        {/* Screen header with controls */}
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-4 print:hidden">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              原価計算表（社内確認用）
            </h1>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 bg-slate-100 px-4 py-2 rounded-xl shadow-inner border border-slate-200">
                <label className="text-sm font-semibold text-slate-600 w-max">為替レート (¥/$):</label>
                <div className="relative">
                  <span className="absolute left-2 top-1.5 text-slate-400 text-sm">¥</span>
                  <input 
                    type="number" 
                    step="0.1"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 0)}
                    className="w-24 pl-6 pr-2 py-1 bg-white border border-slate-300 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
              
              <button 
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium shadow-md transition-all ${
                  isExporting 
                    ? 'bg-indigo-400 text-indigo-50 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg text-white'
                }`}
              >
                {isExporting ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                )}
                {isExporting ? '出力中...' : 'PDF出力'}
              </button>
            </div>
          </div>

          {/* 現場名, 作成者, チェック, 承認, 作成日 input fields for screen */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">現場名：</label>
              <input 
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-56"
                placeholder="現場名を入力"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">作成者：</label>
              <input 
                type="text"
                value={createdBy}
                onChange={(e) => setCreatedBy(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-56"
                placeholder="作成者を入力"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">チェック：</label>
              <input 
                type="text"
                value={checker}
                onChange={(e) => setChecker(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-56"
                placeholder="チェックを入力"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">承認：</label>
              <input 
                type="text"
                value={approver}
                onChange={(e) => setApprover(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all w-56"
                placeholder="承認を入力"
              />
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">作成日：</label>
              <input 
                type="date"
                value={createdDate}
                onChange={(e) => setCreatedDate(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-hidden p-[10px] w-full max-w-screen-2xl mx-auto flex flex-col print:p-0 print:overflow-visible print:block">
        <div ref={tableRef} className="bg-white shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full w-full print:border-none print:shadow-none print:h-auto">
           <CostTable initialItems={data.items || []} exchangeRate={exchangeRate} />
        </div>

        {/* Signature fields for print only - below table */}
        <div className="hidden print:block mt-6">
          <div className="flex flex-col gap-4 max-w-md">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-black whitespace-nowrap">作成者：</span>
              <span className="flex-1 border-b border-black pb-0.5 text-[12px] min-w-[150px]">{createdBy}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-black whitespace-nowrap">チェック：</span>
              <span className="flex-1 border-b border-black pb-0.5 text-[12px] min-w-[150px]">{checker}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-black whitespace-nowrap">承認：</span>
              <span className="flex-1 border-b border-black pb-0.5 text-[12px] min-w-[150px]">{approver}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
