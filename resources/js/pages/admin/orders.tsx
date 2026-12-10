import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/pagination';
import { CollectPaymentModal, type PaymentOrder } from '@/components/collect-payment-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    DollarSign,
    Play,
    RotateCcw,
    Search,
    ShieldAlert,
    ShieldCheck,
    Truck,
    X,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    contact_number?: string;
    delivery_address?: string;
    custom_dimensions: string;
    base_cost: string;
    customization_fee: string;
    total_price: string;
    deposit_paid: string;
    total_amount_paid: string;
    payment_status: string;
    deposit_verified: boolean;
    deposit_verified_at: string | null;
    manufacturing_status: string;
    created_at: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
    verified_by?: { name: string };
    payments?: {
        id: number;
        amount: string;
        payment_method: string;
        reference_notes: string | null;
        created_at: string;
        recorded_by?: { name: string };
    }[];
};

type Props = {
    orders: {
        data: Order[];
        links: any[];
        total: number;
        from: number;
        to: number;
    };
    currentStatus: string;
    searchQuery: string;
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(Number(val));

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'In Production': return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'Completed':     return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case 'Cancelled':     return 'bg-rose-100 text-rose-800 border-rose-200';
        case 'Delivered':     return 'bg-purple-100 text-purple-800 border-purple-200';
        default:              return 'bg-amber-100 text-amber-800 border-amber-200';
    }
};

const getPaymentBadge = (status: string) => {
    switch (status) {
        case 'Fully Paid':    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case 'Partially Paid':return 'bg-blue-100 text-blue-800 border-blue-200';
        default:              return 'bg-rose-100 text-rose-800 border-rose-200';
    }
};

const getStatusLabel = (status: string) =>
    status === 'In Production' ? 'Still on Customization' : status;

