import AppLayout from '@/layouts/app-layout';
import { ReportModal, type ReportPayload } from '@/components/report-modal';
import { Head, Link } from '@inertiajs/react';
import {
    Armchair,
    ArrowRight,
    CheckCircle2,
    Clock,
    DollarSign,
    FileText,
    Hammer,
    Layers,
    Palette,
    Shield,
    Trees,
    Users,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    custom_dimensions?: string;
    base_cost?: string;
    customization_fee?: string;
    total_price: string;
    deposit_paid: string;
    deposit_verified: boolean;
    manufacturing_status: string;
    created_at: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
    verified_by?: { name: string };
};

type FurnitureModelItem = {
    id: number;
    name: string;
    base_cost: string;
    custom_orders_count: number;
    created_at: string;
};

type UserRecord = {
    id: number;
    name: string;
    email: string;
    role: string;
    approval_status?: string;
    custom_orders_count?: number;
    created_at: string;
};

type Props = {
    totalOrders: number;
    pendingOrders: number;
    productionOrders: number;
    completedOrders: number;
    totalFurniture: number;
    totalRevenue: number;
    totalDeposits: number;
    totalCustomers: number;
    totalStaff: number;
    pendingStaffCount?: number;
    recentOrders: Order[];
    allOrders?: Order[];
    allFurnitureModels?: FurnitureModelItem[];
    allCustomers?: UserRecord[];
    allStaff?: UserRecord[];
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

export default function AdminDashboard({
    totalOrders,
    pendingOrders,
    productionOrders,
    completedOrders,
    totalFurniture,
    totalRevenue,
    totalDeposits,
    totalCustomers,
    totalStaff,
    pendingStaffCount = 0,
    recentOrders,
    allOrders = [],
    allFurnitureModels = [],
    allCustomers = [],
    allStaff = [],
}: Props) {
    const [activeReport, setActiveReport] = useState<ReportPayload | null>(null);

    const openAdminReport = (
        type:
            | 'revenue'
            | 'deposits'
            | 'production'
            | 'pending'
            | 'completed'
            | 'models'
            | 'customers'
            | 'staff'
    ) => {
        const formatStatus = (s: string) => (s === 'In Production' ? 'Still on Customization' : s);

        if (type === 'revenue') {
            setActiveReport({
                title: 'Total Contract Revenue Report',
                subtitle: 'Gross contract breakdown across all recorded custom orders',
                filename: 'admin-contract-revenue-report.csv',
                headers: ['Order ID', 'Client', 'Model', 'Base Cost', 'Custom Fee', 'Total Contract', 'Deposit Paid', 'Balance', 'Status'],
                rows: allOrders.map((o) => [
                    `#${o.id}`,
                    o.client_name,
                    o.furniture_model?.name ?? 'Standard Model',
                    money(o.base_cost ?? 0),
                    money(o.customization_fee ?? 0),
                    money(o.total_price),
                    money(o.deposit_paid),
                    money(Math.max(0, Number(o.total_price) - Number(o.deposit_paid))),
                    formatStatus(o.manufacturing_status),
                ]),
                summary: [
                    { label: 'Total Orders', value: String(allOrders.length) },
                    { label: 'Gross Revenue', value: money(totalRevenue) },
                    { label: 'Deposits Collected', value: money(totalDeposits) },
                    { label: 'Receivable Balance', value: money(Math.max(0, totalRevenue - totalDeposits)) },
                ],
            });
        } else if (type === 'deposits') {
            const verifiedSum = allOrders
                .filter((o) => o.deposit_verified)
                .reduce((s, o) => s + Number(o.deposit_paid), 0);
            setActiveReport({
                title: 'Deposits Collected & Verification Ledger',
                subtitle: 'Customer deposit payments, 40% threshold checks, and verifier audit',
                filename: 'admin-deposits-ledger-report.csv',
                headers: ['Order ID', 'Client', 'Total Contract', '40% Required', 'Deposit Paid', 'Verification', 'Verified By'],
                rows: allOrders.map((o) => [
                    `#${o.id}`,
                    o.client_name,
                    money(o.total_price),
                    money(Number(o.total_price) * 0.4),
                    money(o.deposit_paid),
                    o.deposit_verified ? 'Verified' : 'Unverified',
                    o.verified_by?.name ?? '—',
                ]),
                summary: [
                    { label: 'Total Recorded', value: money(totalDeposits) },
                    { label: 'Verified Deposits', value: money(verifiedSum) },
                    { label: 'Unverified Deposits', value: money(Math.max(0, totalDeposits - verifiedSum)) },
                    { label: 'Verified Orders', value: String(allOrders.filter((o) => o.deposit_verified).length) },
                ],
            });
        } else if (type === 'production' || type === 'pending' || type === 'completed') {
            const statusMap = {
                production: { status: 'In Production', title: 'Active In Workshop Report', sub: 'Orders currently in customization (40% threshold met)' },
                pending: { status: 'Pending', title: 'Pending Orders Report', sub: 'Orders awaiting deposit verification & approval' },
                completed: { status: 'Completed', title: 'Completed Orders Report', sub: 'Finished custom furniture manufacturing orders' },
            }[type];
            const filtered = allOrders.filter((o) => o.manufacturing_status === statusMap.status);
            setActiveReport({
                title: statusMap.title,
                subtitle: statusMap.sub,
                filename: `admin-${type}-orders-report.csv`,
                headers: ['Order ID', 'Client', 'Email', 'Model', 'Wood & Finish', 'Total Price', 'Deposit Paid', 'Status'],
                rows: filtered.map((o) => [
                    `#${o.id}`,
                    o.client_name,
                    o.contact_email,
                    o.furniture_model?.name ?? 'Standard Model',
                    `${o.wood_type?.name ?? '—'} / ${o.finish?.color_name ?? '—'}`,
                    money(o.total_price),
                    money(o.deposit_paid),
                    formatStatus(o.manufacturing_status),
                ]),
                summary: [
                    { label: 'Matching Orders', value: String(filtered.length) },
                    { label: 'Contract Value', value: money(filtered.reduce((s, o) => s + Number(o.total_price), 0)) },
                    { label: 'Deposits Paid', value: money(filtered.reduce((s, o) => s + Number(o.deposit_paid), 0)) },
                ],
            });
        } else if (type === 'models') {
            setActiveReport({
                title: 'Furniture Models Catalog Report',
                subtitle: 'All baseline furniture designs, base costs, and order demand',
                filename: 'admin-furniture-models-report.csv',
                headers: ['Model ID', 'Model Name', 'Base Cost', 'Linked Orders', 'Created Date'],
                rows: allFurnitureModels.map((m) => [
                    `#${m.id}`,
                    m.name,
                    money(m.base_cost),
                    m.custom_orders_count,
                    new Date(m.created_at).toLocaleDateString('en-PH', { dateStyle: 'medium' }),
                ]),
                summary: [
                    { label: 'Total Models', value: String(allFurnitureModels.length) },
                    { label: 'Total Linked Orders', value: String(allFurnitureModels.reduce((s, m) => s + m.custom_orders_count, 0)) },
                ],
            });
        } else if (type === 'customers') {
            setActiveReport({
                title: 'Registered Clients Report',
                subtitle: 'All registered customer accounts and order activity',
                filename: 'admin-registered-clients-report.csv',
                headers: ['User ID', 'Client Name', 'Email Address', 'Orders Placed', 'Joined Date'],
                rows: allCustomers.map((c) => [
                    `#${c.id}`,
                    c.name,
                    c.email,
                    c.custom_orders_count ?? 0,
                    new Date(c.created_at).toLocaleDateString('en-PH', { dateStyle: 'medium' }),
                ]),
                summary: [
                    { label: 'Total Clients', value: String(allCustomers.length) },
                    { label: 'Active Buyers', value: String(allCustomers.filter((c) => (c.custom_orders_count ?? 0) > 0).length) },
                ],
            });
        } else {
            setActiveReport({
                title: 'Workshop Staff Roster Report',
                subtitle: 'All production staff accounts and approval statuses',
                filename: 'admin-workshop-staff-report.csv',
                headers: ['Staff ID', 'Name', 'Email Address', 'Approval Status', 'Registered Date'],
                rows: allStaff.map((s) => [
                    `#${s.id}`,
                    s.name,
                    s.email,
                    (s.approval_status ?? 'approved').toUpperCase(),
                    new Date(s.created_at).toLocaleDateString('en-PH', { dateStyle: 'medium' }),
                ]),
                summary: [
                    { label: 'Total Staff', value: String(allStaff.length) },
                    { label: 'Approved', value: String(allStaff.filter((s) => (s.approval_status ?? 'approved') === 'approved').length) },
                    { label: 'Pending', value: String(allStaff.filter((s) => s.approval_status === 'pending').length) },
                ],
            });
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'Executive Overview', href: '/admin/dashboard' },
            ]}
        >
            <Head title="Admin Dashboard — WOODCRAFT Management" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Executive Control Center
                            </span>
                            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                Administrator Overview
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Real-time order metrics, deposit verification ledgers, and catalog governance.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/admin/orders"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[#12211A] dark:bg-[#16261E] transition"
                            >
                                <Layers className="h-4 w-4" />
                                All Orders
                            </Link>
                            <Link
                                href="/admin/users"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] px-4 py-2 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27] transition"
                            >
                                <Users className="h-4 w-4" />
                                Manage Users
                                {pendingStaffCount > 0 && (
                                    <span className="ml-1 rounded-full bg-amber-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                                        {pendingStaffCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>

                    {/* Pending Staff Approval Alert Banner */}
                    {pendingStaffCount > 0 && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-900 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200 text-amber-800">
                                    <Clock className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="font-bold text-sm sm:text-base">
                                        Action Required: {pendingStaffCount} Staff Registration{pendingStaffCount > 1 ? 's' : ''} Pending Approval
                                    </div>
                                    <div className="text-xs text-amber-700">
                                        New production staff account{pendingStaffCount > 1 ? 's have' : ' has'} been submitted and require{pendingStaffCount === 1 ? 's' : ''} administrator approval or cancellation.
                                    </div>
                                </div>
                            </div>
                            <Link
                                href="/admin/users"
                                className="inline-flex items-center gap-1.5 shrink-0 rounded-xl bg-amber-800 px-4 py-2 text-xs font-bold text-white shadow hover:bg-amber-900 transition"
                            >
                                Review & Approve Staff
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    )}

                    {/* Financial & Order Metric Cards (Clickable Reports) */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <button
                            type="button"
                            onClick={() => openAdminReport('revenue')}
                            className="text-left rounded-2xl border border-[#1B4332]/30 dark:border-[#34A874]/40 bg-[#12211A] dark:bg-[#16261E] p-6 text-white shadow-md hover:ring-2 hover:ring-[#D4AF37] transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#B68D40] dark:text-[#D4AF37]">
                                    Total Contract Revenue
                                </span>
                                <DollarSign className="h-5 w-5 text-[#B68D40] dark:text-[#D4AF37]" />
                            </div>
                            <p className="mt-3 font-mono text-3xl font-bold text-white">{money(totalRevenue)}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#B68D40] dark:text-[#D4AF37]">
                                <span>Total gross value of custom orders</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openAdminReport('deposits')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-emerald-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Deposits Collected
                                </span>
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            </div>
                            <p className="mt-3 font-mono text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{money(totalDeposits)}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Recorded customer deposits</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openAdminReport('production')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-blue-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Active In Workshop
                                </span>
                                <Hammer className="h-5 w-5 text-blue-600" />
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{productionOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Orders meeting 40% threshold</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => openAdminReport('pending')}
                            className="text-left rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-amber-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Pending Orders
                                </span>
                                <Clock className="h-5 w-5 text-amber-600" />
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{pendingOrders}</p>
                            <div className="mt-1 flex items-center justify-between text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                <span>Awaiting deposit approval</span>
                                <span className="inline-flex items-center gap-1 font-semibold opacity-75 group-hover:opacity-100">
                                    <FileText className="h-3 w-3" /> Report
                                </span>
                            </div>
                        </button>
                    </div>

                    {/* Operational Secondary Metrics (Clickable Reports) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <button
                            type="button"
                            onClick={() => openAdminReport('completed')}
                            className="text-left rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4 hover:border-emerald-500/70 hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Completed Orders</span>
                                <FileText className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#D4AF37] opacity-60 group-hover:opacity-100" />
                            </div>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{completedOrders}</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => openAdminReport('models')}
                            className="text-left rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4 hover:border-[#1B4332] dark:hover:border-[#D4AF37] hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Furniture Models</span>
                                <FileText className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#D4AF37] opacity-60 group-hover:opacity-100" />
                            </div>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalFurniture}</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => openAdminReport('customers')}
                            className="text-left rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4 hover:border-[#1B4332] dark:hover:border-[#D4AF37] hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Registered Clients</span>
                                <FileText className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#D4AF37] opacity-60 group-hover:opacity-100" />
                            </div>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalCustomers}</p>
                        </button>
                        <button
                            type="button"
                            onClick={() => openAdminReport('staff')}
                            className="text-left rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4 hover:border-[#1B4332] dark:hover:border-[#D4AF37] hover:shadow-md transition cursor-pointer group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Workshop Staff</span>
                                <FileText className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#D4AF37] opacity-60 group-hover:opacity-100" />
                            </div>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalStaff}</p>
                        </button>
                    </div>

                    {/* Recent Orders Overview */}
                    <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8]/80 dark:border-[#2A2F2C] p-6">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#161614] dark:text-[#F4F4F0]">Recent Customer Orders</h2>
                                <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">Latest customized orders across all clients</p>
                            </div>
                            <Link
                                href="/admin/orders"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614] dark:text-[#F4F4F0]"
                            >
                                Open Order Ledger
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    <tr>
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Client</th>
                                        <th className="px-6 py-4">Model</th>
                                        <th className="px-6 py-4">Total Contract</th>
                                        <th className="px-6 py-4">Deposit Paid</th>
                                        <th className="px-6 py-4">Verification</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition">
                                            <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{order.id}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-[#161614] dark:text-[#F4F4F0]">{order.client_name}</div>
                                                <div className="text-xs text-[#1B4332] dark:text-[#D4AF37]">{order.contact_email}</div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-[#161614] dark:text-[#F4F4F0]">
                                                {order.furniture_model?.name ?? 'Standard Model'}
                                            </td>
                                            <td className="px-6 py-4 font-mono font-semibold text-[#161614] dark:text-[#F4F4F0]">
                                                {money(order.total_price)}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-[#161614] dark:text-[#F4F4F0]">
                                                {money(order.deposit_paid)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {order.deposit_verified ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                                                        <CheckCircle2 className="h-3 w-3" /> Verified
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                                                        Unverified
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(order.manufacturing_status)}`}>
                                                    {order.manufacturing_status === 'In Production'
                                                        ? 'Still on Customization'
                                                        : order.manufacturing_status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Quick Management Shortcuts */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <Link
                            href="/admin/furniture-models"
                            className="flex items-center gap-4 rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-[#1B4332] dark:border-[#34A874] transition"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37]">
                                <Armchair className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-serif font-bold text-[#161614] dark:text-[#F4F4F0]">Furniture Models</h3>
                                <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">Manage baseline models & base costs</p>
                            </div>
                        </Link>

                        <Link
                            href="/admin/wood-types"
                            className="flex items-center gap-4 rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-[#1B4332] dark:border-[#34A874] transition"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37]">
                                <Trees className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-serif font-bold text-[#161614] dark:text-[#F4F4F0]">Wood Species</h3>
                                <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">Manage available timbers</p>
                            </div>
                        </Link>

                        <Link
                            href="/admin/finishes"
                            className="flex items-center gap-4 rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm hover:border-[#1B4332] dark:border-[#34A874] transition"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37]">
                                <Palette className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-serif font-bold text-[#161614] dark:text-[#F4F4F0]">Finishes & Stains</h3>
                                <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">Manage color finishes & stains</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            <ReportModal report={activeReport} onClose={() => setActiveReport(null)} />
        </AppLayout>
    );
}
