export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
    const escapeCell = (cell: string | number) => {
        const str = String(cell ?? '');
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const csvContent = [
        headers.map(escapeCell).join(','),
        ...rows.map((r) => r.map(escapeCell).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function printReportHtml(title: string, subtitle: string, headers: string[], rows: (string | number)[][], summaryLines: { label: string; value: string }[] = []) {
    const win = window.open('', '_blank', 'width=960,height=720');
    if (!win) return;

    const summaryHtml = summaryLines.length
        ? `<div class="summary">${summaryLines
              .map((s) => `<div class="stat"><span>${s.label}</span><strong>${s.value}</strong></div>`)
              .join('')}</div>`
        : '';

    const tableRows = rows
        .map((r) => `<tr>${r.map((c) => `<td>${String(c ?? '')}</td>`).join('')}</tr>`)
        .join('');

    win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${title} — WOODCRAFT Report</title>
            <style>
                body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #161614; }
                .header { border-bottom: 2px solid #1B4332; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
                .brand { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #1B4332; }
                h1 { margin: 4px 0 0; font-size: 22px; }
                .sub { margin: 4px 0 0; font-size: 12px; color: #5C5852; }
                .date { font-size: 11px; color: #5C5852; }
                .summary { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
                .stat { border: 1px solid #E5E0D8; border-radius: 8px; padding: 10px 16px; background: #FAF9F6; }
                .stat span { display: block; font-size: 10px; text-transform: uppercase; color: #5C5852; font-weight: 600; }
                .stat strong { font-size: 16px; color: #1B4332; }
                table { width: 100%; border-collapse: collapse; font-size: 12px; }
                th { text-align: left; background: #F2EFE9; color: #1B4332; padding: 10px 12px; border-bottom: 1px solid #D8C7AF; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em; }
                td { padding: 9px 12px; border-bottom: 1px solid #E5E0D8; }
                tr:nth-child(even) td { background: #FAF9F6; }
            </style>
        </head>
        <body>
            <div class="header">
                <div>
                    <div class="brand">WOODCRAFT Atelier &amp; Studio</div>
                    <h1>${title}</h1>
                    <p class="sub">${subtitle}</p>
                </div>
                <div class="date">Generated: ${new Date().toLocaleString('en-PH')}</div>
            </div>
            ${summaryHtml}
            <table>
                <thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
                <tbody>${tableRows || '<tr><td colspan="' + headers.length + '">No records found.</td></tr>'}</tbody>
            </table>
            <script>window.onload = () => { window.print(); };</script>
        </body>
        </html>
    `);
    win.document.close();
}
