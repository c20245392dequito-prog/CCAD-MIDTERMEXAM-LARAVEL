import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Hammer,
    Layers,
    Play,
    Ruler,
    Trees,
} from 'lucide-react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    custom_dimensions: string;
    total_price: string;
    deposit_paid: string;
    deposit_verified: boolean;
    manufacturing_status: string;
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
}: Props) {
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

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Workshop Operations & Assembly
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#35291F]">
                                Production Staff Command
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Monitor active woodworking queues, timber specifications, and update manufacturing stages.
                            </p>
                        </div>

                        <Link
                            href="/staff/orders"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#795C43] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#35291F] transition shrink-0"
                        >
                            <Layers className="h-4 w-4" />
                            Full Production Queue
                        </Link>
                    </div>

                    {/* Operational Metric Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Awaiting Production
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                    <Clock className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{pendingOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Needs 40% deposit validation</p>
                        </div>

                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Active in Workshop
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                    <Hammer className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{productionOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Cutting, joinery, and sanding</p>
                        </div>

                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Completed Pieces
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{completedOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Finished manufacturing</p>
                        </div>

                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Total Orders
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F0E8] text-[#795C43]">
                                    <Layers className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{totalOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">All recorded custom orders</p>
                        </div>
                    </div>

                    {/* Active Production Workshop Grid */}
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                                    Currently on Workbench
                                </span>
                                <h2 className="font-serif text-2xl font-bold text-[#35291F]">Active In-Production Orders</h2>
                            </div>
                            <span className="rounded-full bg-blue-100 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-800">
                                {productionOrders} In Progress
                            </span>
                        </div>

                        {activeProduction.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#D8C7AF] p-8 text-center text-[#795C43]">
                                No orders currently in production. Check the awaiting queue below to start.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {activeProduction.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex flex-col justify-between rounded-xl border border-[#D8C7AF] bg-[#F4F0E8]/40 p-5 shadow-sm"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-mono text-xs font-bold text-[#795C43]">#{order.id}</span>
                                                <span className="rounded-full bg-blue-100 border border-blue-200 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                                                    In Production
                                                </span>
                                            </div>
                                            <h3 className="mt-2 font-serif text-lg font-bold text-[#35291F]">
                                                {order.furniture_model?.name ?? 'Bespoke Model'}
                                            </h3>
                                            <div className="mt-3 space-y-1 text-xs text-[#795C43]">
                                                <div><span className="font-semibold text-[#35291F]">Client:</span> {order.client_name}</div>
                                                <div><span className="font-semibold text-[#35291F]">Wood & Stain:</span> {order.wood_type?.name} &bull; {order.finish?.color_name}</div>
                                                <div className="mt-2 rounded-lg bg-white p-2 font-mono text-[11px] text-[#35291F] border border-[#D8C7AF]/60">
                                                    <Ruler className="inline h-3.5 w-3.5 text-[#795C43] mr-1" />
                                                    {order.custom_dimensions}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-5 pt-4 border-t border-[#D8C7AF]/50 flex items-center justify-between">
                                            <span className="text-xs text-[#795C43]">
                                                Deposit: <span className="font-bold text-[#35291F]">{money(order.deposit_paid)}</span>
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
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm">
                        <div className="mb-6">
                            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                                Up Next in Queue
                            </span>
                            <h2 className="font-serif text-2xl font-bold text-[#35291F]">Orders Awaiting Production</h2>
                            <p className="text-xs text-[#795C43] mt-0.5">
                                Orders must have at least 40% deposit before workshop fabrication can begin.
                            </p>
                        </div>

                        {awaitingProduction.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-[#D8C7AF] p-8 text-center text-[#795C43]">
                                No pending orders waiting for production.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F4F0E8]/70 text-xs uppercase tracking-wider text-[#795C43]">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Client</th>
                                            <th className="px-6 py-4">Model & Dimensions</th>
                                            <th className="px-6 py-4">Deposit Status</th>
                                            <th className="px-6 py-4 text-right">Production Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#D8C7AF]/40">
                                        {awaitingProduction.map((order) => {
                                            const total = Number(order.total_price);
                                            const deposit = Number(order.deposit_paid);
                                            const minDeposit = total * 0.40;
                                            const qualifies = deposit >= minDeposit;

                                            return (
                                                <tr key={order.id} className="hover:bg-[#F4F0E8]/30 transition">
                                                    <td className="px-6 py-4 font-mono font-bold text-[#35291F]">#{order.id}</td>
                                                    <td className="px-6 py-4 font-medium text-[#35291F]">{order.client_name}</td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <span className="font-bold text-[#35291F]">{order.furniture_model?.name}</span>
                                                        <div className="text-[#795C43] font-mono">{order.custom_dimensions}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div>Paid: <span className="font-bold">{money(deposit)}</span> of {money(total)}</div>
                                                        <div className="text-[11px] text-[#795C43]">40% Min: {money(minDeposit)}</div>
                                                        {qualifies ? (
                                                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold mt-0.5">
                                                                <CheckCircle2 className="h-3 w-3" /> Ready for Production
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium mt-0.5">
                                                                <AlertCircle className="h-3 w-3" /> Insufficient Deposit
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Button
                                                            onClick={() => handleStatusUpdate(order.id, 'In Production')}
                                                            disabled={!qualifies}
                                                            className="bg-[#795C43] hover:bg-[#35291F] text-white text-xs py-1.5 px-3 rounded-lg disabled:opacity-40"
                                                        >
                                                            <Play className="h-3.5 w-3.5 mr-1" />
                                                            Start Production
                                                        </Button>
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
        </AppLayout>
    );
}
