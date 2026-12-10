import AppLayout from '@/layouts/app-layout';
import InputError from '@/components/input-error';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit, Palette, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

type Finish = {
    id: number;
    color_name: string;
    custom_orders_count: number;
};

type Props = {
    finishes: {
        data: Finish[];
        links: any[];
    };
};

export default function AdminFinishes({ finishes }: Props) {
    const [editingFinish, setEditingFinish] = useState<Finish | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    const createForm = useForm({
        color_name: '',
    });

    const editForm = useForm({
        color_name: '',
    });

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/finishes', {
            onSuccess: () => {
                createForm.reset();
                setIsCreating(false);
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingFinish) return;

        editForm.put(`/admin/finishes/${editingFinish.id}`, {
            onSuccess: () => {
                setEditingFinish(null);
            },
        });
    };

    const openEdit = (finish: Finish) => {
        setEditingFinish(finish);
        editForm.setData({ color_name: finish.color_name });
    };

    const handleDelete = (f: Finish) => {
        const msg =
            f.custom_orders_count > 0
                ? `"${f.color_name}" is linked to ${f.custom_orders_count} customer order(s). Deleting it will also remove those linked orders. Are you sure you want to delete it?`
                : `Are you sure you want to delete "${f.color_name}"?`;

        if (confirm(msg)) {
            router.delete(`/admin/finishes/${f.id}`, { preserveScroll: true });
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'Finishes & Stains', href: '/admin/finishes' },
            ]}
        >
            <Head title="Manage Finishes — WOODCRAFT" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-5xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Stains, Varnish & Tones
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                Finishes & Stains Management
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Manage available furniture finish tones (e.g. Natural, Walnut, Espresso, Mahogany, Matte Black).
                            </p>
                        </div>

                        <Button
                            onClick={() => setIsCreating(true)}
                            className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#12211A] dark:bg-[#16261E] text-white rounded-xl"
                        >
                            <Plus className="h-4 w-4 mr-1.5" />
                            Add Finish Tone
                        </Button>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Color / Stain Tone</th>
                                    <th className="px-6 py-4">Associated Orders</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                {finishes.data.map((f) => (
                                    <tr key={f.id} className="hover:bg-[#F2EFE9]/30 dark:bg-[#1E221F]/30 transition">
                                        <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{f.id}</td>
                                        <td className="px-6 py-4 font-semibold text-[#161614] dark:text-[#F4F4F0] flex items-center gap-2">
                                            <Palette className="h-4 w-4 text-[#1B4332] dark:text-[#D4AF37]" />
                                            {f.color_name}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                            {f.custom_orders_count} orders
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Button
                                                onClick={() => openEdit(f)}
                                                variant="outline"
                                                className="border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27] text-xs py-1 px-2.5"
                                            >
                                                <Edit className="h-3.5 w-3.5 mr-1" />
                                                Edit
                                            </Button>
                                            <Button
                                                onClick={() => handleDelete(f)}
                                                variant="destructive"
                                                className="text-xs py-1 px-2.5"
                                            >
                                                <Trash2 className="h-3.5 w-3.5 mr-1" />
                                                Delete
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <Pagination links={finishes.links} className="border-t border-[#E5E0D8] dark:border-[#2A2F2C] px-4" />
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            {isCreating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C]">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">Add Finish Tone</h3>
                            <button onClick={() => setIsCreating(false)} className="text-[#1B4332] dark:text-[#D4AF37]"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
                            <div>
                                <Label htmlFor="f_name" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Finish / Stain Name</Label>
                                <Input
                                    id="f_name"
                                    required
                                    value={createForm.data.color_name}
                                    onChange={(e) => createForm.setData('color_name', e.target.value)}
                                    placeholder="e.g. Espresso Oak"
                                    className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1"
                                />
                                <InputError message={createForm.errors.color_name} />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
                                <Button type="submit" disabled={createForm.processing} className="bg-[#1B4332] dark:bg-[#2D6A4F] text-white">Save</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editingFinish && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C]">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">Edit Finish Tone</h3>
                            <button onClick={() => setEditingFinish(null)} className="text-[#1B4332] dark:text-[#D4AF37]"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
                            <div>
                                <Label htmlFor="edit_f_name" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Finish / Stain Name</Label>
                                <Input
                                    id="edit_f_name"
                                    required
                                    value={editForm.data.color_name}
                                    onChange={(e) => editForm.setData('color_name', e.target.value)}
                                    className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1"
                                />
                                <InputError message={editForm.errors.color_name} />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setEditingFinish(null)}>Cancel</Button>
                                <Button type="submit" disabled={editForm.processing} className="bg-[#1B4332] dark:bg-[#2D6A4F] text-white">Save Changes</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
