import AppLayout from '@/layouts/app-layout';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Head, router, usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import {
    AlertCircle,
    Check,
    CheckCircle2,
    Clock,
    Shield,
    ShieldAlert,
    ShieldCheck,
    UserCheck,
    Users,
    Wrench,
    X,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

type UserItem = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff' | 'customer';
    approval_status?: 'pending' | 'approved' | 'rejected';
    custom_orders_count: number;
    created_at: string;
};

type Props = {
    users: {
        data: UserItem[];
        links: any[];
    };
    pendingStaff?: UserItem[];
};

export default function AdminUsers({ users, pendingStaff = [] }: Props) {
    const { auth } = usePage<SharedData>().props;
    const currentAdminId = auth.user?.id;

    const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
    const [selectedRole, setSelectedRole] = useState<'admin' | 'staff' | 'customer'>('customer');
    const [selectedStatus, setSelectedStatus] = useState<'pending' | 'approved' | 'rejected'>('approved');

    const openRoleModal = (user: UserItem) => {
        setSelectedUser(user);
        setSelectedRole(user.role);
        // For non-staff roles, approval_status is always 'approved'
        setSelectedStatus(user.role === 'staff' ? (user.approval_status || 'approved') : 'approved');
    };

    const handleRoleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        // Only send approval_status when the target role is staff
        const payload: { role: string; approval_status?: string } = { role: selectedRole };
        if (selectedRole === 'staff') {
            payload.approval_status = selectedStatus;
        }

        router.patch(
            `/admin/users/${selectedUser.id}/role`,
            payload,
            {
                onSuccess: () => setSelectedUser(null),
            }
        );
    };

    const handleApproveStaff = (user: UserItem) => {
        if (confirm(`Approve workshop staff account for "${user.name}" (${user.email})? They will be granted full access to the production workshop.`)) {
            router.patch(
                `/admin/users/${user.id}/approve`,
                {},
                {
                    preserveScroll: true,
                }
            );
        }
    };

    const handleCancelStaff = (user: UserItem) => {
        if (confirm(`Cancel/Decline staff registration for "${user.name}" (${user.email})?`)) {
            router.patch(
                `/admin/users/${user.id}/cancel`,
                {},
                {
                    preserveScroll: true,
                }
            );
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'admin':
                return 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white';
            case 'staff':
                return 'bg-blue-100 text-blue-800 border border-blue-200';
            default:
                return 'bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37] border border-[#E5E0D8] dark:border-[#2A2F2C]';
        }
    };

    const getApprovalBadge = (status?: string, role?: string) => {
        if (role !== 'staff') {
            return (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Active
                </span>
            );
        }

        switch (status) {
            case 'approved':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        Approved
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 border border-rose-300">
                        <XCircle className="h-3 w-3 text-rose-600" />
                        Cancelled
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-300 animate-pulse">
                        <Clock className="h-3 w-3 text-amber-600" />
                        Pending Approval
                    </span>
                );
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'User Management', href: '/admin/users' },
            ]}
        >
            <Head title="User Role & Staff Approvals — WOODCRAFT Administrator" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-6xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Access Control & Security
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                User & Staff Governance
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Review registered accounts, approve or cancel pending Workshop Staff applications, and manage role permissions.
                            </p>
                        </div>
                    </div>

                    {/* Pending Staff Approvals Section */}
                    {pendingStaff && pendingStaff.length > 0 && (
                        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-5 shadow-sm space-y-4">
                            <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-200 text-amber-900">
                                        <Clock className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h2 className="font-serif font-bold text-lg text-amber-950">
                                            Pending Workshop Staff Approvals ({pendingStaff.length})
                                        </h2>
                                        <p className="text-xs text-amber-800">
                                            The following users have registered as Workshop Staff and require administrator approval before logging in.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {pendingStaff.map((staff) => (
                                    <div
                                        key={staff.id}
                                        className="rounded-xl border border-amber-200 bg-white dark:bg-[#181B19] p-4 shadow-sm flex flex-col justify-between gap-3"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-sm text-[#161614] dark:text-[#F4F4F0] flex items-center gap-1.5">
                                                    <Wrench className="h-4 w-4 text-[#1B4332] dark:text-[#D4AF37]" />
                                                    {staff.name}
                                                </span>
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                                                    Pending
                                                </span>
                                            </div>
                                            <div className="text-xs text-[#1B4332] dark:text-[#D4AF37] font-mono">{staff.email}</div>
                                            <div className="text-[11px] text-stone-500">
                                                Registered: {new Date(staff.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                                            <Button
                                                onClick={() => handleApproveStaff(staff)}
                                                className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1.5 h-auto shadow-sm"
                                            >
                                                <Check className="h-3.5 w-3.5 mr-1" />
                                                Approve Staff
                                            </Button>
                                            <Button
                                                onClick={() => handleCancelStaff(staff)}
                                                variant="outline"
                                                className="border-rose-300 text-rose-700 hover:bg-rose-50 text-xs py-1.5 h-auto"
                                            >
                                                <X className="h-3.5 w-3.5 mr-1" />
                                                Cancel / Decline
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Users Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm">
                        <div className="px-6 py-4 border-b border-[#E5E0D8]/70 dark:border-[#2A2F2C] bg-[#F2EFE9]/50 dark:bg-[#1E221F]/50 flex items-center justify-between">
                            <h2 className="font-serif font-bold text-base text-[#161614] dark:text-[#F4F4F0]">
                                System Accounts Directory
                            </h2>
                            <span className="text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                Showing all Customers, Workshop Staff, and Administrators
                            </span>
                        </div>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">User Details</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Orders</th>
                                    <th className="px-6 py-4">Registered</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                {users.data.map((user) => {
                                    const isSelf = user.id === currentAdminId;
                                    const isStaffPending = user.role === 'staff' && user.approval_status === 'pending';

                                    return (
                                        <tr key={user.id} className={`hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition ${isStaffPending ? 'bg-amber-50/40' : ''}`}>
                                            <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{user.id}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-[#161614] dark:text-[#F4F4F0] flex items-center gap-1.5">
                                                    {user.name}
                                                    {isSelf && (
                                                        <span className="rounded bg-[#1B4332]/10 dark:bg-[#D4AF37]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#1B4332] dark:text-[#D4AF37]">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-[#1B4332] dark:text-[#D4AF37] font-mono">{user.email}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wider ${getRoleBadge(user.role)}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {getApprovalBadge(user.approval_status, user.role)}
                                            </td>
                                            <td className="px-6 py-4 text-xs font-medium text-[#1B4332] dark:text-[#D4AF37]">
                                                {user.custom_orders_count} orders
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                                {new Date(user.created_at).toLocaleDateString('en-PH', { dateStyle: 'medium' })}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    {isStaffPending && (
                                                        <>
                                                            <Button
                                                                onClick={() => handleApproveStaff(user)}
                                                                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs py-1 px-2.5 h-auto"
                                                                title="Approve Staff Account"
                                                            >
                                                                <Check className="h-3.5 w-3.5 mr-1" />
                                                                Approve
                                                            </Button>
                                                            <Button
                                                                onClick={() => handleCancelStaff(user)}
                                                                variant="outline"
                                                                className="border-rose-300 text-rose-700 hover:bg-rose-50 text-xs py-1 px-2.5 h-auto"
                                                                title="Cancel / Decline Staff Account"
                                                            >
                                                                <X className="h-3.5 w-3.5 mr-1" />
                                                                Cancel
                                                            </Button>
                                                        </>
                                                    )}

                                                    <Button
                                                        onClick={() => openRoleModal(user)}
                                                        disabled={isSelf}
                                                        variant="outline"
                                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27] text-xs py-1 px-3 disabled:opacity-40"
                                                    >
                                                        <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                                                        Manage
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <Pagination links={users.links} className="border-t border-[#E5E0D8] dark:border-[#2A2F2C] px-4" />
                    </div>
                </div>
            </div>

            {/* Change Role & Status Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C]">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">
                                Manage Account & Permissions
                            </h3>
                            <button onClick={() => setSelectedUser(null)} className="text-[#1B4332] dark:text-[#D4AF37]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleRoleSubmit} className="mt-4 space-y-4">
                            <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-3 text-xs space-y-1">
                                <div><span className="font-semibold">User:</span> {selectedUser.name}</div>
                                <div><span className="font-semibold">Email:</span> {selectedUser.email}</div>
                                <div><span className="font-semibold">Current Role:</span> <span className="uppercase font-bold">{selectedUser.role}</span></div>
                                <div><span className="font-semibold">Approval Status:</span> <span className="uppercase font-bold">{selectedUser.approval_status || 'approved'}</span></div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                    System Role
                                </label>
                                <select
                                    value={selectedRole}
                                    onChange={(e) => {
                                        const role = e.target.value as 'admin' | 'staff' | 'customer';
                                        setSelectedRole(role);
                                        // Reset approval status when switching away from staff
                                        if (role !== 'staff') setSelectedStatus('approved');
                                    }}
                                    className="w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-2.5 text-sm text-[#161614] dark:text-[#F4F4F0] focus:outline-none focus:ring-2 focus:ring-[#1B4332] dark:focus:ring-[#34A874]"
                                >
                                    <option value="customer">Customer (Access Customer Portal only)</option>
                                    <option value="staff">Production Staff (Access Workshop &amp; Queue)</option>
                                    <option value="admin">Administrator (Full Administrative Access)</option>
                                </select>
                            </div>

                            {selectedRole === 'staff' && (
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0] mb-1">
                                        Staff Approval Status
                                    </label>
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value as any)}
                                        className="w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-2.5 text-sm text-[#161614] dark:text-[#F4F4F0] focus:outline-none focus:ring-2 focus:ring-[#1B4332] dark:focus:ring-[#34A874]"
                                    >
                                        <option value="approved">Approved &amp; Active (Can log in)</option>
                                        <option value="pending">Pending Approval (Awaiting admin)</option>
                                        <option value="rejected">Cancelled / Declined (Cannot log in)</option>
                                    </select>
                                </div>
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setSelectedUser(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#12211A] dark:bg-[#16261E] text-white">
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
