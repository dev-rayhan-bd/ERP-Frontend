// Standardized Garments Factory Summary Print & Excel Export Engine
// Produces landscape summary sheets matching factory Cut-Off / WIP / Payroll Excel reports:
// - Top Left meta + color-coded alert strip
// - Top Right color-coded KPI summary grid
// - Full-width cyan section banner
// - Full-bordered wrapped-header table with yellow/green/cyan status highlighting

export type ReportTone =
  | 'normal'
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'magenta'
  | 'orange'
  | 'red'
  | 'blue';

export interface ReportKpiItem {
  label: string;
  value: string | number;
  tone?: ReportTone;
}

export interface ReportColumn {
  header: string;
  align?: 'left' | 'center' | 'right';
}

export interface ReportRow {
  cells: Array<string | number>;
  rowTone?: ReportTone;
  cellTones?: Record<number, ReportTone>;
}

export interface GarmentsReportConfig {
  companyName?: string;
  headerTag: string;
  periodLabel: string;
  subPeriodLabel?: string;
  bannerTitle: string;
  alerts?: ReportKpiItem[];
  kpis: ReportKpiItem[];
  columns: ReportColumn[];
  rows: ReportRow[];
  orientation?: 'landscape' | 'portrait';
}

const TONE_BG: Record<ReportTone, string> = {
  normal: '#ffffff',
  yellow: '#ffff00',
  green: '#00ff00',
  cyan: '#00ffff',
  magenta: '#ff66ff',
  orange: '#ffa500',
  red: '#ff4d4d',
  blue: '#d8e6f8',
};

