import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/pagination';
import { CollectPaymentModal, type PaymentOrder } from '@/components/collect-payment-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    DollarSign,
    Hammer,
    Play,
    Ruler,
    Search,
    ShieldCheck,
    Truck,
    Trees,
    X,
} from 'lucide-react';
import { useState } from 'react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    contact_number?: string;
    custom_dimensions: string;
    total_price: string;
    deposit_paid: string;
    total_amount_paid: string;
    payment_status: string;
    deposit_verified: boolean;
    manufacturing_status: string;
    created_at: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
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
    };
    currentFilter: string;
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

const getStatusLabel = (status: string) => {
    if (status === 'In Production') return 'Still on Customization';
    return status;
};

export default function StaffQueue({ orders, currentFilter }: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [verifyingOrder, setVerifyingOrder] = useState<Order | null>(null);
    const [depositAmount, setDepositAmount] = useState<string>('');
    const [isSubmittingDeposit, setIsSubmittingDeposit] = useState(false);
    const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);

    const handleStatusUpdate = (orderId: number, newStatus: string) => {
        router.patch(
            `/staff/orders/${orderId}/status`,
            {
                manufacturing_status: newStatus,
            },
            { preserveScroll: true }
        );
    };

    const openDepositModal = (order: Order) => {
        setVerifyingOrder(order);
        setDepositAmount(order.deposit_paid || String(Number(order.total_price) * 0.4));
    };

    const submitDepositVerification = (e: React.FormEvent) => {
        e.preventDefault();
        if (!verifyingOrder || isSubmittingDeposit) return;

        setIsSubmittingDeposit(true);
        router.patch(
            `/staff/orders/${verifyingOrder.id}/deposit`,
            {
                deposit_paid: depositAmount,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setVerifyingOrder(null);
                    setDepositAmount('');
                },
                onFinish: () => {
                    setIsSubmittingDeposit(false);
                },
            }
        );
    };

    const filters = ['all', 'Pending', 'In Production', 'Completed', 'Cancelled'];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Production Staff', href: '/staff/dashboard' },
                { title: 'Manufacturing Queue', href: '/staff/orders' },
            ]}
        >
            <Head title="Manufacturing Queue — WOODCRAFT Staff" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Workshop Operations
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                Full Manufacturing Queue
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Review piece dimensions, timber specifications, and execute authorized production updates.
                            </p>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex flex-wrap gap-2">
                            {filters.map((f) => (
                                <Link
                                    key={f}
                                    href={f === 'all' ? '/staff/orders' : `/staff/orders?status=${f}`}
                                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                                        currentFilter === f
                                            ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white shadow'
                                            : 'bg-white border border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27]'
                                    }`}
                                >
                                    {f === 'all' ? 'All Orders' : f}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Orders Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm">
                        {orders.data.length === 0 ? (
                            <div className="p-12 text-center text-[#1B4332] dark:text-[#D4AF37]">
                                No orders matching the current filter.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Client</th>
                                            <th className="px-6 py-4">Model & Materials</th>
                                            <th className="px-6 py-4">Custom Dimensions</th>
                                            <th className="px-6 py-4">Deposit Status</th>
                                            <th className="px-6 py-4">Current Status</th>
                                            <th className="px-6 py-4 text-right">Workshop Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                        {orders.data.map((order) => {
                                            const total = Number(order.total_price);
                                            const deposit = Number(order.deposit_paid);
                                            const minDeposit = total * 0.40;
                                            const qualifies = deposit >= minDeposit;

                                            return (
                                                <tr key={order.id} className="hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition">
                                                    <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{order.id}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-[#161614] dark:text-[#F4F4F0]">{order.client_name}</div>
                                                        <div className="text-xs text-[#1B4332] dark:text-[#D4AF37]">{order.contact_email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div className="font-bold text-[#161614] dark:text-[#F4F4F0]">{order.furniture_model?.name}</div>
                                                        <div className="text-[#1B4332] dark:text-[#D4AF37]">
                                                            {order.wood_type?.name} &bull; {order.finish?.color_name}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs font-mono text-[#161614] dark:text-[#F4F4F0] max-w-xs">
                                                        <div className="rounded bg-[#FAF9F6] dark:bg-[#0F1110] p-1.5 border border-[#E5E0D8]/70 dark:border-[#2A2F2C]">
                                                            {order.custom_dimensions}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div>{money(deposit)} of {money(total)}</div>
                                                        <div className="text-[10px] text-[#1B4332] dark:text-[#D4AF37]">Min 40%: {money(minDeposit)}</div>
                                                        {qualifies ? (
                                                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px] mt-0.5">
                                                                <CheckCircle2 className="h-3 w-3" /> 40% Met
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium text-[11px] mt-0.5">
                                                                <AlertCircle className="h-3 w-3" /> Under 40%
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(order.manufacturing_status)}`}>
                                                            {getStatusLabel(order.manufacturing_status)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right space-x-2">
                                                        {/* Verify Deposit first — shown when not yet verified and not cancelled */}
                                                        {!order.deposit_verified && order.manufacturing_status !== 'Cancelled' ? (
                                                            <Button
                                                                onClick={() => openDepositModal(order)}
                                                                className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] dark:hover:bg-[#34A874] text-white text-xs py-1 px-2.5 rounded-lg"
                                                            >
                                                                <DollarSign className="h-3.5 w-3.5 mr-1" />
                                                                Verify Deposit
                                                            </Button>
                                                        ) : order.deposit_verified ? (
                                                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 select-none">
                                                                <ShieldCheck className="h-3.5 w-3.5" />
                                                                Deposit Verified
                                                            </span>
                                                        ) : null}

                                                        {/* Start Customization — only after deposit_verified, still Pending */}
                                                        {order.manufacturing_status === 'Pending' && order.deposit_verified && (
                                                            <Button
                                                                onClick={() => handleStatusUpdate(order.id, 'In Production')}
                                                                className="bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 px-3 rounded-lg"
                                                            >
                                                                <Play className="h-3 w-3 mr-1" />
                                                                Start Customization
                                                            </Button>
                                                        )}

                                                        {/* Hint: amount qualifies but awaiting official verification */}
                                                        {order.manufacturing_status === 'Pending' && qualifies && !order.deposit_verified && (
                                                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 select-none">
                                                                <AlertCircle className="h-3 w-3" />
                                                                Verify to Start
                                                            </span>
                                                        )}
                                                        {order.manufacturing_status === 'In Production' && (
                                                            <div className="inline-flex items-center gap-2">
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                                                                    <Hammer className="h-3 w-3" />
                                                                    Still on Customization
                                                                </span>
                                                                <Button
                                                                    onClick={() => handleStatusUpdate(order.id, 'Completed')}
                                                                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1 px-3 rounded-lg"
                                                                >
                                                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                                                    Mark Completed
                                                                </Button>
                                                            </div>
                                                        )}
                                                        {/* Collect Remaining Balance — Completed + balance > 0 */}
                                                        {order.manufacturing_status === 'Completed' &&
                                                            Math.max(0, Number(order.total_price) - Number(order.total_amount_paid)) > 0.001 &&
                                                            order.deposit_verified && (
                                                            <Button
                                                                onClick={() => setPaymentOrder(order)}
                                                                className="bg-purple-700 hover:bg-purple-800 text-white text-xs py-1 px-2.5 rounded-lg"
                                                            >
                                                                <DollarSign className="h-3 w-3 mr-1" />
                                                                Collect Balance
                                                            </Button>
                                                        )}

                                                        {/* Mark Delivered — Completed + Fully Paid */}
                                                        {order.manufacturing_status === 'Completed' &&
                                                            order.payment_status === 'Fully Paid' && (
                                                            <Button
                                                                onClick={() => setPaymentOrder(order)}
                                                                className="bg-purple-700 hover:bg-purple-800 text-white text-xs py-1 px-3 rounded-lg"
                                                            >
                                                                <Truck className="h-3 w-3 mr-1" />
                                                                Mark Delivered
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
                        <Pagination links={orders.links} className="border-t border-[#E5E0D8] dark:border-[#2A2F2C] px-4" />
                    </div>
                </div>
            </div>

            {/* Staff Deposit Verification Modal */}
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
                            <button
                                onClick={() => setVerifyingOrder(null)}
                                className="text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614] dark:hover:text-[#F4F4F0]"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitDepositVerification} className="mt-4 space-y-4">
                            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-3 text-xs space-y-1">
                                <div><span className="font-semibold">Order:</span> #{verifyingOrder.id} &bull; {verifyingOrder.furniture_model?.name}</div>
                                <div><span className="font-semibold">Client:</span> {verifyingOrder.client_name}</div>
                                <div><span className="font-semibold">Total Contract Price:</span> {money(verifyingOrder.total_price)}</div>
                                <div className="text-[#1B4332] dark:text-[#D4AF37] font-bold">
                                    Required 40% Minimum Deposit: {money(Number(verifyingOrder.total_price) * 0.40)}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                    Verified Deposit Amount (₱)
                                </label>
                                <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(e.target.value)}
                                    className="border-[#E5E0D8] dark:border-[#2A2F2C]"
                                />
                                {errors?.deposit_paid && (
                                    <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                                        {errors.deposit_paid}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setVerifyingOrder(null)}
                                    className="border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37]"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSubmittingDeposit}
                                    className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] dark:hover:bg-[#34A874] text-white"
                                >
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
                portal="staff"
                onClose={() => setPaymentOrder(null)}
            />
        </AppLayout>
    );
}
