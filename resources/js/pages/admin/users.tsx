import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Head, router, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { Shield, ShieldAlert, ShieldCheck, UserCheck, Users, X } from 'lucide-react';
import { useState } from 'react';

type UserItem = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff' | 'customer';
    custom_orders_count: number;
    created_at: string;
};

type Props = {
    users: {
        data: UserItem[];
        links: any[];
    };
};

export default function AdminUsers({ users }: Props) {
    const { auth } = usePage<SharedData>().props;
    const currentAdminId = auth.user?.id;

    const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
    const [selectedRole, setSelectedRole] = useState<'admin' | 'staff' | 'customer'>('customer');

    const openRoleModal = (user: UserItem) => {
        setSelectedUser(user);
        setSelectedRole(user.role);
    };

    const handleRoleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        router.patch(`/admin/users/${selectedUser.id}/role`, {
            role: selectedRole,
        }, {
            onSuccess: () => {
                setSelectedUser(null);
            },
        });
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'admin':
                return 'bg-[#795C43] text-white';
            case 'staff':
                return 'bg-blue-100 text-blue-800 border border-blue-200';
            default:
                return 'bg-[#F4F0E8] text-[#795C43] border border-[#D8C7AF]';
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'User Management', href: '/admin/users' },
            ]}
        >
            <Head title="User Role Management — WOODCRAFT Administrator" />

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-6xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Access Control & Security
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#35291F]">
                                User & Role Management
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Review registered accounts, assign Production Staff permissions, or appoint Administrators.
                            </p>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#D8C7AF] bg-white shadow-sm">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F4F0E8]/70 text-xs uppercase tracking-wider text-[#795C43]">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">User Details</th>
                                    <th className="px-6 py-4">Current Role</th>
                                    <th className="px-6 py-4">Orders Placed</th>
                                    <th className="px-6 py-4">Registered On</th>
                                    <th className="px-6 py-4 text-right">Role Governance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#D8C7AF]/40">
                                {users.data.map((user) => {
                                    const isSelf = user.id === currentAdminId;

                                    return (
                                        <tr key={user.id} className="hover:bg-[#F4F0E8]/30 transition">
                                            <td className="px-6 py-4 font-mono font-bold text-[#35291F]">#{user.id}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-[#35291F] flex items-center gap-1.5">
                                                    {user.name}
                                                    {isSelf && (
                                                        <span className="rounded bg-[#D8C7AF]/50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#795C43]">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-[#795C43]">{user.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wider ${getRoleBadge(user.role)}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs font-medium text-[#795C43]">
                                                {user.custom_orders_count} orders
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#795C43]">
                                                {new Date(user.created_at).toLocaleDateString('en-PH', { dateStyle: 'medium' })}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    onClick={() => openRoleModal(user)}
                                                    disabled={isSelf}
                                                    variant="outline"
                                                    className="border-[#D8C7AF] text-[#795C43] hover:bg-[#F4F0E8] text-xs py-1 px-3 disabled:opacity-40"
                                                >
                                                    <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                                                    Change Role
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Change Role Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#D8C7AF]">
                        <div className="flex items-center justify-between border-b border-[#D8C7AF] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#35291F]">
                                Assign System Role
                            </h3>
                            <button onClick={() => setSelectedUser(null)} className="text-[#795C43]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleRoleSubmit} className="mt-4 space-y-4">
                            <div className="rounded-xl bg-[#F4F0E8] p-3 text-xs space-y-1">
                                <div><span className="font-semibold">User:</span> {selectedUser.name}</div>
                                <div><span className="font-semibold">Email:</span> {selectedUser.email}</div>
                                <div><span className="font-semibold">Current Role:</span> <span className="uppercase font-bold">{selectedUser.role}</span></div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#35291F] mb-1">
                                    Select New System Role
                                </label>
                                <select
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value as any)}
                                    className="w-full rounded-xl border border-[#D8C7AF] p-2.5 text-sm text-[#35291F] focus:ring-[#795C43]"
                                >
                                    <option value="customer">Customer (Access Customer Portal only)</option>
                                    <option value="staff">Production Staff (Access Workshop & Queue)</option>
                                    <option value="admin">Administrator (Full Administrative Access)</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setSelectedUser(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="bg-[#795C43] hover:bg-[#35291F] text-white">
                                    Update Role
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
