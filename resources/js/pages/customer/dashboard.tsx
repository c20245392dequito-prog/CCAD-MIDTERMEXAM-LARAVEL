import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    Armchair,
    Clock,
    Hammer,
    Plus,
    Sparkles,
    CheckCircle2,
    ArrowRight,
    Eye,
} from 'lucide-react';

type Order = {
    id: number;
    total_price: string;
    deposit_paid: string;
    manufacturing_status: string;
    deposit_verified: boolean;
    created_at: string;
    custom_dimensions: string;
    furniture_model?: { name: string };
    wood_type?: { name: string };
    finish?: { color_name: string };
};

type FurnitureModel = {
    id: number;
    name: string;
    description: string | null;
    base_cost: string;
};

type Props = {
    totalOrders: number;
    pendingOrders: number;
    productionOrders: number;
    completedOrders: number;
    recentOrders: Order[];
    featuredModels: FurnitureModel[];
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

export default function CustomerDashboard({
    totalOrders,
    pendingOrders,
    productionOrders,
    completedOrders,
    recentOrders,
    featuredModels,
}: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Customer Portal', href: '/customer/dashboard' },
                { title: 'Overview', href: '/customer/dashboard' },
            ]}
        >
            <Head title="Customer Dashboard — WOODCRAFT" />

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Welcome Banner */}
                    <div className="relative overflow-hidden rounded-2xl bg-[#35291F] p-8 text-[#F4F0E8] shadow-md">
                        <div className="relative z-10 max-w-2xl">
                            <span className="inline-block rounded-full bg-[#795C43]/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D8C7AF]">
                                WOODCRAFT Bespoke Experience
                            </span>
                            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F0E8]">
                                Welcome to Your Furniture Studio
                            </h1>
                            <p className="mt-2 text-sm sm:text-base text-[#D8C7AF]/80 leading-relaxed">
                                Customize handcrafted solid wood furniture, submit precise dimension requirements, and watch your orders transition through our active workshop.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link
                                    href="/customer/customize"
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#795C43] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#8e6d4f] transition"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    Customize Furniture
                                </Link>
                                <Link
                                    href="/customer/furniture"
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#D8C7AF]/40 bg-[#35291F]/50 px-5 py-2.5 text-sm font-semibold text-[#D8C7AF] hover:bg-[#35291F] hover:text-white transition"
                                >
                                    <Armchair className="h-4 w-4" />
                                    Browse Catalog
                                </Link>
                            </div>
                        </div>

                        {/* Background subtle decoration */}
                        <div className="absolute -right-10 -bottom-10 opacity-10 text-white select-none pointer-events-none">
                            <Armchair className="h-72 w-72" />
                        </div>
                    </div>

                    {/* Quick Metric Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Total Orders
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F0E8] text-[#795C43]">
                                    <Plus className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{totalOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Placed under your account</p>
                        </div>

                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Pending Review
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                    <Clock className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{pendingOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Awaiting deposit verification</p>
                        </div>

                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    In Production
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                    <Hammer className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{productionOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Active in workshop</p>
                        </div>

                        <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                    Completed
                                </span>
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                    <CheckCircle2 className="h-5 w-5" />
                                </div>
                            </div>
                            <p className="mt-3 text-3xl font-bold text-[#35291F]">{completedOrders}</p>
                            <p className="mt-1 text-xs text-[#795C43]">Ready or delivered</p>
                        </div>
                    </div>

                    {/* Recent Orders Section */}
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between border-b border-[#D8C7AF]/60 p-6">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#35291F]">Your Recent Orders</h2>
                                <p className="text-xs text-[#795C43] mt-0.5">
                                    Real-time progress and manufacturing status
                                </p>
                            </div>
                            <Link
                                href="/customer/orders"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-[#795C43] hover:text-[#35291F]"
                            >
                                View All Orders
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {recentOrders.length === 0 ? (
                            <div className="p-12 text-center">
                                <Armchair className="mx-auto h-12 w-12 text-[#D8C7AF]" />
                                <h3 className="mt-3 font-semibold text-[#35291F]">No custom orders placed yet</h3>
                                <p className="mt-1 text-sm text-[#795C43]">
                                    Select a furniture model from our catalog and customize it to your exact specifications.
                                </p>
                                <Link
                                    href="/customer/customize"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#795C43] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#35291F] transition"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    Configure an Order
                                </Link>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F4F0E8]/60 text-xs uppercase tracking-wider text-[#795C43]">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Furniture Model</th>
                                            <th className="px-6 py-4">Wood & Finish</th>
                                            <th className="px-6 py-4">Total Cost</th>
                                            <th className="px-6 py-4">Deposit Status</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#D8C7AF]/40">
                                        {recentOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-[#F4F0E8]/30 transition">
                                                <td className="px-6 py-4 font-mono font-bold text-[#35291F]">
                                                    #{order.id}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#35291F]">
                                                    {order.furniture_model?.name ?? 'Bespoke Model'}
                                                </td>
                                                <td className="px-6 py-4 text-[#795C43]">
                                                    {order.wood_type?.name ?? 'Standard'} &bull; {order.finish?.color_name ?? 'Natural'}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#35291F]">
                                                    {money(order.total_price)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {order.deposit_verified ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Verified ({money(order.deposit_paid)})
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                                                            Pending ({money(order.deposit_paid)})
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-semibold ${getStatusBadge(order.manufacturing_status)}`}>
                                                        {order.manufacturing_status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={`/customer/orders/${order.id}/track`}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#D8C7AF] bg-white px-3 py-1.5 text-xs font-semibold text-[#795C43] hover:border-[#795C43] hover:bg-[#F4F0E8] transition"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Track
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Featured Furniture Collection */}
                    <div>
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#35291F]">Featured Collection</h2>
                                <p className="text-xs text-[#795C43]">Handcrafted models ready for customized dimensions</p>
                            </div>
                            <Link
                                href="/customer/furniture"
                                className="text-sm font-semibold text-[#795C43] hover:text-[#35291F]"
                            >
                                Explore Entire Catalog &rarr;
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {featuredModels.map((model) => (
                                <div
                                    key={model.id}
                                    className="flex flex-col justify-between rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm hover:shadow-md transition"
                                >
                                    <div>
                                        <div className="flex h-36 items-center justify-center rounded-xl bg-[#F4F0E8] text-[#795C43]">
                                            <Armchair className="h-16 w-16 opacity-70" />
                                        </div>
                                        <h3 className="mt-4 font-serif text-lg font-bold text-[#35291F]">{model.name}</h3>
                                        <p className="mt-1 text-xs text-[#795C43] line-clamp-2">
                                            {model.description || 'Premium solid wood craftsmanship built for longevity.'}
                                        </p>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-[#D8C7AF]/40 pt-4">
                                        <div>
                                            <span className="text-[10px] uppercase tracking-wider text-[#795C43]">Base Cost</span>
                                            <p className="text-base font-bold text-[#35291F]">{money(model.base_cost)}</p>
                                        </div>
                                        <Link
                                            href={`/customer/customize?model_id=${model.id}`}
                                            className="rounded-xl bg-[#795C43] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#35291F] transition"
                                        >
                                            Customize &rarr;
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