const TONE_TEXT: Record<ReportTone, string> = {
  normal: '#000000',
  yellow: '#000000',
  green: '#000000',
  cyan: '#000000',
  magenta: '#000000',
  orange: '#000000',
  red: '#ffffff',
  blue: '#0f172a',
};

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildGarmentsReportHtml(
  config: GarmentsReportConfig,
  forExcel = false
): string {
  const totalCols = Math.max(config.columns.length, 6);
  const orientation = config.orientation || 'landscape';
  const leftCols = Math.max(2, Math.floor(totalCols * 0.45));
  const rightLabelSpan = Math.max(2, Math.floor((totalCols - leftCols) * 0.6));
  const rightValSpan = Math.max(1, totalCols - leftCols - rightLabelSpan);
  const generatedOn = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const maxHeaderRows = Math.max(3, config.kpis.length, (config.alerts?.length || 0) + 2);
  const headerRowsHtml: string[] = [];

  for (let i = 0; i < maxHeaderRows; i++) {
    const alertItem = i >= 1 ? config.alerts?.[i - 1] : undefined;
    const kpiItem = config.kpis[i];

    let leftCells = '';
    if (i === 0) {
      leftCells = `
        <td colspan="2" style="font-size:15px;font-weight:900;padding:4px 8px;text-align:left;border:none;color:#000;">
          ${esc(config.headerTag)}
        </td>
        <td colspan="${Math.max(1, leftCols - 2)}" style="font-size:11px;font-weight:700;padding:4px 8px;text-align:left;border:none;color:#334155;">
          ${esc(config.companyName || 'REGARDS FASHION LTD.')} &bull; ${esc(generatedOn)}
        </td>
      `;
    } else if (i === 1 && !alertItem) {
      leftCells = `
        <td style="font-size:11px;font-weight:700;padding:3px 8px;border:none;">Period / Ref:</td>
        <td colspan="${leftCols - 1}" style="font-size:11px;font-weight:800;padding:3px 8px;border:none;">${esc(config.periodLabel)}</td>
      `;
    } else if (alertItem) {
      const aTone = alertItem.tone || 'green';
      const firstLabel = i === 1 ? config.periodLabel : i === 2 ? config.subPeriodLabel || '' : '';
      const alertLabelSpan = Math.max(1, leftCols - 2);
      leftCells = `
        <td style="font-size:11px;font-weight:700;padding:3px 8px;border:none;white-space:nowrap;">
          ${esc(firstLabel)}
        </td>
        <td colspan="${alertLabelSpan}" style="background:${TONE_BG[aTone]};color:${TONE_TEXT[aTone]};font-size:11px;font-weight:800;padding:3px 8px;border:1px solid #000;text-align:left;">
          ${esc(alertItem.label)}
        </td>
        <td style="background:${TONE_BG[aTone === 'green' ? 'red' : aTone]};color:${TONE_TEXT[aTone === 'green' ? 'red' : aTone]};font-size:12px;font-weight:900;padding:3px 8px;border:1px solid #000;text-align:center;">
          ${esc(alertItem.value)}
        </td>
      `;
    } else {
      const text = i === 2 && config.subPeriodLabel ? config.subPeriodLabel : '';
      leftCells = `<td colspan="${leftCols}" style="font-size:11px;font-weight:700;padding:3px 8px;border:none;">${esc(text)}</td>`;
    }

    let rightCells = '';
    if (kpiItem) {
      const kTone = kpiItem.tone || 'cyan';
      rightCells = `
        <td colspan="${rightLabelSpan}" style="font-size:11px;font-weight:800;padding:3px 8px;text-align:right;border:1px solid #000;background:#ffffff;color:#000;">
          ${esc(kpiItem.label)}
        </td>
        <td colspan="${rightValSpan}" style="background:${TONE_BG[kTone]};color:${TONE_TEXT[kTone]};font-size:11px;font-weight:900;padding:3px 8px;text-align:center;border:1px solid #000;">
          ${esc(kpiItem.value)}
        </td>
      `;
    } else {
      rightCells = `<td colspan="${Math.max(1, totalCols - leftCols)}" style="border:none;"></td>`;
    }

    headerRowsHtml.push(`<tr>${leftCells}${rightCells}</tr>`);
  }

  const thHtml = config.columns
    .map(
      (col) => `
      <th style="border:1px solid #000;background:#f8fafc;color:#000;font-size:10px;font-weight:800;padding:6px 5px;text-align:${col.align || 'center'};white-space:normal;word-break:break-word;vertical-align:middle;">
        ${esc(col.header)}
      </th>`
    )
    .join('');

  const rowsHtml = config.rows
    .map((row) => {
      const baseTone = row.rowTone || 'normal';
      const tds = config.columns
        .map((col, cIdx) => {
          const tone = row.cellTones?.[cIdx] || baseTone;
          const val = row.cells[cIdx] ?? '';
          return `
            <td style="border:1px solid #000;background:${TONE_BG[tone]};color:${TONE_TEXT[tone]};font-size:10px;font-weight:${tone === 'normal' ? '500' : '700'};padding:4px 5px;text-align:${col.align || 'center'};vertical-align:middle;">
              ${esc(val)}
            </td>`;
        })
        .join('');
      return `<tr>${tds}</tr>`;
    })
    .join('');

  const footerSignHtml = forExcel
    ? ''
    : `
      <div style="margin-top:26px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px;font-size:10px;text-align:center;">
        <div style="border-top:1px solid #000;padding-top:4px;font-weight:700;">Prepared By</div>
        <div style="border-top:1px solid #000;padding-top:4px;font-weight:700;">Checked By (Dept. Head)</div>
        <div style="border-top:1px solid #000;padding-top:4px;font-weight:700;">Verified By (Accounts/IE)</div>
        <div style="border-top:1px solid #000;padding-top:4px;font-weight:700;">Approved By (GM / MD)</div>
      </div>
    `;

  return `<!DOCTYPE html>
<html${forExcel ? ' xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"' : ''}>
<head>
<meta charset="utf-8" />
<title>${esc(config.bannerTitle)}</title>
${
  forExcel
    ? `<!--[if gte mso 9]><xml>
<x:ExcelWorkbook>
  <x:ExcelWorksheets>
    <x:ExcelWorksheet>
      <x:Name>${esc(config.headerTag.slice(0, 28) || 'Summary')}</x:Name>
      <x:WorksheetOptions>
        <x:Print>
          <x:ValidPrinterInfo/>
          <x:HorizontalResolution>600</x:HorizontalResolution>
          <x:VerticalResolution>600</x:VerticalResolution>
        </x:Print>
        <x:PageSetup>
          <x:Layout x:Orientation="${orientation === 'landscape' ? 'Landscape' : 'Portrait'}"/>
        </x:PageSetup>
        <x:Selected/>
        <x:ProtectContents>False</x:ProtectContents>
      </x:WorksheetOptions>
    </x:ExcelWorksheet>
  </x:ExcelWorksheets>
</x:ExcelWorkbook>
</xml><![endif]-->`
    : ''
}
<style>
  @page {
    size: ${orientation};
    margin: 8mm;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body {
    margin: 0;
    padding: ${forExcel ? '0' : '10px'};
    background: #ffffff;
    color: #000000;
    font-family: Calibri, Arial, Helvetica, sans-serif;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    table-layout: auto;
  }
</style>
</head>
<body>
  <table cellpadding="0" cellspacing="0">
    <thead>
      ${headerRowsHtml.join('')}
      <tr>
        <td colspan="${totalCols}" style="height:6px;border:none;"></td>
      </tr>
      <tr>
        <td colspan="${totalCols}" style="background:#b2ffff;color:#000000;border:1.5px solid #000;text-align:center;font-size:15px;font-weight:900;letter-spacing:0.4px;padding:6px 10px;">
          ${esc(config.bannerTitle)}
        </td>
      </tr>
      <tr>
        ${thHtml}
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  ${footerSignHtml}
</body>
</html>`;
}

export function printGarmentsReport(config: GarmentsReportConfig): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const html = buildGarmentsReportHtml(config, false);

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      iframe.remove();
    }, 1000);
  };

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    cleanup();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  setTimeout(triggerPrint, 180);
}

export function downloadGarmentsExcel(
  config: GarmentsReportConfig,
  filePrefix: string
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const html = buildGarmentsReportHtml(config, true);
  const blob = new Blob(['\ufeff', html], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = filePrefix.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `${safeName || 'RegardsERP-Report'}-${dateStr}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
