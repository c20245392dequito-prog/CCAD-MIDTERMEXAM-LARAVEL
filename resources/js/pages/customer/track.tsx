import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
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
} from 'lucide-react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    custom_dimensions: string;
    base_cost: string;
    customization_fee: string;
    deposit_paid: string;
    total_price: string;
    manufacturing_status: string;
    deposit_verified: boolean;
    deposit_verified_at: string | null;
    created_at: string;
    furniture_model?: { name: string; description: string | null };
    wood_type?: { name: string };
    finish?: { color_name: string };
    verified_by?: { name: string };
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
    const minRequiredDeposit = totalPrice * 0.40;
    const remainingBalance = Math.max(0, totalPrice - depositPaid);

    // Compute active step in lifecycle:
    // 0 = Order Placed (Pending)
    // 1 = Deposit Verified
    // 2 = In Production
    // 3 = Completed
    let activeStep = 0;
    if (order.manufacturing_status === 'Completed') {
        activeStep = 3;
    } else if (order.manufacturing_status === 'In Production') {
        activeStep = 2;
    } else if (order.deposit_verified) {
        activeStep = 1;
    }

    const steps = [
        { label: 'Order Submitted', desc: 'Received & specifications logged', icon: Clock },
        { label: 'Deposit Verified', desc: '40% minimum requirement met', icon: ShieldCheck },
        { label: 'In Production', desc: 'Crafting & timber cutting active', icon: Hammer },
        { label: 'Completed', desc: 'Quality inspection & finished piece', icon: CheckCircle2 },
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

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-5xl space-y-8">
                    {/* Header Banner */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-sm font-bold uppercase tracking-wider text-[#795C43]">
                                    Order #{order.id}
                                </span>
                                <span className="rounded-full bg-[#D8C7AF]/50 px-2.5 py-0.5 text-xs font-semibold text-[#795C43]">
                                    {order.manufacturing_status}
                                </span>
                            </div>
                            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#35291F]">
                                {order.furniture_model?.name ?? 'Custom Furniture Piece'}
                            </h1>
                            <p className="mt-1 text-xs text-[#795C43]">
                                Submitted on {new Date(order.created_at).toLocaleDateString('en-PH', { dateStyle: 'long' })}
                            </p>
                        </div>

                        <Link
                            href="/customer/orders"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#795C43] hover:text-[#35291F]"
                        >
                            &larr; Return to Orders
                        </Link>
                    </div>

                    {/* Manufacturing Lifecycle Progress Timeline */}
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                            Manufacturing Lifecycle
                        </span>
                        <h2 className="mt-1 font-serif text-xl font-bold text-[#35291F]">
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
                                                    ? 'bg-[#795C43] text-white ring-4 ring-[#D8C7AF]/60'
                                                    : isPassed
                                                    ? 'bg-[#71806A] text-white'
                                                    : 'bg-[#F4F0E8] text-[#795C43]/50 border border-[#D8C7AF]'
                                            }`}
                                        >
                                            <Icon className="h-6 w-6" />
                                        </div>

                                        <p className={`mt-3 text-sm font-bold ${isPassed ? 'text-[#35291F]' : 'text-[#795C43]/60'}`}>
                                            {s.label}
                                        </p>
                                        <p className="mt-1 text-xs text-[#795C43]">{s.desc}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Order Details & Financial Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Specifications Card */}
                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm space-y-5">
                            <div className="flex items-center gap-2 border-b border-[#D8C7AF]/40 pb-4">
                                <Armchair className="h-5 w-5 text-[#795C43]" />
                                <h3 className="font-serif text-lg font-bold text-[#35291F]">Custom Specifications</h3>
                            </div>

                            <div className="space-y-4 text-sm">
                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                        Baseline Furniture Model
                                    </span>
                                    <p className="font-bold text-[#35291F] text-base">
                                        {order.furniture_model?.name ?? 'Standard Model'}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                            Selected Timber
                                        </span>
                                        <p className="font-semibold text-[#35291F] flex items-center gap-1.5 mt-0.5">
                                            <Trees className="h-4 w-4 text-[#795C43]" />
                                            {order.wood_type?.name ?? 'Solid Timber'}
                                        </p>
                                    </div>

                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                            Finish Stain Tone
                                        </span>
                                        <p className="font-semibold text-[#35291F] flex items-center gap-1.5 mt-0.5">
                                            <Palette className="h-4 w-4 text-[#795C43]" />
                                            {order.finish?.color_name ?? 'Natural Finish'}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                        Custom Dimensions
                                    </span>
                                    <div className="mt-1 rounded-xl bg-[#F4F0E8] p-3 font-mono text-sm text-[#35291F] flex items-center gap-2">
                                        <Ruler className="h-4 w-4 text-[#795C43] shrink-0" />
                                        <span>{order.custom_dimensions}</span>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                        Client Contact Information
                                    </span>
                                    <p className="font-medium text-[#35291F] mt-0.5">{order.client_name}</p>
                                    <p className="text-xs text-[#795C43]">{order.contact_email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Financial Ledger & 40% Deposit Policy Card */}
                        <div className="rounded-2xl border border-[#795C43]/40 bg-[#35291F] p-6 sm:p-8 text-[#F4F0E8] shadow-md space-y-6">
                            <div className="flex items-center gap-2 border-b border-[#795C43]/40 pb-4">
                                <DollarSign className="h-5 w-5 text-[#D8C7AF]" />
                                <h3 className="font-serif text-lg font-bold text-white">Financial Ledger</h3>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between text-[#D8C7AF]">
                                    <span>Model Base Cost:</span>
                                    <span className="font-mono font-semibold text-white">{money(order.base_cost)}</span>
                                </div>

                                <div className="flex items-center justify-between text-[#D8C7AF]">
                                    <span>Customization Fee:</span>
                                    <span className="font-mono font-semibold text-white">{money(order.customization_fee)}</span>
                                </div>

                                <div className="border-t border-[#795C43]/60 pt-3 flex items-center justify-between font-serif text-base font-bold text-white">
                                    <span>Total Contract Price:</span>
                                    <span className="font-mono text-xl text-[#D8C7AF]">{money(order.total_price)}</span>
                                </div>

                                <div className="flex items-center justify-between text-[#D8C7AF] pt-2">
                                    <span>Deposit Recorded:</span>
                                    <span className="font-mono font-semibold text-white">{money(order.deposit_paid)}</span>
                                </div>

                                <div className="flex items-center justify-between text-[#D8C7AF]">
                                    <span>Remaining Balance:</span>
                                    <span className="font-mono font-semibold text-white">{money(remainingBalance)}</span>
                                </div>
                            </div>

                            {/* 40% Deposit Rule Status */}
                            <div className="rounded-xl border border-[#795C43] bg-[#251C15] p-4 text-xs space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-[#D8C7AF] uppercase tracking-wider font-semibold">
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
                                    <p className="text-[11px] text-[#D8C7AF]/60 flex items-center gap-1 pt-1">
                                        <UserCheck className="h-3 w-3" />
                                        Verified by: {order.verified_by.name}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
