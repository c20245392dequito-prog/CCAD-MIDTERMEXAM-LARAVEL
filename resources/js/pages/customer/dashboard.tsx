import AppLayout from '@/layouts/app-layout';
import { FurnitureImage } from '@/components/furniture-image';
import { ReportModal, type ReportPayload } from '@/components/report-modal';
import { Head, Link } from '@inertiajs/react';
import {
    Armchair,
    Clock,
    FileText,
    Hammer,
    Plus,
    Sparkles,
    CheckCircle2,
    ArrowRight,
    Eye,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
    id: number;
    total_price: string;
    deposit_paid: string;
    manufacturing_status: string;
    deposit_verified: boolean;
    created_at: string;
    custom_dimensions: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
};

type FurnitureModel = {
    id: number;
    name: string;
    description: string | null;
    base_cost: string;
    image_url?: string | null;
    image_fit?: 'cover' | 'contain';
    image_position?: string;
    image_zoom?: number;
};

type Props = {
    totalOrders: number;
    pendingOrders: number;
    productionOrders: number;
    completedOrders: number;
    recentOrders: Order[];
    allOrders?: Order[];
    featuredModels: FurnitureModel[];
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(val));

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'In Production':
            return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'Completed':
            return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case 'Cancelled':
            return 'bg-rose-100 text-rose-800 border-rose-200';
        default:
            return 'bg-amber-100 text-amber-800 border-amber-200';
    }
};

