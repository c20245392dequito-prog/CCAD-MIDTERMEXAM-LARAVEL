import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

function FlashBanner({
    message,
    type,
}: {
    message: string;
    type: 'success' | 'error';
}) {
    const [visible, setVisible] = useState(true);
    const [fading, setFading] = useState(false);

    useEffect(() => {
        // Begin fade-out at 4 s, fully gone at 5 s
        const fadeTimer = setTimeout(() => setFading(true), 4000);
        const removeTimer = setTimeout(() => setVisible(false), 5000);
        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(removeTimer);
        };
    }, []);

    if (!visible) return null;

    const isSuccess = type === 'success';

    return (
        <div
            className={`mx-4 sm:mx-6 lg:mx-8 mt-4 flex items-start gap-3 rounded-xl border p-4 text-sm shadow-sm transition-opacity duration-700 ${
                fading ? 'opacity-0' : 'opacity-100'
            } ${
                isSuccess
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
        >
            {isSuccess ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
                <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <span className="flex-1">{message}</span>
            <button
                onClick={() => setVisible(false)}
                className={`shrink-0 rounded p-0.5 hover:bg-black/10 transition ${
                    isSuccess ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
                aria-label="Dismiss"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}) {
    const { flash } = usePage<SharedData>().props;

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {flash?.success && <FlashBanner message={flash.success} type="success" />}
                {flash?.error && <FlashBanner message={flash.error} type="error" />}
                {children}
            </AppContent>
        </AppShell>
    );
}
