import { Button } from '@/components/ui/button';
import { downloadCsv, printReportHtml } from '@/lib/report-utils';
import { Download, FileSpreadsheet, Printer, X } from 'lucide-react';

export type ReportPayload = {
    title: string;
    subtitle: string;
    filename: string;
    headers: string[];
    rows: (string | number)[][];
    summary?: { label: string; value: string }[];
};

type Props = {
    report: ReportPayload | null;
    onClose: () => void;
};

export function ReportModal({ report, onClose }: Props) {
    if (!report) return null;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-2xl"
            >
                {/* Modal Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-[#2A2F2C] bg-[#FAF9F6] dark:bg-[#141715] px-6 py-4">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] text-[#D4AF37]">
                            <FileSpreadsheet className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-serif text-xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                {report.title}
                            </h3>
                            <p className="text-xs text-[#5C5852] dark:text-[#A3A39E]">
                                {report.subtitle} &bull; {report.rows.length} record{report.rows.length === 1 ? '' : 's'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => downloadCsv(report.filename, report.headers, report.rows)}
                            className="border-[#E5E0D8] dark:border-[#2A2F2C] text-xs h-8 px-3"
                        >
                            <Download className="h-3.5 w-3.5 mr-1.5" />
                            Export CSV
                        </Button>
                        <Button
                            type="button"
                            onClick={() =>
                                printReportHtml(
                                    report.title,
                                    report.subtitle,
                                    report.headers,
                                    report.rows,
                                    report.summary
                                )
                            }
                            className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] dark:hover:bg-[#34A874] text-white text-xs h-8 px-3"
                        >
                            <Printer className="h-3.5 w-3.5 mr-1.5" />
                            Print Report
                        </Button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="ml-1 rounded-lg p-1.5 text-[#5C5852] hover:bg-[#E5E0D8]/50 dark:hover:bg-[#2A2F2C]"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Summary Strip */}
                {report.summary && report.summary.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-[#E5E0D8] dark:border-[#2A2F2C] bg-[#F2EFE9]/50 dark:bg-[#1E221F]/60 px-6 py-4">
                        {report.summary.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] px-3.5 py-2.5"
                            >
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#5C5852] dark:text-[#A3A39E]">
                                    {item.label}
                                </span>
                                <span className="mt-0.5 block font-mono text-base font-bold text-[#1B4332] dark:text-[#D4AF37]">
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Report Table Body */}
                <div className="flex-1 overflow-auto p-6">
                    {report.rows.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E5E0D8] dark:border-[#2A2F2C] p-12 text-center text-sm text-[#5C5852] dark:text-[#A3A39E]">
                            No records match this report category.
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C]">
                            <table className="w-full text-left text-xs sm:text-sm">
                                <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-[11px] uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    <tr>
                                        {report.headers.map((h) => (
                                            <th key={h} className="px-4 py-3 font-semibold">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                    {report.rows.map((row, idx) => (
                                        <tr
                                            key={idx}
                                            className="hover:bg-[#FAF9F6] dark:hover:bg-[#222623]/60 transition"
                                        >
                                            {row.map((cell, cIdx) => (
                                                <td
                                                    key={cIdx}
                                                    className="px-4 py-3 text-[#161614] dark:text-[#F4F4F0] whitespace-nowrap"
                                                >
                                                    {cell}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
