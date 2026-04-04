import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Maximize2, Minimize2, BarChart2, LineChart as LineChartIcon, PieChart as PieChartIcon, Table as TableIcon, ZoomIn, ZoomOut } from 'lucide-react';

export default function ReportCard({ title, data, type = 'monthly' }) {
  const cardRef = useRef();
  const [view, setView] = useState('table'); // table, bar, line, pie
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered && !isFullscreen) return;
    const handleKeyDown = (e) => {
      if (e.ctrlKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          setZoom(prev => Math.min(prev + 0.2, 3));
        } else if (e.key === '-') {
          e.preventDefault();
          setZoom(prev => Math.max(prev - 0.2, 0.5));
        } else if (e.key === '0') {
          e.preventDefault();
          setZoom(1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHovered, isFullscreen]);

  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    }
  }, [isFullscreen]);

  const downloadReport = () => {
    if (!data || data.length === 0) return;
    
    let xAxisKey = type === 'yearly' ? 'Year' : type === 'monthly' ? 'Month' : 'Date';
    
    // FIX: Removed 'data:text/csv' prefix so we can use a safe Blob export
    let csvContent = ""; 
    
    if (type === 'raw') {
      csvContent += ["Date", "Type", "Amount"].join(",") + "\n";
      data.forEach(row => {
        let rDate = row.Date || row.date || "";
        let rType = row.Status || row.type || row.Type || "";
        let rAmount = row.Amount ?? row.amount ?? ""; // Use ?? to preserve 0 values
        csvContent += [rDate, rType, rAmount].join(",") + "\n";
      });
    } else {
      csvContent += [xAxisKey, "Income (+)", "Expenses (-)"].join(",") + "\n";
      data.forEach(row => {
        let xVal = row[xAxisKey] || "";
        let credit = row['Total Credit'] || 0;
        let spend = row['Total Spend'] || 0;
        csvContent += [xVal, credit, spend].join(",") + "\n";
      });
    }

    // FIX: Using Blob prevents CSV truncation when data contains `#` or special characters like `₹`
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${title.replace(/\s+/g, '_')}_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const renderChart = () => {
    if (!data || data.length === 0) return <div className="text-textMuted p-8 text-center flex-grow flex items-center justify-center">No data available</div>;

    const commonProps = {
      data,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    let xAxisKey = type === 'yearly' ? 'Year' : type === 'monthly' ? 'Month' : 'Date';
    
    if (view === 'bar' && type !== 'raw') {
      return (
        <div className="w-full h-full overflow-auto">
          <div style={{ width: `${100 * zoom}%`, minWidth: '100%', height: `${100 * zoom}%`, minHeight: '300px', transition: 'all 0.2s' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart {...commonProps}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-text-muted)" strokeOpacity={0.2} />
                <XAxis dataKey={xAxisKey} axisLine={false} tickLine={false} stroke="var(--color-text-muted)" />
                <YAxis axisLine={false} tickLine={false} stroke="var(--color-text-muted)" />
                <Tooltip shared={false} formatter={(value) => `₹${Number(value).toFixed(2)}`} contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-text-muted)', borderRadius: '8px', color: 'var(--color-text)' }} cursor={{fill: 'var(--color-text-muted)', opacity: 0.1}} isAnimationActive={false} />
                <Legend />
                <Bar dataKey="Total Credit" fill="#00e676" radius={[4, 4, 0, 0]} name="Income (+)" isAnimationActive={false} />
                <Bar dataKey="Total Spend" fill="#ff1744" radius={[4, 4, 0, 0]} name="Expenses (-)" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }
    
    if (view === 'line' && type !== 'raw') {
      return (
        <div className="w-full h-full overflow-auto">
          <div style={{ width: `${100 * zoom}%`, minWidth: '100%', height: `${100 * zoom}%`, minHeight: '300px', transition: 'all 0.2s' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart {...commonProps}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-text-muted)" strokeOpacity={0.2} />
                <XAxis dataKey={xAxisKey} stroke="var(--color-text-muted)" axisLine={false} tickLine={false} />
                <YAxis stroke="var(--color-text-muted)" axisLine={false} tickLine={false} />
                <Tooltip shared={false} formatter={(value) => `₹${Number(value).toFixed(2)}`} contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-text-muted)', borderRadius: '8px', color: 'var(--color-text)' }} isAnimationActive={false}/>
                <Legend />
                <Line type="monotone" dataKey="Total Credit" stroke="#00e676" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} name="Income (+)" isAnimationActive={false} />
                <Line type="monotone" dataKey="Total Spend" stroke="#ff1744" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} name="Expenses (-)" isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    if (view === 'pie' && type !== 'raw') {
      return (
        <div className="w-full h-full overflow-auto p-4 flex flex-wrap gap-8 items-center justify-center">
          {data.map((row, idx) => {
            const pieData = [
              { name: 'Income', value: Number(row['Total Credit'] || 0), fill: '#00e676' },
              { name: 'Expenses', value: Number(row['Total Spend'] || 0), fill: '#ff1744' }
            ];
            if (pieData[0].value === 0 && pieData[1].value === 0) return null;
            
            return (
              <div key={idx} className="flex flex-col items-center shrink-0 border border-transparent shadow-sm dark:shadow-white/5 rounded-xl p-4 bg-surface" style={{ width: 300 * zoom, height: 350 * zoom, transition: 'all 0.2s' }}>
                <h4 className="text-textMuted font-bold mb-4" style={{ fontSize: `${1.1 * zoom}rem` }}>{row[xAxisKey]}</h4>
                <div className="w-full h-full flex-grow relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip formatter={(value) => `₹${Number(value).toFixed(2)}`} contentStyle={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-text-muted)', borderRadius: '8px', color: 'var(--color-text)', fontSize: `${0.9 * zoom}rem` }} isAnimationActive={false} />
                      <Legend wrapperStyle={{ fontSize: `${0.9 * zoom}rem` }} />
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={`${40}%`} outerRadius={`${80}%`} label={{ fontSize: `${0.8 * zoom}rem` }} isAnimationActive={false} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto w-full h-full">
        <table className="w-full text-left text-textMain" style={{ fontSize: `${Math.max(0.75, 0.875 * zoom)}rem`, transition: 'all 0.2s' }}>
          <thead>
            <tr className="border-b border-gray-300 dark:border-white/10 text-textMuted">
              <th className="py-4 px-4 font-semibold">{xAxisKey}</th>
              {type !== 'raw' && <th className="py-4 px-4 text-right font-semibold">Income (+)</th>}
              {type !== 'raw' && <th className="py-4 px-4 text-right font-semibold">Expenses (-)</th>}
              
              {type === 'raw' && <th className="py-4 px-4 font-semibold">Type</th>}
              {type === 'raw' && <th className="py-4 px-4 text-right font-semibold">Amount</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => {
              if (type === 'raw') {
                const typeStr = (row.Status || row.type || row.Type || "").toLowerCase();
                const typeClass = typeStr.includes('credit') ? 'text-positive' : typeStr.includes('debit') ? 'text-negative' : 'text-textMuted';

                return (
                  <tr key={idx} className="border-b border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 text-textMain">{row.Date || row.date}</td>
                    <td className={`py-3 px-4 font-medium ${typeClass}`}>{row.Status || row.type || row.Type}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-textMain">
                      {/* FIX: Used ?? so zero amounts don't render as blanks */}
                      {row.Amount ?? row.amount}
                    </td>
                  </tr>
                );
              }
              
              return (
                <tr key={idx} className="border-b border-gray-200 dark:border-white/5 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 text-textMain">{row[xAxisKey]}</td>
                  {/* FIX: Added Number() cast to prevent React crashes if data comes back as strings */}
                  <td className="py-3 px-4 text-right text-positive font-mono">+₹{Number(row['Total Credit'] || 0).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right text-negative font-mono">-₹{Number(row['Total Spend'] || 0).toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const cardContent = (
    <>
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 w-full max-w-full">
        <h3 className="text-xl font-bold text-textMain tracking-wide shrink-0">{title}</h3>
        
        <div className="flex items-center gap-1 sm:gap-2 bg-surface p-1.5 rounded-lg border border-gray-300 dark:border-white/10 backdrop-blur-md overflow-x-auto w-full max-w-full">
          {type !== 'raw' && (
            <>
              <button onClick={() => setView('table')} className={`p-2 rounded-md transition-all ${view === 'table' ? 'bg-primary text-white shadow-lg' : 'text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10'}`} title="Table View"><TableIcon size={18} /></button>
              <button onClick={() => setView('bar')} className={`p-2 rounded-md transition-all ${view === 'bar' ? 'bg-primary text-white shadow-lg' : 'text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10'}`} title="Bar Chart"><BarChart2 size={18} /></button>
              <button onClick={() => setView('line')} className={`p-2 rounded-md transition-all ${view === 'line' ? 'bg-primary text-white shadow-lg' : 'text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10'}`} title="Line Chart"><LineChartIcon size={18} /></button>
              <button onClick={() => setView('pie')} className={`p-2 rounded-md transition-all ${view === 'pie' ? 'bg-primary text-white shadow-lg' : 'text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10'}`} title="Pie Chart"><PieChartIcon size={18} /></button>
              <div className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1"></div>
              <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))} className="p-2 rounded-md text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10 transition-colors" title="Zoom Out (Ctrl -)"><ZoomOut size={18} /></button>
              <button onClick={() => { setZoom(1); setView(view); }} className="px-2 text-xs font-mono font-bold text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10 rounded-md transition-colors" title="Reset Zoom">{Math.round(zoom * 100)}%</button>
              <button onClick={() => setZoom(z => Math.min(z + 0.2, 3))} className="p-2 rounded-md text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10 transition-colors" title="Zoom In (Ctrl +)"><ZoomIn size={18} /></button>
              <div className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1"></div>
            </>
          )}

          <button onClick={downloadReport} className="p-2 text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10 rounded-md transition-colors" title="Download CSV">
            <Download size={18} />
          </button>
          <button onClick={toggleFullscreen} className="p-2 text-textMuted hover:text-textMain hover:bg-black/5 dark:hover:bg-white/10 rounded-md transition-colors" title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </div>
      
      <div className="flex-grow overflow-y-auto w-full items-center justify-center p-2 rounded-xl">
        {renderChart()}
      </div>
    </>
  );

  return (
    <>
      {!isFullscreen && (
        <div ref={cardRef} className="glass-card flex flex-col h-[500px] w-full" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
          {cardContent}
        </div>
      )}
      
      {isFullscreen && (
        <div className="glass-card h-[500px] w-full opacity-0 pointer-events-none" />
      )}

      {isFullscreen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-fade-in">
          <div 
            className="absolute inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm cursor-pointer" 
            onClick={() => setIsFullscreen(false)} 
          />
          <div ref={cardRef} className="relative glass-card bg-background flex flex-col w-full h-full shadow-2xl z-10 overflow-hidden" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
            {cardContent}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}