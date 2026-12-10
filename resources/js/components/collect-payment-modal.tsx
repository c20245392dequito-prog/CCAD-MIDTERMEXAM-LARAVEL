import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import { DollarSign, ShieldCheck, Truck, X } from 'lucide-react';
import { useState } from 'react';

export type PaymentOrder = {
    id: number;
    client_name: string;
    contact_email: string;
    total_price: string;
    total_amount_paid: string;
    deposit_paid: string;
    payment_status: string;
    manufacturing_status: string;
    deposit_verified: boolean;
    furniture_model?: { name: string };
    payments?: {
        id: number;
        amount: string;
        payment_method: string;
        reference_notes: string | null;
        created_at: string;
        recorded_by?: { name: string };
    }[];
};

interface Props {
    order: PaymentOrder | null;
    portal: 'admin' | 'staff';
    onClose: () => void;
}

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(Number(val));

const PAYMENT_METHODS = ['Cash', 'GCash', 'Bank Transfer', 'Maya', 'Credit Card', 'Check', 'Other'];

export function CollectPaymentModal({ order, portal, onClose }: Props) {
    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState('Cash');
    const [reference, setReference] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (!order) return null;

    const totalPrice     = Number(order.total_price);
    const totalPaid      = Number(order.total_amount_paid);
    const remaining      = Math.max(0, totalPrice - totalPaid);
    const paymentUrl     = `/${portal}/orders/${order.id}/payment`;
    const deliverUrl     = `/${portal}/orders/${order.id}/deliver`;

    const canDeliver =
        order.manufacturing_status === 'Completed' &&
        order.payment_status === 'Fully Paid' &&
        remaining <= 0.001;

    const handleSubmitPayment = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const amt = Number(amount);
        if (amt <= 0) { setError('Payment amount must be greater than zero.'); return; }
        if (amt > remaining + 0.001) { setError(`Amount exceeds outstanding balance of ${money(remaining)}.`); return; }

        setSubmitting(true);
        router.post(paymentUrl, {
            amount: amount,
            payment_method: method,
            reference_notes: reference || null,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setAmount('');
                setReference('');
                setError('');
                onClose();
            },
            onError: (errs) => {
                setError(Object.values(errs)[0] ?? 'An error occurred.');
            },
            onFinish: () => setSubmitting(false),
        });
    };

    const handleMarkDelivered = () => {
        if (!confirm(`Mark Order #${order.id} as Delivered? This cannot be undone.`)) return;
        router.patch(deliverUrl, {}, {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    const getPaymentStatusBadge = (status: string) => {
        switch (status) {
            case 'Fully Paid': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Partially Paid': return 'bg-blue-100 text-blue-800 border-blue-200';
            default: return 'bg-rose-100 text-rose-800 border-rose-200';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
            <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] my-8">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                    <div className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-[#1B4332] dark:text-[#D4AF37]" />
                        <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">
                            Collect Remaining Balance
                        </h3>
                    </div>
                    <button onClick={onClose} className="text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614]">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Order Summary */}
                <div className="mt-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Order #:</span>
                        <span className="font-bold text-[#161614] dark:text-[#F4F4F0]">#{order.id} — {order.furniture_model?.name}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Customer:</span>
                        <span className="font-semibold text-[#161614] dark:text-[#F4F4F0]">{order.client_name}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-2 mt-2">
                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Total Contract Price:</span>
                        <span className="font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">{money(totalPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Total Amount Paid:</span>
                        <span className="font-mono font-semibold text-emerald-700">{money(totalPaid)}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                        <span className="text-rose-700 dark:text-rose-400">Remaining Balance:</span>
                        <span className="font-mono text-rose-700 dark:text-rose-400">{money(remaining)}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Payment Status:</span>
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getPaymentStatusBadge(order.payment_status)}`}>
                            {order.payment_status}
                        </span>
                    </div>
                </div>

                {/* Payment Form — only if balance remaining */}
                {remaining > 0.001 ? (
                    <form onSubmit={handleSubmitPayment} className="mt-4 space-y-3">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                Amount Received (₱) <span className="text-rose-500">*</span>
                            </label>
                            <Input
                                type="number"
                                min="0.01"
                                step="0.01"
                                max={remaining}
                                required
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder={`Max: ${money(remaining)}`}
                                className="border-[#E5E0D8] dark:border-[#2A2F2C]"
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                Payment Method <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={method}
                                onChange={(e) => setMethod(e.target.value)}
                                className="w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-2.5 text-sm text-[#161614] dark:text-[#F4F4F0] focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                            >
                                {PAYMENT_METHODS.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                Reference / Notes
                            </label>
                            <Input
                                type="text"
                                value={reference}
                                onChange={(e) => setReference(e.target.value)}
                                placeholder="GCash ref#, check number, or notes..."
                                className="border-[#E5E0D8] dark:border-[#2A2F2C]"
                            />
                        </div>

                        {error && (
                            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={onClose} className="border-[#E5E0D8] dark:border-[#2A2F2C]">
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting} className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] text-white">
                                {submitting ? 'Recording...' : 'Record Payment'}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>This order is <strong>Fully Paid</strong>. No outstanding balance.</span>
                    </div>
                )}

                {/* Mark Delivered */}
                {canDeliver && (
                    <div className="mt-4 border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-4">
                        <p className="text-xs text-[#1B4332] dark:text-[#D4AF37] mb-3">
                            Manufacturing is Completed and payment is Fully Paid. You can now mark this order as Delivered.
                        </p>
                        <Button
                            type="button"
                            onClick={handleMarkDelivered}
                            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                        >
                            <Truck className="h-4 w-4 mr-2" />
                            Mark as Delivered
                        </Button>
                    </div>
                )}

                {/* Payment History */}
                {order.payments && order.payments.length > 0 && (
                    <div className="mt-4 border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-2">
                            Payment Transaction History
                        </h4>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {order.payments.map((p) => (
                                <div key={p.id} className="rounded-lg bg-[#FAF9F6] dark:bg-[#0F1110] border border-[#E5E0D8] dark:border-[#2A2F2C] p-2.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="font-semibold text-emerald-700 font-mono">{money(p.amount)}</span>
                                        <span className="text-[#1B4332] dark:text-[#D4AF37]">{p.payment_method}</span>
                                    </div>
                                    {p.reference_notes && (
                                        <div className="text-[#1B4332] dark:text-[#D4AF37] mt-0.5">Ref: {p.reference_notes}</div>
                                    )}
                                    <div className="flex justify-between text-[10px] text-[#1B4332]/70 dark:text-[#D4AF37]/70 mt-0.5">
                                        <span>{new Date(p.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                        {p.recorded_by && <span>By: {p.recorded_by.name}</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
