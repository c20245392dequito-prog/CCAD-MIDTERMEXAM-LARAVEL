import AppLayout from '@/layouts/app-layout';
import { ReportModal, type ReportPayload } from '@/components/report-modal';
import { Button } from '@/components/ui/button';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    DollarSign,
    FileText,
    Hammer,
    Layers,
    Play,
    Ruler,
    ShieldCheck,
    X,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    custom_dimensions: string;
    total_price: string;
    deposit_paid: string;
    deposit_verified: boolean;
    manufacturing_status: string;
    created_at?: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
};

type Props = {
    pendingOrders: number;
    productionOrders: number;
    completedOrders: number;
    totalOrders: number;
    activeProduction: Order[];
    awaitingProduction: Order[];
    allOrders?: Order[];
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(val));

export default function StaffDashboard({
    pendingOrders,
    productionOrders,
    completedOrders,
    totalOrders,
    activeProduction,
    awaitingProduction,
    allOrders = [],
}: Props) {
    const [activeReport, setActiveReport] = useState<ReportPayload | null>(null);
    const [verifyingOrder, setVerifyingOrder] = useState<Order | null>(null);
    const [depositAmount, setDepositAmount] = useState<string>('');
    const [isSubmittingDeposit, setIsSubmittingDeposit] = useState(false);

    const openDepositModal = (order: Order) => {
        setVerifyingOrder(order);
        setDepositAmount(
            Number(order.deposit_paid) > 0
                ? order.deposit_paid
                : String(Number(order.total_price) * 0.40)
        );
    };

    const submitDepositVerification = (e: React.FormEvent) => {
        e.preventDefault();
        if (!verifyingOrder || isSubmittingDeposit) return;
        setIsSubmittingDeposit(true);
        router.patch(`/staff/orders/${verifyingOrder.id}/deposit`, {
            deposit_paid: depositAmount,
        }, {
            preserveScroll: true,
            onSuccess: () => { setVerifyingOrder(null); setDepositAmount(''); },
            onFinish: () => setIsSubmittingDeposit(false),
        });
    };

    const openStaffReport = (type: 'pending' | 'production' | 'completed' | 'all') => {
        const formatStatus = (s: string) => (s === 'In Production' ? 'Still on Customization' : s);
        const mapOrderRow = (o: Order) => [
            `#${o.id}`,
            o.client_name,
            o.furniture_model?.name ?? 'Standard Model',
            `${o.wood_type?.name ?? '—'} / ${o.finish?.color_name ?? '—'}`,
            o.custom_dimensions,
            money(o.deposit_paid),
            money(o.total_price),
            formatStatus(o.manufacturing_status),
        ];

        const headers = ['Order ID', 'Client', 'Model', 'Wood & Finish', 'Dimensions', 'Deposit Paid', 'Total Price', 'Status'];

        if (type === 'pending') {
            const list = allOrders.filter((o) => o.manufacturing_status === 'Pending');
            const qualifying = list.filter((o) => Number(o.deposit_paid) >= Number(o.total_price) * 0.4).length;
            setActiveReport({
                title: 'Awaiting Production Report',
                subtitle: 'Pending orders requiring 40% deposit validation before workshop start',
                filename: 'staff-awaiting-production-report.csv',
                headers,
                rows: list.map(mapOrderRow),
                summary: [
                    { label: 'Total Pending', value: String(list.length) },
                    { label: '40% Met', value: String(qualifying) },
                    { label: 'Under 40%', value: String(list.length - qualifying) },
                ],
            });
        } else if (type === 'production') {
            const list = allOrders.filter((o) => o.manufacturing_status === 'In Production');
            setActiveReport({
                title: 'Active in Workshop Report',
                subtitle: 'Orders currently on customization (cutting, joinery, and sanding)',
                filename: 'staff-active-workshop-report.csv',
                headers,
                rows: list.map(mapOrderRow),
                summary: [
                    { label: 'Active Pieces', value: String(list.length) },
                    { label: 'Total Contract Value', value: money(list.reduce((s, o) => s + Number(o.total_price), 0)) },
                ],
            });
        } else if (type === 'completed') {
            const list = allOrders.filter((o) => o.manufacturing_status === 'Completed');
            setActiveReport({
                title: 'Completed Pieces Report',
                subtitle: 'Finished custom furniture manufacturing orders',
                filename: 'staff-completed-pieces-report.csv',
                headers,
                rows: list.map(mapOrderRow),
                summary: [
                    { label: 'Completed Pieces', value: String(list.length) },
                    { label: 'Total Value Delivered', value: money(list.reduce((s, o) => s + Number(o.total_price), 0)) },
                ],
            });
        } else {
            setActiveReport({
                title: 'Total Workshop Orders Report',
                subtitle: 'All recorded custom furniture orders in the system',
                filename: 'staff-total-orders-report.csv',
                headers,
                rows: allOrders.map(mapOrderRow),
                summary: [
                    { label: 'Total Orders', value: String(allOrders.length) },
                    { label: 'Pending', value: String(pendingOrders) },
                    { label: 'Active', value: String(productionOrders) },
                    { label: 'Completed', value: String(completedOrders) },
                ],
            });
        }
    };

    const handleStatusUpdate = (orderId: number, newStatus: string) => {
        router.patch(`/staff/orders/${orderId}/status`, {
            manufacturing_status: newStatus,
        });
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Production Staff', href: '/staff/dashboard' },
                { title: 'Workshop Dashboard', href: '/staff/dashboard' },
            ]}
        >
            <Head title="Staff Operations Dashboard — WOODCRAFT" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Workshop Operations & Assembly
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                Production Staff Command
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Monitor active woodworking queues, timber specifications, and update manufacturing stages.
                            </p>
                        </div>

                        <Link
                            href="/staff/orders"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#12211A] dark:bg-[#16261E] transition shrink-0"
                        >
                            <Layers className="h-4 w-4" />
                            Full Production Queue
                        </Link>
                    </div>

                    {/* Operational Metric Cards (Clickable Reports) */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <button
                            type="button"
                            onClick={() => openStaffReport('pending')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-amber-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Awaiting Production
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                    <Clock className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{pendingOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Needs 40% deposit validation</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openStaffReport('production')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-blue-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Active in Workshop
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                    <Hammer className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{productionOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Cutting, joinery, and sanding</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openStaffReport('completed')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-emerald-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Completed Pieces
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{completedOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Finished manufacturing</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openStaffReport('all')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-[#1B4332] dark:hover:border-[#D4AF37] hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Total Orders
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37]">
                                    <Layers className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>All recorded custom orders</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>
                    </div>

                    {/* Active Production Workshop Grid */}
                    <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 sm:p-8 shadow-sm">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                                    Currently on Workbench
                                </span>
                                <h2 className="font-serif text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">Active In-Production Orders</h2>
                            </div>
                            <span className="rounded-full bg-blue-100 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-800">
                                {productionOrders} In Progress
                            </span>
                        </div>

                        {activeProduction.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#E5E0D8] dark:border-[#2A2F2C] p-8 text-center text-[#1B4332] dark:text-[#D4AF37]">
                                No orders currently in production. Check the awaiting queue below to start.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {activeProduction.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex flex-col justify-between rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-[#F2EFE9]/50 dark:bg-[#1E221F]/50 p-5 shadow-sm"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-mono text-xs font-bold text-[#1B4332] dark:text-[#D4AF37]">#{order.id}</span>
                                                <span className="rounded-full bg-blue-100 border border-blue-200 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                                                    Still on Customization
                                                </span>
                                            </div>
                                            <h3 className="mt-2 font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">
                                                {order.furniture_model?.name ?? 'Bespoke Model'}
                                            </h3>
                                            <div className="mt-3 space-y-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                                <div><span className="font-semibold text-[#161614] dark:text-[#F4F4F0]">Client:</span> {order.client_name}</div>
                                                <div><span className="font-semibold text-[#161614] dark:text-[#F4F4F0]">Wood & Stain:</span> {order.wood_type?.name} &bull; {order.finish?.color_name}</div>
                                                <div className="mt-2 rounded-lg bg-white dark:bg-[#181B19] p-2 font-mono text-[11px] text-[#161614] dark:text-[#F4F4F0] border border-[#E5E0D8]/80 dark:border-[#2A2F2C]">
                                                    <Ruler className="inline h-3.5 w-3.5 text-[#1B4332] dark:text-[#D4AF37] mr-1" />
                                                    {order.custom_dimensions}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 pt-4 border-t border-[#E5E0D8]/70 dark:border-[#2A2F2C] flex items-center justify-between">
                                            <span className="text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                                Deposit: <span className="font-bold text-[#161614] dark:text-[#F4F4F0]">{money(order.deposit_paid)}</span>
                                            </span>
                                            <Button
                                                onClick={() => handleStatusUpdate(order.id, 'Completed')}
                                                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1.5 px-3 rounded-lg"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                                Mark Completed
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Awaiting Production Orders */}
                    <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 sm:p-8 shadow-sm">
                        <div className="mb-6">
                            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                                Up Next in Queue
                            </span>
                            <h2 className="font-serif text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">Orders Awaiting Production</h2>
                            <p className="text-xs text-[#1B4332] dark:text-[#D4AF37] mt-0.5">
                                Orders must have at least 40% deposit before workshop fabrication can begin.
                            </p>
                        </div>

                        {awaitingProduction.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#E5E0D8] dark:border-[#2A2F2C] p-8 text-center text-[#1B4332] dark:text-[#D4AF37]">
                                No pending orders waiting for production.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Client</th>
                                            <th className="px-6 py-4">Model & Dimensions</th>
                                            <th className="px-6 py-4">Deposit Status</th>
                                            <th className="px-6 py-4 text-right">Production Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                        {awaitingProduction.map((order) => {
                                            const total = Number(order.total_price);
                                            const deposit = Number(order.deposit_paid);
                                            const minDeposit = total * 0.40;
                                            const qualifies = deposit >= minDeposit;

                                            return (
                                                <tr key={order.id} className="hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition">
                                                    <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{order.id}</td>
                                                    <td className="px-6 py-4 font-medium text-[#161614] dark:text-[#F4F4F0]">{order.client_name}</td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <span className="font-bold text-[#161614] dark:text-[#F4F4F0]">{order.furniture_model?.name}</span>
                                                        <div className="text-[#1B4332] dark:text-[#D4AF37] font-mono">{order.custom_dimensions}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div>Paid: <span className="font-bold">{money(deposit)}</span> of {money(total)}</div>
                                                        <div className="text-[11px] text-[#1B4332] dark:text-[#D4AF37]">40% Min: {money(minDeposit)}</div>
                                                        {order.deposit_verified ? (
                                                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold mt-0.5">
                                                                <ShieldCheck className="h-3 w-3" /> Deposit Verified
                                                            </span>
                                                        ) : qualifies ? (
                                                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium mt-0.5">
                                                                <AlertCircle className="h-3 w-3" /> Met — Needs Verification
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-rose-700 font-medium mt-0.5">
                                                                <AlertCircle className="h-3 w-3" /> Insufficient Deposit
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                                                            {/* Verify Deposit first if not yet verified */}
                                                            {!order.deposit_verified && (
                                                                <Button
                                                                    onClick={() => openDepositModal(order)}
                                                                    disabled={!qualifies}
                                                                    className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] text-white text-xs py-1.5 px-3 rounded-lg disabled:opacity-40"
                                                                    title={!qualifies ? 'Deposit amount must meet 40% minimum first' : 'Verify this deposit'}
                                                                >
                                                                    <DollarSign className="h-3.5 w-3.5 mr-1" />
                                                                    Verify Deposit
                                                                </Button>
                                                            )}

                                                            {/* Start Customization — only after deposit is verified */}
                                                            {order.deposit_verified && (
                                                                <Button
                                                                    onClick={() => handleStatusUpdate(order.id, 'In Production')}
                                                                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs py-1.5 px-3 rounded-lg"
                                                                >
                                                                    <Play className="h-3.5 w-3.5 mr-1" />
                                                                    Start Customization
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ReportModal report={activeReport} onClose={() => setActiveReport(null)} />

            {/* Verify Deposit Modal (from Awaiting Production table) */}
            {verifyingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C]">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-[#1B4332] dark:text-[#D4AF37]" />
                                <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">
                                    Verify Customer Deposit
                                </h3>
                            </div>
                            <button onClick={() => setVerifyingOrder(null)} className="text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={submitDepositVerification} className="mt-4 space-y-4">
                            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-3 text-xs space-y-1.5">
                                <div><span className="font-semibold">Order:</span> #{verifyingOrder.id} &bull; {verifyingOrder.furniture_model?.name}</div>
                                <div><span className="font-semibold">Client:</span> {verifyingOrder.client_name}</div>
                                <div><span className="font-semibold">Total Price:</span> <span className="font-mono font-bold">{money(verifyingOrder.total_price)}</span></div>
                                <div className="text-[#1B4332] dark:text-[#D4AF37] font-bold border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-1 mt-1">
                                    Required 40% Minimum: {money(Number(verifyingOrder.total_price) * 0.40)}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                    Verified Deposit Amount (₱)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    autoFocus
                                    className="w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-2.5 text-sm text-[#161614] dark:text-[#F4F4F0] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                                />
                                <p className="mt-1 text-[11px] text-[#1B4332] dark:text-[#D4AF37]">
                                    Verifying locks the deposit and automatically moves a Pending order to Still on Customization.
                                </p>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setVerifyingOrder(null)} className="border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37]">
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isSubmittingDeposit} className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] text-white">
                                    {isSubmittingDeposit ? 'Verifying...' : 'Confirm & Mark Verified'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
