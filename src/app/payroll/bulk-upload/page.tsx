'use client';

import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, CheckCircle2, FileCheck, FolderUp, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api-client';

interface UploadedMediaRow {
  id: string;
  filename: string;
  empCode: string;
  size: string;
  url: string;
  status: string;
}

export default function BulkUploadVaultPage() {
  const [activeType, setActiveType] = useState<'photo' | 'nominee' | 'signature' | 'thumb'>('photo');
  const [dragOver, setDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadedRows, setUploadedRows] = useState<UploadedMediaRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const isAllowedFile = (file: File) =>
    file.type.startsWith('image/') ||
    file.type === 'application/pdf' ||
    file.type === 'text/csv' ||
    file.type === 'application/vnd.ms-excel' ||
    file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    /\.(jpe?g|png|webp|gif|bmp|pdf|csv|xlsx|xls)$/i.test(file.name);

  const extractFilesFromDrop = async (dt: DataTransfer): Promise<File[]> => {
    const collected: File[] = [];
    const readEntry = (entry: FileSystemEntry): Promise<void> =>
      new Promise((resolve) => {
        if (entry.isFile) {
          (entry as FileSystemFileEntry).file(
            (f) => {
              collected.push(f);
              resolve();
            },
            () => resolve()
          );
        } else if (entry.isDirectory) {
          const reader = (entry as FileSystemDirectoryEntry).createReader();
          const readBatch = () => {
            reader.readEntries(
              async (entries) => {
                if (entries.length === 0) {
                  resolve();
                } else {
                  await Promise.all(entries.map(readEntry));
                  readBatch();
                }
              },
              () => resolve()
            );
          };
          readBatch();
        } else {
          resolve();
        }
      });

    const items = dt.items ? Array.from(dt.items) : [];
    const entries = items
      .map((item) => item.webkitGetAsEntry?.())
      .filter((e): e is FileSystemEntry => Boolean(e));

    if (entries.length > 0) {
      await Promise.all(entries.map(readEntry));
      return collected;
    }
    return Array.from(dt.files || []);
  };

  const handleFilesUpload = async (filesInput: FileList | File[] | null) => {
    const files = filesInput ? Array.from(filesInput) : [];
    if (files.length === 0) return;
    setIsUploading(true);
    setErrorMsg(null);
    const results: UploadedMediaRow[] = [];

    for (const file of files) {
      if (!isAllowedFile(file)) continue;
      const baseName = file.name.replace(/\.[^/.]+$/, '').trim().toUpperCase();
      const empCode = baseName || 'EMP-00101';
      try {
        const res = await api.uploadMultipart<{ id: string; empCode: string; url: string }>(
          '/payroll/employees/media',
          file,
          { empCode, mediaType: activeType }
        );
        results.push({
          id: res.data.id,
          filename: file.name,
          empCode: res.data.empCode,
          size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
          url: res.data.url,
          status: 'Uploaded & Linked',
        });
      } catch (err) {
        results.push({
          id: `${file.name}-${Date.now()}`,
          filename: file.name,
          empCode,
          size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
          url: '',
          status: err instanceof Error ? `Failed: ${err.message}` : 'Upload Failed',
        });
      }
    }

    if (results.length === 0) {
      setErrorMsg('Please select valid Image, PDF, Excel (.xlsx/.xls), or CSV files.');
    } else {
      setUploadedRows((prev) => [...results, ...prev]);
    }
    setIsUploading(false);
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
        onDrop={async (e) => {
          e.preventDefault();
          setDragOver(false);
          const droppedFiles = await extractFilesFromDrop(e.dataTransfer);
          await handleFilesUpload(droppedFiles);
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

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.csv,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            handleFilesUpload(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          // @ts-expect-error webkitdirectory is supported in Chromium/WebKit browsers
          webkitdirectory=""
          className="hidden"
          onChange={(e) => {
            handleFilesUpload(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700 disabled:opacity-60"
          >
            {isUploading ? 'Uploading Media...' : 'Select Files'}
          </button>
          <button
            type="button"
            disabled={isUploading}
            onClick={() => folderInputRef.current?.click()}
            className="rounded-lg border border-blue-600 bg-white px-4 py-2 text-xs font-bold text-blue-600 shadow-sm hover:bg-blue-50 disabled:opacity-60 dark:bg-slate-900 dark:text-blue-400"
          >
            Select Folder
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Uploaded Results Table */}
      {uploadedRows.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Successfully Batch-Processed ({uploadedRows.length} items)</span>
            </h4>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="py-2">Filename</th>
                <th className="py-2">Matched Employee Code</th>
                <th className="py-2">File Size</th>
                <th className="py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {uploadedRows.map((m, idx) => (
                <tr key={`${m.id}-${idx}`}>
                  <td className="py-2 font-mono font-bold text-blue-600">
                    {m.url ? (
                      <a href={m.url} target="_blank" rel="noreferrer" className="hover:underline">
                        {m.filename}
                      </a>
                    ) : (
                      m.filename
                    )}
                  </td>
                  <td className="py-2 font-semibold text-slate-800 dark:text-slate-100">{m.empCode}</td>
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
