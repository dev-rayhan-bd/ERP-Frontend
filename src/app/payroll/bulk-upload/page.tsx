'use client';

import React, { useState } from 'react';
import { UploadCloud, Image as ImageIcon, CheckCircle2, FileCheck, FolderUp, AlertCircle } from 'lucide-react';

export default function BulkUploadVaultPage() {
  const [activeType, setActiveType] = useState<'photo' | 'nominee' | 'signature' | 'thumb'>('photo');
  const [dragOver, setDragOver] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);

  const mockUploaded = [
    { filename: 'EMP-00101.jpg', empName: 'Md. Nazrul Islam', size: '124 KB', status: 'Matched & Replaced' },
    { filename: 'EMP-00102.jpg', empName: 'Md. Al-Amin', size: '110 KB', status: 'Matched & Replaced' },
    { filename: 'EMP-00105.jpg', empName: 'Nasima Akter', size: '145 KB', status: 'Matched & Replaced' },
  ];

  const handleSimulateUpload = () => {
    setUploadedCount(mockUploaded.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Bulk Biometric & Image Vault Uploader</h1>
            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
              Batch Media Vault
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Folder drag-and-drop batch upload. Files are automatically matched to employees by filename (e.g. <code>EMP-00101.jpg</code>).
          </p>
        </div>

        {/* 4 Mode Tabs */}
        <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <button
            onClick={() => setActiveType('photo')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeType === 'photo' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Employee Photo
          </button>
          <button
            onClick={() => setActiveType('nominee')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeType === 'nominee' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Nominee Image
          </button>
          <button
            onClick={() => setActiveType('signature')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeType === 'signature' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Digital Signature
          </button>
          <button
            onClick={() => setActiveType('thumb')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeType === 'thumb' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Thumb Biometric
          </button>
        </div>
      </div>

      {/* Drag & Drop Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleSimulateUpload();
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
          dragOver
            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
            : 'border-slate-300 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50'
        }`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 mb-3 shadow-sm">
          <FolderUp className="h-7 w-7" />
        </div>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
          Drag and drop entire folder of {activeType.toUpperCase()} files here
        </h3>
        <p className="mt-1 text-xs text-slate-500 max-w-sm">
          Supports subfolders. Naming rule: Filename must equal Employee Code (e.g., <code>EMP-00101.jpg</code> or <code>EMP-00101.png</code>).
        </p>

        <button
          onClick={handleSimulateUpload}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700"
        >
          Select Folder or Files
        </button>
      </div>

      {/* Uploaded Results Table */}
      {uploadedCount > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Successfully Batch-Processed ({uploadedCount} items)</span>
            </h4>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-2">Filename</th>
                <th className="py-2">Matched Employee</th>
                <th className="py-2">File Size</th>
                <th className="py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockUploaded.map((m, idx) => (
                <tr key={idx}>
                  <td className="py-2 font-mono font-bold text-blue-600">{m.filename}</td>
                  <td className="py-2 font-semibold text-slate-800 dark:text-slate-100">{m.empName}</td>
                  <td className="py-2 text-slate-500">{m.size}</td>
                  <td className="py-2 text-center text-emerald-600 font-bold">{m.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
