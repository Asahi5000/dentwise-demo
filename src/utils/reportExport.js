import { strToU8, zipSync } from 'fflate'
import { dateRangeLabel } from './reportsAnalytics.js'

function xmlEscape(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function columnName(index) {
  let number = index + 1
  let name = ''
  while (number) {
    const remainder = (number - 1) % 26
    name = String.fromCharCode(65 + remainder) + name
    number = Math.floor((number - 1) / 26)
  }
  return name
}

function worksheetCell(value, reference) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `<c r="${reference}"><v>${value}</v></c>`
  }
  if (typeof value === 'boolean') {
    return `<c r="${reference}" t="b"><v>${value ? 1 : 0}</v></c>`
  }
  return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`
}

export function createReportsWorkbook({ title, range, rows }) {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('There is no report data to export')
  const headers = Object.keys(rows[0])
  if (!headers.length) throw new Error('The selected report has no exportable columns')
  const matrix = [
    [title],
    [`Reporting period: ${dateRangeLabel(range)}`],
    [`Generated: ${new Date().toLocaleString()}`],
    [],
    headers,
    ...rows.map((row) => headers.map((header) => row[header])),
  ]
  const sheetRows = matrix.map((row, rowIndex) => {
    const cells = row.map((value, columnIndex) => worksheetCell(value, `${columnName(columnIndex)}${rowIndex + 1}`)).join('')
    return `<row r="${rowIndex + 1}">${cells}</row>`
  }).join('')
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`
  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets></workbook>`
  const files = {
    '[Content_Types].xml': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'),
    '_rels/.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    'xl/workbook.xml': strToU8(workbook),
    'xl/_rels/workbook.xml.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'),
    'xl/worksheets/sheet1.xml': strToU8(sheet),
  }
  return zipSync(files, { level: 6 })
}

export function downloadReportsWorkbook({ title, range, rows }) {
  const blob = new Blob([createReportsWorkbook({ title, range, rows })], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'report'}.xlsx`
  link.click()
  URL.revokeObjectURL(url)
}

function htmlEscape(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;')
}

export function printReport({ title, range, rows }) {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('There is no report data to print')
  const headers = Object.keys(rows[0])
  const bodyRows = rows.map((row) => `<tr>${headers.map((header) => `<td>${htmlEscape(row[header])}</td>`).join('')}</tr>`).join('')
  const printWindow = window.open('', '_blank', 'width=1100,height=800')
  if (!printWindow) throw new Error('Allow pop-ups to print or save this report as PDF')
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${htmlEscape(title)}</title><style>body{font-family:Arial,sans-serif;margin:32px;color:#172033}h1{margin-bottom:4px}p{color:#64748b;font-size:13px}table{border-collapse:collapse;width:100%;margin-top:24px}th,td{text-align:left;padding:9px;border-bottom:1px solid #dbe3ee;font-size:12px}th{background:#f1f5f9;font-weight:700}@media print{body{margin:12mm}tr{break-inside:avoid}}</style></head><body><h1>${htmlEscape(title)}</h1><p>Reporting period: ${htmlEscape(dateRangeLabel(range))}</p><p>Generated: ${htmlEscape(new Date().toLocaleString())}</p><table><thead><tr>${headers.map((header) => `<th>${htmlEscape(header)}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`)
  printWindow.document.close()
}
