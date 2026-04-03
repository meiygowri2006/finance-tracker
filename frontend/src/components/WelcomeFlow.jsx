import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, FileSpreadsheet, FileCode2, ChevronDown } from 'lucide-react';

export default function WelcomeFlow({ onStart }) {
  const [format, setFormat] = useState('');
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const fileInputRef = useRef(null);

  const formats = [
    { id: 'csv', label: 'CSV File', icon: <FileSpreadsheet size={18} />, color: 'text-green-500' },
    { id: 'pdf', label: 'PDF Statement', icon: <FileText size={18} />, color: 'text-red-500' },
    { id: 'xml', label: 'XML Backup', icon: <FileCode2 size={18} />, color: 'text-blue-500' }
  ];

  const selectedFormatObj = formats.find(f => f.id === format);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleStart = () => {
    if (!format) {
      alert("Please select a file format first.");
      return;
    }
    if (!file) {
      alert("Please upload a file.");
      return;
    }
    onStart(file, format);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-fade-in w-full max-w-2xl mx-auto text-center transition-colors">
      {/* Title Area */}
      <div className="mb-12 relative">
        <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full"></div>
        <h1 className="text-5xl md:text-7xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-br from-textMain to-textMuted tracking-tight drop-shadow-sm">
          Finance Tracker
        </h1>
        <p className="text-xl text-textMuted max-w-lg mx-auto">
          Intelligently analyze your spending with Antigravity style. Select your format and drop your data payload.
        </p>
      </div>

      <div className="glass-card w-full p-8 max-w-lg animate-slide-up flex flex-col gap-6 relative z-10 transition-colors">
        
        {/* Format Selection Dropdown */}
        <div className="relative text-left">
          <label className="block text-sm font-semibold text-textMuted mb-2">1. Select Format</label>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full bg-surface border border-gray-300 dark:border-white/10 rounded-xl px-4 py-4 flex items-center justify-between text-textMain hover:brightness-95 dark:hover:brightness-110 transition-all focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <div className="flex items-center gap-3">
              {selectedFormatObj ? selectedFormatObj.icon : <div className="w-4 h-4 rounded-full bg-gray-300 dark:bg-white/20"></div>}
              <span className="font-medium">{selectedFormatObj ? selectedFormatObj.label : 'Choose File Type...'}</span>
            </div>
            <ChevronDown size={20} className={`text-textMuted transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-gray-300 dark:border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
              {formats.map(f => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFormat(f.id);
                    setIsDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-4 hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-textMain text-left"
                >
                  <span className={f.color}>{f.icon}</span>
                  <span className="font-medium">{f.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upload Area */}
        <div 
          className={`relative border-2 border-dashed rounded-2xl p-10 mt-2 transition-all duration-300 flex flex-col items-center justify-center gap-4 cursor-pointer
            ${isDragging ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-gray-300 dark:border-white/20 hover:border-primary/50 bg-black/5 dark:bg-black/20 hover:bg-black/10 dark:hover:bg-black/30'}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange} 
            accept={format ? `.${format}` : '*'} 
          />
          
          <div className={`p-4 rounded-full bg-surface border border-gray-300 dark:border-white/10 shadow-lg ${file ? 'text-positive' : 'text-primary'}`}>
            <UploadCloud size={40} className={file ? 'animate-pulse' : ''} />
          </div>
          
          <div className="text-center">
            {file ? (
              <>
                <p className="text-textMain font-semibold text-lg">{file.name}</p>
                <p className="text-textMuted text-sm mt-1">{(file.size / 1024).toFixed(2)} KB • Ready to analyze</p>
              </>
            ) : (
              <>
                <p className="text-textMain font-semibold text-lg">Drag & drop your file</p>
                <p className="text-textMuted text-sm mt-1">or click to browse from your computer</p>
              </>
            )}
          </div>
        </div>

        {/* Start Button */}
        <button 
          onClick={handleStart}
          disabled={!file || !format}
          className="btn-primary mt-4 w-full text-lg py-4 flex items-center justify-center gap-2 group"
        >
          <span>Start Analysis</span>
          <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-primary transition-all">
            <span className="font-bold text-xs">→</span>
          </div>
        </button>

      </div>
    </div>
  );
}
