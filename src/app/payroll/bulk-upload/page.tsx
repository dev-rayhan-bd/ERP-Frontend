'use client';

import React, { useEffect, useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, CheckCircle2, FileCheck, FolderUp, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api-client';

interface EmployeeMediaRow {
  id: string;
  empCode: string;
  empName: string;
  department: string;
  designation: string;
  photoUrl?: string | null;
  media?: {
    photo?: string;
    nominee?: string;
    signature?: string;
    thumb?: string;
  };
}

export default function BulkUploadVaultPage() {
  const [activeType, setActiveType] = useState<'photo' | 'nominee' | 'signature' | 'thumb'>('photo');
  const [dragOver, setDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [employees, setEmployees] = useState<EmployeeMediaRow[]>([]);
  const [lastBatchMsg, setLastBatchMsg] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const fetchEmployeesMedia = async (targetPage = page, targetSearch = searchTerm) => {
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '10',
      });
      if (targetSearch.trim()) params.set('searchTerm', targetSearch.trim());

      const res = await api.get<EmployeeMediaRow[]>(`/payroll/employees?${params.toString()}`);
      const rows = res.data || [];
      setEmployees(rows);
      if (res.meta) {
        setTotalPages(Math.max(1, res.meta.totalPage || 1));
        setTotalItems(res.meta.total || rows.length);
      } else {
        setTotalItems(rows.length);
      }
    } catch {
      // ignore initial load error
    }
  };

  useEffect(() => {
    fetchEmployeesMedia(page, searchTerm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchTerm]);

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
    const rawFiles = filesInput ? Array.from(filesInput) : [];
    const files = rawFiles.filter(isAllowedFile);
    if (rawFiles.length === 0) return;
    if (files.length === 0) {
      setErrorMsg('Please select valid Image, PDF, Excel (.xlsx/.xls), or CSV files.');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    setLastBatchMsg('');
    setProgress({ done: 0, total: files.length });

    let successCount = 0;
    let failCount = 0;
    const CONCURRENCY = 5;
    let cursor = 0;

    const worker = async () => {
      while (cursor < files.length) {
        const idx = cursor++;
        const file = files[idx];
        const baseName = file.name.replace(/\.[^/.]+$/, '').trim().toUpperCase();
        const empCode = baseName || 'EMP-00101';
        try {
          await api.uploadMultipart('/payroll/employees/media', file, { empCode, mediaType: activeType });
          successCount++;
        } catch {
          failCount++;
        } finally {
          setProgress((p) => ({ ...p, done: p.done + 1 }));
        }
      }
    };

    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, () => worker()));
    setLastBatchMsg(
      `Batch completed: ${successCount} uploaded${failCount ? `, ${failCount} failed` : ''}. Syncing employee records...`
    );
    setIsUploading(false);
    setTimeout(() => {
      fetchEmployeesMedia(page, searchTerm);
    }, 1500);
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

      {isUploading && progress.total > 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/30 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-300">
            <span>Uploading &amp; Queueing to BullMQ (5 concurrent workers)...</span>
            <span className="font-mono">
              {progress.done} / {progress.total} ({Math.round((progress.done / progress.total) * 100)}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-blue-200 dark:bg-blue-900">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {lastBatchMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          {lastBatchMsg}
        </div>
      )}

      {/* All Employees Media Status Table + Search & Pagination */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3 overflow-x-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-2.5">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>All Employees Media Coverage ({totalItems} employees)</span>
          </h4>
          <input
            type="text"
            placeholder="Search Emp Code or Name..."
            value={searchTerm}
            onChange={(e) => {
              setPage(1);
              setSearchTerm(e.target.value);
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="py-2 px-2">Emp Code</th>
              <th className="py-2 px-2">Employee Name &amp; Dept</th>
              <th className="py-2 px-2 text-center">Photo</th>
              <th className="py-2 px-2 text-center">Nominee</th>
              <th className="py-2 px-2 text-center">Signature</th>
              <th className="py-2 px-2 text-center">Thumb</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-5 text-center text-slate-400">
                  No employees found.
                </td>
              </tr>
            ) : (
              employees.map((emp) => {
                const photo = emp.media?.photo || emp.photoUrl;
                const renderStatus = (url?: string | null) =>
                  url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 hover:underline dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      Uploaded (View)
                    </a>
                  ) : (
                    <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400 dark:bg-slate-800">
                      Missing
                    </span>
                  );

                return (
                  <tr key={emp.id}>
                    <td className="py-2 px-2 font-mono font-bold text-blue-600">{emp.empCode}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2">
                        {photo ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={photo}
                            alt={emp.empName}
                            className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                          />
                        ) : (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            {emp.empName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-100">{emp.empName}</div>
                          <div className="text-[10px] text-slate-400">
                            {emp.designation} • {emp.department}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-center">{renderStatus(photo)}</td>
                    <td className="py-2 px-2 text-center">{renderStatus(emp.media?.nominee)}</td>
                    <td className="py-2 px-2 text-center">{renderStatus(emp.media?.signature)}</td>
                    <td className="py-2 px-2 text-center">{renderStatus(emp.media?.thumb)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
          <span className="text-slate-500">
            Page {page} of {totalPages} ({totalItems} employees)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
