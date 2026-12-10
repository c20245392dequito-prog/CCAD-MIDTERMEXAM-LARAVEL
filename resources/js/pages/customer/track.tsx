import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Armchair,
    CheckCircle2,
    Clock,
    DollarSign,
    Hammer,
    Palette,
    Ruler,
    ShieldCheck,
    Trees,
    UserCheck,
    XCircle,
} from 'lucide-react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    contact_number?: string;
    delivery_address?: string;
    custom_dimensions: string;
    base_cost: string;
    customization_fee: string;
    deposit_paid: string;
    total_price: string;
    total_amount_paid: string;
    payment_status: string;
    manufacturing_status: string;
    deposit_verified: boolean;
    deposit_verified_at: string | null;
    created_at: string;
    furniture_model?: { name: string; description: string | null };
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
    order: Order;
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(val));

export default function CustomerTrack({ order }: Props) {
    const totalPrice = Number(order.total_price);
    const depositPaid = Number(order.deposit_paid);
    const totalAmountPaid = Number(order.total_amount_paid ?? order.deposit_paid);
    const minRequiredDeposit = totalPrice * 0.40;
    const remainingBalance = Math.max(0, totalPrice - totalAmountPaid);

    const depositForm = useForm({
        deposit_paid: String(depositPaid),
    });

    const handleUpdateDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        depositForm.patch(`/customer/orders/${order.id}/deposit`, {
            preserveScroll: true,
        });
    };

    const handleCancelOrder = () => {
        if (confirm(`Are you sure you want to cancel Order #${order.id}? This cannot be undone.`)) {
            router.patch(`/customer/orders/${order.id}/cancel`, {}, { preserveScroll: true });
        }
    };

    // Compute active step in lifecycle:
    // 0 = Order Placed (Pending)
    // 1 = Deposit Verified
    // 2 = In Production
    // 3 = Completed
    let activeStep = 0;
    if (order.manufacturing_status === 'Delivered') {
        activeStep = 4;
    } else if (order.manufacturing_status === 'Completed') {
        activeStep = 3;
    } else if (order.manufacturing_status === 'In Production') {
        activeStep = 2;
    } else if (order.deposit_verified) {
        activeStep = 1;
    }

    const steps = [
        { label: 'Order Submitted',       desc: 'Received & specifications logged',              icon: Clock },
        { label: 'Deposit Verified',       desc: '40% minimum requirement met',                   icon: ShieldCheck },
        { label: 'Still on Customization', desc: 'Crafting, timber cutting & finishing active',   icon: Hammer },
        { label: 'Completed',              desc: 'Quality inspection & finished piece',            icon: CheckCircle2 },
        { label: 'Delivered',              desc: 'Order delivered to customer',                    icon: UserCheck },
    ];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Customer Portal', href: '/customer/dashboard' },
                { title: 'My Orders', href: '/customer/orders' },
                { title: `Order #${order.id}`, href: `/customer/orders/${order.id}/track` },
            ]}
        >
            <Head title={`Track Order #${order.id} — WOODCRAFT`} />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-5xl space-y-8">
                    {/* Header Banner */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-sm font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    Order #{order.id}
                                </span>
                                <span className="rounded-full bg-[#1B4332]/10 dark:bg-[#D4AF37]/20 px-2.5 py-0.5 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37]">
                                    {order.manufacturing_status === 'In Production'
                                        ? 'Still on Customization'
                                        : order.manufacturing_status}
                                </span>
                            </div>
                            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                {order.furniture_model?.name ?? 'Custom Furniture Piece'}
                            </h1>
                            <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                Submitted on {new Date(order.created_at).toLocaleDateString('en-PH', { dateStyle: 'long' })}
                            </p>
                        </div>

                        <Link
                            href="/customer/orders"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614] dark:text-[#F4F4F0]"
                        >
                            &larr; Return to Orders
                        </Link>
                    </div>

                    {/* Manufacturing Lifecycle Progress Timeline */}
                    <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 sm:p-8 shadow-sm">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                            Manufacturing Lifecycle
                        </span>
                        <h2 className="mt-1 font-serif text-xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                            Current Production Timeline
                        </h2>

                        <div className="mt-8 grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
                            {steps.map((s, idx) => {
                                const Icon = s.icon;
                                const isPassed = idx <= activeStep;
                                const isCurrent = idx === activeStep;

                                return (
                                    <div key={s.label} className="flex flex-col items-start sm:items-center text-left sm:text-center relative">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition shadow ${
                                                isCurrent
                                                    ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white ring-4 ring-[#D8C7AF]/60'
                                                    : isPassed
                                                    ? 'bg-[#71806A] text-white'
                                                    : 'bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37]/50 border border-[#E5E0D8] dark:border-[#2A2F2C]'
                                            }`}
                                        >
                                            <Icon className="h-6 w-6" />
                                        </div>

                                        <p className={`mt-3 text-sm font-bold ${isPassed ? 'text-[#161614] dark:text-[#F4F4F0]' : 'text-[#1B4332] dark:text-[#D4AF37]/60'}`}>
                                            {s.label}
                                        </p>
                                        <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">{s.desc}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Order Details & Financial Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Specifications Card */}
                        <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 sm:p-8 shadow-sm space-y-5">
                            <div className="flex items-center gap-2 border-b border-[#E5E0D8]/60 dark:border-[#2A2F2C] pb-4">
                                <Armchair className="h-5 w-5 text-[#1B4332] dark:text-[#D4AF37]" />
                                <h3 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">Custom Specifications</h3>
                            </div>

                            <div className="space-y-4 text-sm">
                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        Baseline Furniture Model
                                    </span>
                                    <p className="font-bold text-[#161614] dark:text-[#F4F4F0] text-base">
                                        {order.furniture_model?.name ?? 'Standard Model'}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                            Selected Timber
                                        </span>
                                        <p className="font-semibold text-[#161614] dark:text-[#F4F4F0] flex items-center gap-1.5 mt-0.5">
                                            <Trees className="h-4 w-4 text-[#1B4332] dark:text-[#D4AF37]" />
                                            {order.wood_type?.name ?? 'Solid Timber'}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                            Finish Stain Tone
                                        </span>
                                        <p className="font-semibold text-[#161614] dark:text-[#F4F4F0] flex items-center gap-1.5 mt-0.5">
                                            <Palette className="h-4 w-4 text-[#1B4332] dark:text-[#D4AF37]" />
                                            {order.finish?.color_name ?? 'Natural Finish'}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        Custom Dimensions
                                    </span>
                                    <div className="mt-1 rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-3 font-mono text-sm text-[#161614] dark:text-[#F4F4F0] flex items-center gap-2">
                                        <Ruler className="h-4 w-4 text-[#1B4332] dark:text-[#D4AF37] shrink-0" />
                                        <span>{order.custom_dimensions}</span>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        Client Contact Information
                                    </span>
                                    <p className="font-medium text-[#161614] dark:text-[#F4F4F0] mt-0.5">{order.client_name}</p>
                                    <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">{order.contact_email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Financial Ledger & 40% Deposit Policy Card */}
                        <div className="rounded-2xl border border-[#1B4332]/30 dark:border-[#34A874]/40 bg-[#12211A] dark:bg-[#16261E] p-6 sm:p-8 text-[#F4F0E8] shadow-md space-y-6">
                            <div className="flex items-center gap-2 border-b border-[#1B4332]/30 dark:border-[#34A874]/40 pb-4">
                                <DollarSign className="h-5 w-5 text-[#B68D40] dark:text-[#D4AF37]" />
                                <h3 className="font-serif text-lg font-bold text-white">Financial Ledger</h3>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between text-[#B68D40] dark:text-[#D4AF37]">
                                    <span>Model Base Cost:</span>
                                    <span className="font-mono font-semibold text-white">{money(order.base_cost)}</span>
                                </div>
                                <div className="flex items-center justify-between text-[#B68D40] dark:text-[#D4AF37]">
                                    <span>Customization Fee:</span>
                                    <span className="font-mono font-semibold text-white">{money(order.customization_fee)}</span>
                                </div>
                                <div className="border-t border-[#1B4332] dark:border-[#34A874]/60 pt-3 flex items-center justify-between font-serif text-base font-bold text-white">
                                    <span>Total Contract Price:</span>
                                    <span className="font-mono text-xl text-[#B68D40] dark:text-[#D4AF37]">{money(order.total_price)}</span>
                                </div>
                                <div className="flex items-center justify-between text-[#B68D40] dark:text-[#D4AF37] pt-2">
                                    <span>Initial Deposit:</span>
                                    <span className="font-mono font-semibold text-white">{money(order.deposit_paid)}</span>
                                </div>
                                <div className="flex items-center justify-between text-[#B68D40] dark:text-[#D4AF37]">
                                    <span>Total Amount Paid:</span>
                                    <span className="font-mono font-semibold text-emerald-400">{money(totalAmountPaid)}</span>
                                </div>
                                <div className="flex items-center justify-between text-[#B68D40] dark:text-[#D4AF37]">
                                    <span>Remaining Balance:</span>
                                    <span className={`font-mono font-semibold ${remainingBalance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>{money(remainingBalance)}</span>
                                </div>
                                {order.payment_status && (
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-[#B68D40] dark:text-[#D4AF37]">Payment Status:</span>
                                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                            order.payment_status === 'Fully Paid' ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700' :
                                            order.payment_status === 'Partially Paid' ? 'bg-blue-900/50 text-blue-300 border-blue-700' :
                                            'bg-rose-900/50 text-rose-300 border-rose-700'
                                        }`}>
                                            {order.payment_status}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* 40% Deposit Rule Status */}
                            <div className="rounded-xl border border-[#1B4332] dark:border-[#34A874] bg-[#0B1712] dark:bg-[#0D1A14] p-4 text-xs space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-[#B68D40] dark:text-[#D4AF37] uppercase tracking-wider font-semibold">
                                        Required 40% Minimum Deposit:
                                    </span>
                                    <span className="font-mono font-bold text-white">
                                        {money(minRequiredDeposit)}
                                    </span>
                                </div>

                                {order.deposit_verified ? (
                                    <div className="flex items-center gap-2 text-emerald-400 font-semibold pt-1">
                                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                                        <span>Deposit Officially Verified by Administrator</span>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-2 text-amber-300 pt-1">
                                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                        <span>
                                            {depositPaid >= minRequiredDeposit
                                                ? 'Deposit meets minimum requirement and is awaiting staff/admin verification.'
                                                : 'Deposit is below the required 40%. Order cannot move to production until deposit requirement is fulfilled.'}
                                        </span>
                                    </div>
                                )}

                                {order.verified_by && (
                                    <p className="text-[11px] text-[#B68D40] dark:text-[#D4AF37]/60 flex items-center gap-1 pt-1">
                                        <UserCheck className="h-3 w-3" />
                                        Verified by: {order.verified_by.name}
                                    </p>
                                )}
                            </div>

                            {/* Pending Order Customer Controls — only show when Pending */}
                            {order.manufacturing_status === 'Pending' && (
                                <div className="space-y-3 border-t border-white/15 pt-4">
                                    {/* Update deposit only when not yet verified */}
                                    {!order.deposit_verified && (
                                        <form onSubmit={handleUpdateDeposit} className="space-y-2">
                                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                                                Update Deposit Tender (PHP)
                                            </label>
                                            <div className="flex gap-2">
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    max={totalPrice}
                                                    value={depositForm.data.deposit_paid}
                                                    onChange={(e) => depositForm.setData('deposit_paid', e.target.value)}
                                                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40 text-xs font-mono"
                                                />
                                                <Button
                                                    type="submit"
                                                    disabled={depositForm.processing}
                                                    className="bg-[#D4AF37] hover:bg-[#B68D40] text-[#0F1110] font-bold text-xs px-3 shrink-0"
                                                >
                                                    Update
                                                </Button>
                                            </div>
                                            {depositForm.errors.deposit_paid && (
                                                <p className="text-xs text-rose-300">{depositForm.errors.deposit_paid}</p>
                                            )}
                                        </form>
                                    )}

                                    <Button
                                        type="button"
                                        onClick={handleCancelOrder}
                                        variant="outline"
                                        className="w-full border-rose-400/50 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 hover:text-white text-xs"
                                    >
                                        <XCircle className="h-3.5 w-3.5 mr-1.5" />
                                        Cancel Pending Order
                                    </Button>
                                </div>
                            )}

                            {/* Cancelled Order notice */}
                            {order.manufacturing_status === 'Cancelled' && (
                                <div className="border-t border-white/15 pt-4">
                                    <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-400/40 px-4 py-3 text-xs text-rose-200">
                                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                                        <span>This order has been cancelled and is no longer active.</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Payment Transaction History */}
                    {order.payments && order.payments.length > 0 && (
                        <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 sm:p-8 shadow-sm">
                            <div className="flex items-center gap-2 border-b border-[#E5E0D8]/60 dark:border-[#2A2F2C] pb-4 mb-4">
                                <DollarSign className="h-5 w-5 text-[#1B4332] dark:text-[#D4AF37]" />
                                <h3 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">Payment History</h3>
                            </div>
                            <div className="space-y-3">
                                {order.payments.map((p, i) => (
                                    <div key={p.id} className="flex items-start justify-between rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] border border-[#E5E0D8] dark:border-[#2A2F2C] p-3">
                                        <div className="text-xs space-y-0.5">
                                            <div className="font-semibold text-[#161614] dark:text-[#F4F4F0]">
                                                Payment #{i + 1} &mdash; {p.payment_method}
                                            </div>
                                            {p.reference_notes && (
                                                <div className="text-[#1B4332] dark:text-[#D4AF37]">Ref: {p.reference_notes}</div>
                                            )}
                                            <div className="text-[#1B4332]/70 dark:text-[#D4AF37]/70">
                                                {new Date(p.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}
                                            </div>
                                        </div>
                                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                                            {money(p.amount)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