export default function AdminOrders({ orders, currentStatus, searchQuery }: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [search, setSearch] = useState(searchQuery || '');
    const [verifyingOrder, setVerifyingOrder] = useState<Order | null>(null);
    const [depositAmount, setDepositAmount] = useState<string>('');
    const [isSubmittingDeposit, setIsSubmittingDeposit] = useState(false);
    const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/orders', {
            status: currentStatus !== 'all' ? currentStatus : undefined,
            search: search || undefined,
        }, { preserveState: true });
    };

    const handleStatusChange = (orderId: number, status: string) => {
        if (status === 'Cancelled') {
            if (!confirm(`Cancel Order #${orderId}?`)) return;
        }
        router.patch(`/admin/orders/${orderId}/status`, { manufacturing_status: status }, { preserveScroll: true });
    };

    const submitDepositVerification = (e: React.FormEvent) => {
        e.preventDefault();
        if (!verifyingOrder || isSubmittingDeposit) return;
        setIsSubmittingDeposit(true);
        router.patch(`/admin/orders/${verifyingOrder.id}/deposit`, { deposit_paid: depositAmount }, {
            preserveScroll: true,
            onSuccess: () => { setVerifyingOrder(null); setDepositAmount(''); },
            onFinish: () => setIsSubmittingDeposit(false),
        });
    };

    const openDepositModal = (order: Order) => {
        setVerifyingOrder(order);
        setDepositAmount(Number(order.deposit_paid) > 0 ? order.deposit_paid : String(Number(order.total_price) * 0.40));
    };

    const statuses = ['all', 'Pending', 'In Production', 'Completed', 'Delivered', 'Cancelled'];

    return (
        <AppLayout breadcrumbs={[
            { title: 'Administration', href: '/admin/dashboard' },
            { title: 'Customer Orders', href: '/admin/orders' },
        ]}>
            <Head title="Order Management — WOODCRAFT Administrator" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-7xl space-y-6">

                    {/* Header */}
                    <div className="border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                            Financial & Production Governance
                        </span>
                        <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                            All Customer Custom Orders
                        </h1>
                        <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                            Verify deposits, collect remaining balances, manage manufacturing stages, and mark deliveries.
                        </p>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white dark:bg-[#181B19] p-4 rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] shadow-sm">
                        <div className="flex flex-wrap gap-2 w-full md:w-auto">
                            {statuses.map((st) => (
                                <Link
                                    key={st}
                                    href={st === 'all' ? '/admin/orders' : `/admin/orders?status=${encodeURIComponent(st)}`}
                                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                                        currentStatus === st
                                            ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white shadow'
                                            : 'bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#1B4332]/10'
                                    }`}
                                >
                                    {st === 'all' ? 'All Orders' : getStatusLabel(st)}
                                </Link>
                            ))}
                        </div>

                        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-80">
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by client, email, or ID..."
                                className="border-[#E5E0D8] dark:border-[#2A2F2C] text-xs"
                            />
                            <Button type="submit" className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#12211A] text-white text-xs px-3">
                                <Search className="h-3.5 w-3.5" />
                            </Button>
                        </form>
                    </div>

                    {/* Orders Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm">
                        {orders.data.length === 0 ? (
                            <div className="p-12 text-center text-[#1B4332] dark:text-[#D4AF37]">No customer orders match your query.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        <tr>
                                            <th className="px-5 py-4">ID</th>
                                            <th className="px-5 py-4">Client</th>
                                            <th className="px-5 py-4">Model & Specs</th>
                                            <th className="px-5 py-4">Financials</th>
                                            <th className="px-5 py-4">Deposit</th>
                                            <th className="px-5 py-4">Mfg Status</th>
                                            <th className="px-5 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                        {orders.data.map((order) => {
                                            const total      = Number(order.total_price);
                                            const totalPaid  = Number(order.total_amount_paid);
                                            const deposit    = Number(order.deposit_paid);
                                            const minDeposit = total * 0.40;
                                            const remaining  = Math.max(0, total - totalPaid);
                                            const qualifies  = deposit >= minDeposit;
                                            const isPending   = order.manufacturing_status === 'Pending';
                                            const isInProd    = order.manufacturing_status === 'In Production';
                                            const isCompleted = order.manufacturing_status === 'Completed';
                                            const isCancelled = order.manufacturing_status === 'Cancelled';
                                            const isDelivered = order.manufacturing_status === 'Delivered';
                                            const showCollect = isCompleted && remaining > 0.001 && order.deposit_verified;

                                            return (
                                                <tr key={order.id} className="hover:bg-[#F2EFE9]/30 dark:hover:bg-[#1E221F]/30 transition">
                                                    <td className="px-5 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{order.id}</td>
                                                    <td className="px-5 py-4">
                                                        <div className="font-semibold text-[#161614] dark:text-[#F4F4F0]">{order.client_name}</div>
                                                        <div className="text-xs text-[#1B4332] dark:text-[#D4AF37]">{order.contact_email}</div>
                                                        {order.contact_number && (
                                                            <div className="text-xs text-[#1B4332] dark:text-[#D4AF37]">{order.contact_number}</div>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 text-xs">
                                                        <div className="font-bold text-[#161614] dark:text-[#F4F4F0]">{order.furniture_model?.name}</div>
                                                        <div className="text-[#1B4332] dark:text-[#D4AF37]">{order.wood_type?.name} &bull; {order.finish?.color_name}</div>
                                                        <div className="font-mono text-[11px] text-[#161614] dark:text-[#F4F4F0] mt-0.5">{order.custom_dimensions}</div>
                                                    </td>
                                                    <td className="px-5 py-4 text-xs">
                                                        <div>Total: <span className="font-mono font-bold">{money(total)}</span></div>
                                                        <div>Paid: <span className="font-mono font-semibold text-emerald-700">{money(totalPaid)}</span></div>
                                                        <div>Balance: <span className={`font-mono font-semibold ${remaining > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>{money(remaining)}</span></div>
                                                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold mt-1 ${getPaymentBadge(order.payment_status)}`}>
                                                            {order.payment_status}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-xs">
                                                        <div>Deposit: <span className="font-bold">{money(deposit)}</span></div>
                                                        <div className="text-[10px] text-[#1B4332] dark:text-[#D4AF37]">40% Min: {money(minDeposit)}</div>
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
                                                    <td className="px-5 py-4">
                                                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(order.manufacturing_status)}`}>
                                                            {getStatusLabel(order.manufacturing_status)}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                                                            {/* Verify Deposit */}
                                                            {!order.deposit_verified && !isCancelled && !isDelivered && (
                                                                <Button onClick={() => openDepositModal(order)} className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] text-white text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <DollarSign className="h-3.5 w-3.5 mr-1" />
                                                                    Verify Deposit
                                                                </Button>
                                                            )}
                                                            {order.deposit_verified && !isDelivered && (
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 select-none">
                                                                    <ShieldCheck className="h-3.5 w-3.5" /> Deposit Verified
                                                                </span>
                                                            )}
                                                            {/* Start */}
                                                            {isPending && order.deposit_verified && (
                                                                <Button onClick={() => handleStatusChange(order.id, 'In Production')} className="bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <Play className="h-3.5 w-3.5 mr-1" />Start
                                                                </Button>
                                                            )}
                                                            {isPending && qualifies && !order.deposit_verified && (
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-700 select-none">
                                                                    <ShieldAlert className="h-3.5 w-3.5" /> Awaiting Verification
                                                                </span>
                                                            )}
                                                            {/* Mark Completed */}
                                                            {isInProd && (
                                                                <Button onClick={() => handleStatusChange(order.id, 'Completed')} className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" />Mark Completed
                                                                </Button>
                                                            )}
                                                            {/* Revert */}
                                                            {isInProd && (
                                                                <Button onClick={() => handleStatusChange(order.id, 'Pending')} variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50 text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <RotateCcw className="h-3.5 w-3.5 mr-1" />Revert
                                                                </Button>
                                                            )}
                                                            {/* Cancel */}
                                                            {isPending && (
                                                                <Button onClick={() => handleStatusChange(order.id, 'Cancelled')} variant="outline" className="border-rose-300 text-rose-700 hover:bg-rose-50 text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <XCircle className="h-3.5 w-3.5 mr-1" />Cancel
                                                                </Button>
                                                            )}
                                                            {/* Collect Remaining Balance */}
                                                            {showCollect && (
                                                                <Button onClick={() => setPaymentOrder(order)} className="bg-purple-700 hover:bg-purple-800 text-white text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <DollarSign className="h-3.5 w-3.5 mr-1" />Collect Balance
                                                                </Button>
                                                            )}
                                                            {/* Delivered badge */}
                                                            {isDelivered && (
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 px-2.5 py-1 text-xs font-semibold text-purple-700 dark:text-purple-300 select-none">
                                                                    <Truck className="h-3.5 w-3.5" />Delivered
                                                                </span>
                                                            )}
                                                            {/* Completed badge */}
                                                            {isCompleted && !showCollect && order.payment_status === 'Fully Paid' && (
                                                                <Button onClick={() => setPaymentOrder(order)} className="bg-purple-700 hover:bg-purple-800 text-white text-xs py-1 px-2.5 rounded-lg h-auto">
                                                                    <Truck className="h-3.5 w-3.5 mr-1" />Mark Delivered
                                                                </Button>
                                                            )}
                                                            {/* Cancelled badge */}
                                                            {isCancelled && (
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 select-none">
                                                                    <XCircle className="h-3.5 w-3.5" />Cancelled
                                                                </span>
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
                        <Pagination links={orders.links} className="border-t border-[#E5E0D8] dark:border-[#2A2F2C] px-4" />
                    </div>
                </div>
            </div>

            {/* Deposit Verification Modal */}
            {verifyingOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C]">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-[#1B4332] dark:text-[#D4AF37]" />
                                <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">Verify Customer Deposit</h3>
                            </div>
                            <button onClick={() => setVerifyingOrder(null)} className="text-[#1B4332] dark:text-[#D4AF37]"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={submitDepositVerification} className="mt-4 space-y-4">
                            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-3 text-xs space-y-1.5">
                                <div><span className="font-semibold">Order:</span> #{verifyingOrder.id} &bull; {verifyingOrder.furniture_model?.name}</div>
                                <div><span className="font-semibold">Client:</span> {verifyingOrder.client_name} ({verifyingOrder.contact_email})</div>
                                <div><span className="font-semibold">Total Contract Price:</span> <span className="font-mono font-bold">{money(verifyingOrder.total_price)}</span></div>
                                <div className="text-[#1B4332] dark:text-[#D4AF37] font-bold border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-1 mt-1">
                                    Required 40% Minimum: {money(Number(verifyingOrder.total_price) * 0.40)}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">Verified Deposit Amount (₱)</label>
                                <Input type="number" min="0" step="0.01" required value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} className="border-[#E5E0D8] dark:border-[#2A2F2C]" autoFocus />
                                {errors?.deposit_paid && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors.deposit_paid}</p>}
                                <p className="mt-1 text-[11px] text-[#1B4332] dark:text-[#D4AF37]">Verifying will lock this deposit and automatically move a Pending order to Still on Customization.</p>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setVerifyingOrder(null)} className="border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37]">Cancel</Button>
                                <Button type="submit" disabled={isSubmittingDeposit} className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] text-white">
                                    {isSubmittingDeposit ? 'Verifying...' : 'Confirm & Mark Verified'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Collect Payment Modal */}
            <CollectPaymentModal
                order={paymentOrder as PaymentOrder | null}
                portal="admin"
                onClose={() => setPaymentOrder(null)}
            />
        </AppLayout>
    );
}
