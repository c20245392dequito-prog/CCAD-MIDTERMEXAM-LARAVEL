import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    Armchair,
    ArrowRight,
    CheckCircle2,
    Clock,
    DollarSign,
    Hammer,
    Layers,
    Palette,
    Shield,
    Trees,
    Users,
} from 'lucide-react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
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
}: Props) {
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

                    {/* Financial & Order Metric Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-[#1B4332]/30 dark:border-[#34A874]/40 bg-[#12211A] dark:bg-[#16261E] p-6 text-white shadow-md">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#B68D40] dark:text-[#D4AF37]">
                                    Total Contract Revenue
                                </span>
                                <DollarSign className="h-5 w-5 text-[#B68D40] dark:text-[#D4AF37]" />
                            </div>
                            <p className="mt-3 font-mono text-3xl font-bold text-white">{money(totalRevenue)}</p>
                            <p className="mt-1 text-xs text-[#B68D40] dark:text-[#D4AF37]">Total gross value of custom orders</p>
                        </div>

                        <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Deposits Collected
                                </span>
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            </div>
                            <p className="mt-3 font-mono text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{money(totalDeposits)}</p>
                            <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">Recorded customer deposits</p>
                        </div>

                        <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Active In Workshop
                                </span>
                                <Hammer className="h-5 w-5 text-blue-600" />
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{productionOrders}</p>
                            <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">Orders meeting 40% threshold</p>
                        </div>

                        <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Pending Orders
                                </span>
                                <Clock className="h-5 w-5 text-amber-600" />
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">{pendingOrders}</p>
                            <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">Awaiting deposit approval</p>
                        </div>
                    </div>

                    {/* Operational Secondary Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4">
                            <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Completed Orders</span>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{completedOrders}</p>
                        </div>
                        <div className="rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4">
                            <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Furniture Models</span>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalFurniture}</p>
                        </div>
                        <div className="rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4">
                            <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Registered Clients</span>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalCustomers}</p>
                        </div>
                        <div className="rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-4">
                            <span className="text-xs font-semibold uppercase text-[#1B4332] dark:text-[#D4AF37]">Workshop Staff</span>
                            <p className="mt-1 text-2xl font-bold text-[#161614] dark:text-[#F4F4F0]">{totalStaff}</p>
                        </div>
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
        </AppLayout>
    );
}
