import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Hammer,
    Play,
    Ruler,
    Search,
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
    created_at: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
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

export default function StaffQueue({ orders, currentFilter }: Props) {
    const handleStatusUpdate = (orderId: number, newStatus: string) => {
        router.patch(`/staff/orders/${orderId}/status`, {
            manufacturing_status: newStatus,
        });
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

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Workshop Operations
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#35291F]">
                                Full Manufacturing Queue
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43]">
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
                                            ? 'bg-[#795C43] text-white shadow'
                                            : 'bg-white border border-[#D8C7AF] text-[#795C43] hover:bg-[#F4F0E8]'
                                    }`}
                                >
                                    {f === 'all' ? 'All Orders' : f}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Orders Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#D8C7AF] bg-white shadow-sm">
                        {orders.data.length === 0 ? (
                            <div className="p-12 text-center text-[#795C43]">
                                No orders matching the current filter.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F4F0E8]/70 text-xs uppercase tracking-wider text-[#795C43]">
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
                                                    </td>
                                                    <td className="px-6 py-4 text-xs font-mono text-[#35291F] max-w-xs">
                                                        <div className="rounded bg-[#F4F0E8] p-1.5 border border-[#D8C7AF]/50">
                                                            {order.custom_dimensions}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs">
                                                        <div>{money(deposit)} of {money(total)}</div>
                                                        <div className="text-[10px] text-[#795C43]">Min 40%: {money(minDeposit)}</div>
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
                                                            {order.manufacturing_status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right space-x-2">
                                                        {order.manufacturing_status === 'Pending' && (
                                                            <Button
                                                                onClick={() => handleStatusUpdate(order.id, 'In Production')}
                                                                disabled={!qualifies}
                                                                className="bg-[#795C43] hover:bg-[#35291F] text-white text-xs py-1 px-3 rounded-lg disabled:opacity-40"
                                                            >
                                                                <Play className="h-3 w-3 mr-1" />
                                                                Start
                                                            </Button>
                                                        )}
                                                        {order.manufacturing_status === 'In Production' && (
                                                            <Button
                                                                onClick={() => handleStatusUpdate(order.id, 'Completed')}
                                                                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1 px-3 rounded-lg"
                                                            >
                                                                <CheckCircle2 className="h-3 w-3 mr-1" />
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
        </AppLayout>
    );
}
