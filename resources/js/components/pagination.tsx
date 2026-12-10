import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

interface PaginationProps {
    links: PaginationLink[];
    className?: string;
}

/**
 * Renders Laravel-style paginator links.
 * Pass the `links` array from a paginated Inertia response.
 */
export function Pagination({ links, className = '' }: PaginationProps) {
    // Hide when there's only 1 page (links array has 3 items: prev, page 1, next)
    if (!links || links.length <= 3) return null;

    return (
        <div className={`flex flex-wrap items-center justify-center gap-1 py-4 ${className}`}>
            {links.map((link, i) => {
                const isPrev = i === 0;
                const isNext = i === links.length - 1;

                // Strip HTML entities from label
                const rawLabel = link.label
                    .replace(/&laquo;\s*/g, '')
                    .replace(/\s*&raquo;/g, '')
                    .trim();

                if (!link.url) {
                    return (
                        <span
                            key={i}
                            className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg px-2 text-xs font-medium text-[#1B4332]/40 dark:text-[#D4AF37]/40 select-none"
                            aria-disabled="true"
                        >
                            {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> : isNext ? <ChevronRight className="h-3.5 w-3.5" /> : rawLabel}
                        </span>
                    );
                }

                return (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        className={`inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
                            link.active
                                ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white shadow'
                                : 'bg-white dark:bg-[#181B19] border border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27]'
                        }`}
                    >
                        {isPrev ? <ChevronLeft className="h-3.5 w-3.5" /> : isNext ? <ChevronRight className="h-3.5 w-3.5" /> : rawLabel}
                    </Link>
                );
            })}
        </div>
    );
}