export default function CustomerDashboard({
    totalOrders,
    pendingOrders,
    productionOrders,
    completedOrders,
    recentOrders,
    allOrders = [],
    featuredModels,
}: Props) {
    const [activeReport, setActiveReport] = useState<ReportPayload | null>(null);

    const openCustomerReport = (type: 'all' | 'pending' | 'production' | 'completed') => {
        const formatStatus = (s: string) => (s === 'In Production' ? 'Still on Customization' : s);
        const headers = ['Order ID', 'Furniture Model', 'Wood & Finish', 'Dimensions', 'Deposit Paid', 'Total Price', 'Deposit Status', 'Order Status'];
        const mapRow = (o: Order) => [
            `#${o.id}`,
            o.furniture_model?.name ?? 'Standard Model',
            `${o.wood_type?.name ?? '—'} / ${o.finish?.color_name ?? '—'}`,
            o.custom_dimensions,
            money(o.deposit_paid),
            money(o.total_price),
            o.deposit_verified ? 'Verified' : 'Pending Verification',
            formatStatus(o.manufacturing_status),
        ];

        const config = {
            all: {
                list: allOrders,
                title: 'My Custom Orders Summary',
                sub: 'All bespoke furniture orders placed under your account',
                file: 'my-total-orders-report.csv',
            },
            pending: {
                list: allOrders.filter((o) => o.manufacturing_status === 'Pending'),
                title: 'Pending Review Orders',
                sub: 'Orders awaiting 40% deposit verification',
                file: 'my-pending-orders-report.csv',
            },
            production: {
                list: allOrders.filter((o) => o.manufacturing_status === 'In Production'),
                title: 'Still on Customization Orders',
                sub: 'Pieces currently being crafted in the workshop',
                file: 'my-active-customization-report.csv',
            },
            completed: {
                list: allOrders.filter((o) => o.manufacturing_status === 'Completed'),
                title: 'Completed Furniture Orders',
                sub: 'Finished custom pieces ready or delivered',
                file: 'my-completed-orders-report.csv',
            },
        }[type];

        setActiveReport({
            title: config.title,
            subtitle: config.sub,
            filename: config.file,
            headers,
            rows: config.list.map(mapRow),
            summary: [
                { label: 'Orders', value: String(config.list.length) },
                { label: 'Total Value', value: money(config.list.reduce((s, o) => s + Number(o.total_price), 0)) },
                { label: 'Deposits Paid', value: money(config.list.reduce((s, o) => s + Number(o.deposit_paid), 0)) },
            ],
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Customer Portal', href: '/customer/dashboard' },
                { title: 'Overview', href: '/customer/dashboard' },
            ]}
        >
            <Head title="Customer Dashboard — WOODCRAFT" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Welcome Banner */}
                    <div className="relative overflow-hidden rounded-2xl bg-[#12211A] dark:bg-[#16261E] p-8 text-[#F4F0E8] shadow-md">
                        <div className="relative z-10 max-w-2xl">
                            <span className="inline-block rounded-full bg-[#1B4332] dark:bg-[#2D6A4F]/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#B68D40] dark:text-[#D4AF37]">
                                WOODCRAFT Bespoke Experience
                            </span>
                            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F0E8]">
                                Welcome to Your Furniture Studio
                            </h1>
                            <p className="mt-2 text-sm sm:text-base text-[#B68D40] dark:text-[#D4AF37]/80 leading-relaxed">
                                Customize handcrafted solid wood furniture, submit precise dimension requirements, and watch your orders transition through our active workshop.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link
                                    href="/customer/customize"
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#8e6d4f] transition"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    Customize Furniture
                                </Link>
                                <Link
                                    href="/customer/furniture"
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0D8]/60 dark:border-[#2A2F2C] bg-[#12211A] dark:bg-[#16261E]/50 px-5 py-2.5 text-sm font-semibold text-[#B68D40] dark:text-[#D4AF37] hover:bg-[#12211A] dark:bg-[#16261E] hover:text-white transition"
                                >
                                    <Armchair className="h-4 w-4" />
                                    Browse Catalog
                                </Link>
                            </div>
                        </div>

                        {/* Background subtle decoration */}
                        <div className="absolute -right-10 -bottom-10 opacity-10 text-white select-none pointer-events-none">
                            <Armchair className="h-72 w-72" />
                        </div>
                    </div>

                    {/* Quick Metric Cards (Clickable Reports) */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <button
                            type="button"
                            onClick={() => openCustomerReport('all')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-[#1B4332] dark:hover:border-[#D4AF37] hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Total Orders
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37]">
                                    <Plus className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Placed under your account</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openCustomerReport('pending')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-amber-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Pending Review
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                    <Clock className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{pendingOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Awaiting deposit verification</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openCustomerReport('production')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-blue-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Still on Customization
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                    <Hammer className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{productionOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Active in workshop</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openCustomerReport('completed')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-emerald-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Completed
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{completedOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Ready or delivered</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>
                    </div>

                    {/* Recent Orders Section */}
                    <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8]/80 dark:border-[#2A2F2C] p-6">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#161614] dark:text-[#F4F4F0]">Your Recent Orders</h2>
                                <p className="text-xs text-[#1B4332] dark:text-[#D4AF37] mt-0.5">
                                    Real-time progress and manufacturing status
                                </p>
                            </div>
                            <Link
                                href="/customer/orders"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614] dark:text-[#F4F4F0]"
                            >
                                View All Orders
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {recentOrders.length === 0 ? (
                            <div className="p-12 text-center">
                                <Armchair className="mx-auto h-12 w-12 text-[#B68D40] dark:text-[#D4AF37]" />
                                <h3 className="mt-3 font-semibold text-[#161614] dark:text-[#F4F4F0]">No custom orders placed yet</h3>
                                <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                    Select a furniture model from our catalog and customize it to your exact specifications.
                                </p>
                                <Link
                                    href="/customer/customize"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#12211A] dark:bg-[#16261E] transition"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    Configure an Order
                                </Link>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F2EFE9]/60 dark:bg-[#1E221F]/80 text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Furniture Model</th>
                                            <th className="px-6 py-4">Wood & Finish</th>
                                            <th className="px-6 py-4">Total Cost</th>
                                            <th className="px-6 py-4">Deposit Status</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                        {recentOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition">
                                                <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">
                                                    #{order.id}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#161614] dark:text-[#F4F4F0]">
                                                    {order.furniture_model?.name ?? 'Bespoke Model'}
                                                </td>
                                                <td className="px-6 py-4 text-[#1B4332] dark:text-[#D4AF37]">
                                                    {order.wood_type?.name ?? 'Standard'} &bull; {order.finish?.color_name ?? 'Natural'}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#161614] dark:text-[#F4F4F0]">
                                                    {money(order.total_price)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {order.deposit_verified ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Verified ({money(order.deposit_paid)})
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                                                            Pending ({money(order.deposit_paid)})
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-semibold ${getStatusBadge(order.manufacturing_status)}`}>
                                                        {order.manufacturing_status === 'In Production'
                                                            ? 'Still on Customization'
                                                            : order.manufacturing_status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={`/customer/orders/${order.id}/track`}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] px-3 py-1.5 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:border-[#1B4332] dark:border-[#34A874] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27] transition"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Track
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Featured Furniture Collection */}
                    <div>
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#161614] dark:text-[#F4F4F0]">Featured Collection</h2>
                                <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">Handcrafted models ready for customized dimensions</p>
                            </div>
                            <Link
                                href="/customer/furniture"
                                className="text-sm font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614] dark:text-[#F4F4F0]"
                            >
                                Explore Entire Catalog &rarr;
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {featuredModels.map((model) => (
                                <div
                                    key={model.id}
                                    className="flex flex-col justify-between rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:shadow-md transition"
                                >
                                    <div>
                                        <FurnitureImage
                                            model={model}
                                            className="h-36 w-full rounded-xl border border-[#E5E0D8]/60 dark:border-[#2A2F2C]"
                                            iconClassName="h-16 w-16 opacity-70"
                                        />
                                        <h3 className="mt-4 font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">{model.name}</h3>
                                        <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37] line-clamp-2">
                                            {model.description || 'Premium solid wood craftsmanship built for longevity.'}
                                        </p>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-[#E5E0D8]/60 dark:border-[#2A2F2C] pt-4">
                                        <div>
                                            <span className="text-[10px] uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">Base Cost</span>
                                            <p className="text-base font-bold text-[#161614] dark:text-[#F4F4F0]">{money(model.base_cost)}</p>
                                        </div>
                                        <Link
                                            href={`/customer/customize?model_id=${model.id}`}
                                            className="rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#12211A] dark:bg-[#16261E] transition"
                                        >
                                            Customize &rarr;
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <ReportModal report={activeReport} onClose={() => setActiveReport(null)} />
        </AppLayout>
    );
}
