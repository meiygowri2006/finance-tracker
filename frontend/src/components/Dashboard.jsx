import React, { useMemo } from 'react';
import ReportCard from './ReportCard';

export default function Dashboard({ rawData, monthlyData }) {
  // Use useMemo to generate the Yearly Data from Monthly Data efficiently
  const yearlyData = useMemo(() => {
    if (!monthlyData || monthlyData.length === 0) return [];
    
    // monthlyData usually has "Month" (e.g. "2023-01") and "Total Credit" / "Total Spend"
    const yearMap = {};
    
    monthlyData.forEach(row => {
      // Try to extract year from Month field or Date field depending on backend format
      // Assuming Month format might be "YYYY-MM" or "MM/YYYY" or similar
      const rawMonth = row.Month || "";
      let year = new Date().getFullYear().toString(); // Fallback
      
      // regex to find a 4-digit number starting with 20 (e.g. 2023, 2024)
      const yearMatch = String(rawMonth).match(/(20\d{2})/);
      if (yearMatch) {
        year = yearMatch[1];
      }

      if (!yearMap[year]) {
        yearMap[year] = { Year: year, 'Total Credit': 0, 'Total Spend': 0 };
      }
      
      // FIX: Ensure values are treated as numbers so they add correctly instead of concatenating as strings
      yearMap[year]['Total Credit'] += Number(row['Total Credit'] || 0);
      yearMap[year]['Total Spend'] += Number(row['Total Spend'] || 0);
    });
    
    return Object.values(yearMap).sort((a, b) => a.Year.localeCompare(b.Year));
  }, [monthlyData]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-12 animate-fade-in py-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-textMain mb-2 tracking-tight">Finance Dashboard</h2>
          <p className="text-textMuted">Your comprehensive financial breakdown.</p>
        </div>
      </div>
      
      {/* 1. Yearly Report */}
      <ReportCard 
        title="Yearly Report" 
        data={yearlyData} 
        type="yearly" 
      />

      {/* 2. Monthly Report */}
      <ReportCard 
        title="Monthly Breakdown" 
        data={monthlyData} 
        type="monthly" 
      />

      {/* 3. Raw Transactions */}
      <ReportCard 
        title="Raw Data (Transactions)" 
        data={rawData} 
        type="raw" 
      />
    </div>
  );
}