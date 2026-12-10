import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/pagination';
import { Head, Link } from '@inertiajs/react';
import { Armchair, CheckCircle2, Eye, Plus, Sparkles } from 'lucide-react';

type Order = {
    id: number;
    client_name: string;
    contact_email: string;
    custom_dimensions: string;
    base_cost: string;
    customization_fee: string;
    deposit_paid: string;
    total_price: string;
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

export default function CustomerOrders({ orders }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Customer Portal', href: '/customer/dashboard' },
                { title: 'My Custom Orders', href: '/customer/orders' },
            ]}
        >
            <Head title="My Custom Orders — WOODCRAFT" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Order History & Status
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                My Custom Furniture Orders
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Track the manufacturing progress and deposit verification for all your orders.
                            </p>
                        </div>

                        <Link
                            href="/customer/customize"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#12211A] dark:bg-[#16261E] transition shrink-0"
                        >
                            <Plus className="h-4 w-4" />
                            Place New Custom Order
                        </Link>
                    </div>

                    {/* Orders Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm">
                        {orders.data.length === 0 ? (
                            <div className="p-12 text-center">
                                <Armchair className="mx-auto h-12 w-12 text-[#B68D40] dark:text-[#D4AF37]" />
                                <h3 className="mt-3 font-semibold text-[#161614] dark:text-[#F4F4F0]">No orders found</h3>
                                <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                    You have not submitted any custom furniture orders yet.
                                </p>
                                <Link
                                    href="/customer/customize"
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] dark:bg-[#2D6A4F] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#12211A] dark:bg-[#16261E] transition"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    Customize a Piece
                                </Link>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Furniture Model</th>
                                            <th className="px-6 py-4">Specifications</th>
                                            <th className="px-6 py-4">Dimensions</th>
                                            <th className="px-6 py-4">Total Price</th>
                                            <th className="px-6 py-4">Deposit</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                        {orders.data.map((order) => (
                                            <tr key={order.id} className="hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition">
                                                <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">
                                                    #{order.id}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#161614] dark:text-[#F4F4F0]">
                                                    {order.furniture_model?.name ?? 'Bespoke Model'}
                                                </td>
                                                <td className="px-6 py-4 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                                    <div><span className="font-semibold text-[#161614] dark:text-[#F4F4F0]">Timber:</span> {order.wood_type?.name ?? 'Standard'}</div>
                                                    <div><span className="font-semibold text-[#161614] dark:text-[#F4F4F0]">Finish:</span> {order.finish?.color_name ?? 'Natural'}</div>
                                                </td>
                                                <td className="px-6 py-4 text-xs font-mono text-[#161614] dark:text-[#F4F4F0] max-w-xs truncate">
                                                    {order.custom_dimensions}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-[#161614] dark:text-[#F4F4F0]">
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
                                                        {order.manufacturing_status === 'In Production'
                                                            ? 'Still on Customization'
                                                            : order.manufacturing_status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={`/customer/orders/${order.id}/track`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] px-3 py-1.5 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:border-[#1B4332] dark:border-[#34A874] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27] transition"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Track Progress
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <Pagination links={orders.links} className="border-t border-[#E5E0D8] dark:border-[#2A2F2C] px-4" />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
