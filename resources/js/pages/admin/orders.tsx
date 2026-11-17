import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    DollarSign,
    Filter,
    Play,
    Ruler,
    Search,
    ShieldAlert,
    ShieldCheck,
    X,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    custom_dimensions: string;
    base_cost: string;
    customization_fee: string;
    total_price: string;
    deposit_paid: string;
    deposit_verified: boolean;
    deposit_verified_at: string | null;
    manufacturing_status: string;
    created_at: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
    verified_by?: { name: string };
};

type Props = {
    orders: {
        data: Order[];
        links: any[];
        total: number;
    };
    currentStatus: string;
    searchQuery: string;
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

export default function AdminOrders({ orders, currentStatus, searchQuery }: Props) {
    const [search, setSearch] = useState(searchQuery || '');
    const [verifyingOrder, setVerifyingOrder] = useState<Order | null>(null);
    const [depositAmount, setDepositAmount] = useState<string>('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/orders', {
            status: currentStatus !== 'all' ? currentStatus : undefined,
            search: search || undefined,
        }, { preserveState: true });
    };

    const handleStatusChange = (orderId: number, status: string) => {
        router.patch(`/admin/orders/${orderId}/status`, {
            manufacturing_status: status,
        });
    };

    const submitDepositVerification = (e: React.FormEvent) => {
        e.preventDefault();
        if (!verifyingOrder) return;

        router.patch(`/admin/orders/${verifyingOrder.id}/deposit`, {
            deposit_paid: depositAmount,
        }, {
            onSuccess: () => {
                setVerifyingOrder(null);
                setDepositAmount('');
            },
        });
    };

    const openDepositModal = (order: Order) => {
        setVerifyingOrder(order);
        setDepositAmount(order.deposit_paid || String(Number(order.total_price) * 0.40));
    };

    const statuses = ['all', 'Pending', 'In Production', 'Completed', 'Cancelled'];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'Customer Orders', href: '/admin/orders' },
            ]}
        >
            <Head title="Order Management — WOODCRAFT Administrator" />

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Financial & Production Governance
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#35291F]">
                                All Customer Custom Orders
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Verify client deposits (40% minimum gate), override manufacturing stages, and inspect timber specs.
                            </p>
                        </div>
                    </div>

                    {/* Controls: Search & Filters */}
                    <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-[#D8C7AF] shadow-sm">
                        {/* Status Filters */}
                        <div className="flex flex-wrap gap-2 w-full md:w-auto">
                            {statuses.map((st) => (
                                <Link
                                    key={st}
                                    href={st === 'all' ? '/admin/orders' : `/admin/orders?status=${st}`}
                                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                                        currentStatus === st
                                            ? 'bg-[#795C43] text-white shadow'
                                            : 'bg-[#F4F0E8] text-[#795C43] hover:bg-[#D8C7AF]/50'
                                    }`}
                                >
                                    {st === 'all' ? 'All Orders' : st}
                                </Link>
                            ))}
                        </div>

                        {/* Search Input */}
                        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-80">
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by client or email..."
                                className="border-[#D8C7AF] text-xs"
                            />
                            <Button type="submit" className="bg-[#795C43] hover:bg-[#35291F] text-white text-xs px-3">
                                <Search className="h-3.5 w-3.5" />
                            </Button>
                        </form>
                    </div>

                    {/* Orders Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#D8C7AF] bg-white shadow-sm">
                        {orders.data.length === 0 ? (
                            <div className="p-12 text-center text-[#795C43]">
                                No customer orders match your query.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F4F0E8]/70 text-xs uppercase tracking-wider text-[#795C43]">
                                        <tr>
                                            <th className="px-6 py-4">ID</th>
                                            <th className="px-6 py-4">Client</th>
                                            <th className="px-6 py-4">Model & Dimensions</th>
                                            <th className="px-6 py-4">Total Contract</th>
                                            <th className="px-6 py-4">Deposit Audit</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Admin Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#D8C7AF]/40">
                                        {orders.data.map((order) => {
                                            const total = Number(order.total_price);
                                            const deposit = Number(order.deposit_paid);
                                            const minDeposit = total * 0.40;
                                            const qualifies = deposit >= minDeposit;

                                            return (
                                                <tr key={order.id} className="hover:bg-[#F4F0E8]/30 transition">
                                                    <td className="px-6 py-4 font-mono font-bold text-[#35291F]">#{order.id}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-[#35291F]">{order.client_name}</div>
                                                        <div className="text-xs text-[#795C43]">{order.contact_email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div className="font-bold text-[#35291F]">{order.furniture_model?.name}</div>
                                                        <div className="text-[#795C43]">
                                                            {order.wood_type?.name} &bull; {order.finish?.color_name}
                                                        </div>
                                                        <div className="font-mono text-[11px] text-[#35291F] mt-0.5">
                                                            {order.custom_dimensions}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 font-mono font-bold text-[#35291F]">
                                                        {money(order.total_price)}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div>Paid: <span className="font-bold">{money(deposit)}</span></div>
                                                        <div className="text-[10px] text-[#795C43]">40% Min: {money(minDeposit)}</div>
                                                        {order.deposit_verified ? (
                                                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold mt-0.5">
                                                                <CheckCircle2 className="h-3 w-3" /> Verified
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium mt-0.5">
                                                                <ShieldAlert className="h-3 w-3" /> Unverified
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(order.manufacturing_status)}`}>
                                                            {order.manufacturing_status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right space-x-2">
                                                        <Button
                                                            onClick={() => openDepositModal(order)}
                                                            className="bg-[#795C43] hover:bg-[#35291F] text-white text-xs py-1 px-2.5 rounded-lg"
                                                        >
                                                            <DollarSign className="h-3.5 w-3.5 mr-1" />
                                                            Verify Deposit
                                                        </Button>

                                                        {order.manufacturing_status === 'Pending' && qualifies && (
                                                            <Button
                                                                onClick={() => handleStatusChange(order.id, 'In Production')}
                                                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 px-2.5 rounded-lg"
                                                            >
                                                                <Play className="h-3.5 w-3.5 mr-1" />
                                                                Start
                                                            </Button>
                                                        )}

                                                        {order.manufacturing_status === 'In Production' && (
                                                            <Button
                                                                onClick={() => handleStatusChange(order.id, 'Completed')}
                                                                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1 px-2.5 rounded-lg"
                                                            >
                                                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                                                Complete
                                                            </Button>
                                                        )}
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

            {/* Deposit Verification Modal Dialog */}
            {verifyingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#D8C7AF]">
                        <div className="flex items-center justify-between border-b border-[#D8C7AF] pb-3">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-[#795C43]" />
                                <h3 className="font-serif font-bold text-lg text-[#35291F]">
                                    Verify Customer Deposit
                                </h3>
                            </div>
                            <button
                                onClick={() => setVerifyingOrder(null)}
                                className="text-[#795C43] hover:text-[#35291F]"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitDepositVerification} className="mt-4 space-y-4">
                            <div className="rounded-xl bg-[#F4F0E8] p-3 text-xs space-y-1">
                                <div><span className="font-semibold">Order:</span> #{verifyingOrder.id} &bull; {verifyingOrder.furniture_model?.name}</div>
                                <div><span className="font-semibold">Client:</span> {verifyingOrder.client_name}</div>
                                <div><span className="font-semibold">Total Contract Price:</span> {money(verifyingOrder.total_price)}</div>
                                <div className="text-[#795C43] font-bold">
                                    Required 40% Minimum Deposit: {money(Number(verifyingOrder.total_price) * 0.40)}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#35291F] mb-1">
                                    Verified Deposit Amount (₱)
                                </label>
                                <Input
                                    type="number"
                                    min="0"
                                    step="50"
                                    required
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    className="border-[#D8C7AF]"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setVerifyingOrder(null)}
                                    className="border-[#D8C7AF] text-[#795C43]"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-[#795C43] hover:bg-[#35291F] text-white"
                                >
                                    Confirm & Mark Verified
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
