import AppLayout from '@/layouts/app-layout';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, router, useForm } from '@inertiajs/react';
import { Armchair, Edit, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

type FurnitureModel = {
    id: number;
    name: string;
    description: string | null;
    base_cost: string;
    custom_orders_count: number;
};

type Props = {
    furnitureModels: {
        data: FurnitureModel[];
        links: any[];
    };
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(val));

export default function AdminFurnitureModels({ furnitureModels }: Props) {
    const [editingModel, setEditingModel] = useState<FurnitureModel | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    const createForm = useForm({
        name: '',
        description: '',
        base_cost: '',
    });

    const editForm = useForm({
        name: '',
        description: '',
        base_cost: '',
    });

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/furniture-models', {
            onSuccess: () => {
                createForm.reset();
                setIsCreating(false);
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingModel) return;

        editForm.put(`/admin/furniture-models/${editingModel.id}`, {
            onSuccess: () => {
                setEditingModel(null);
            },
        });
    };

    const openEdit = (model: FurnitureModel) => {
        setEditingModel(model);
        editForm.setData({
            name: model.name,
            description: model.description || '',
            base_cost: model.base_cost,
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this furniture model?')) {
            router.delete(`/admin/furniture-models/${id}`);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'Furniture Models', href: '/admin/furniture-models' },
            ]}
        >
            <Head title="Manage Furniture Models — WOODCRAFT" />

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-6xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Catalog Governance
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#35291F]">
                                Furniture Models Management
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Create and update baseline furniture pieces and configure their starting base costs.
                            </p>
                        </div>

                        <Button
                            onClick={() => setIsCreating(true)}
                            className="bg-[#795C43] hover:bg-[#35291F] text-white rounded-xl"
                        >
                            <Plus className="h-4 w-4 mr-1.5" />
                            Add Furniture Model
                        </Button>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#D8C7AF] bg-white shadow-sm">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F4F0E8]/70 text-xs uppercase tracking-wider text-[#795C43]">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Model Name</th>
                                    <th className="px-6 py-4">Description</th>
                                    <th className="px-6 py-4">Base Cost</th>
                                    <th className="px-6 py-4">Linked Orders</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#D8C7AF]/40">
                                {furnitureModels.data.map((model) => (
                                    <tr key={model.id} className="hover:bg-[#F4F0E8]/30 transition">
                                        <td className="px-6 py-4 font-mono font-bold text-[#35291F]">#{model.id}</td>
                                        <td className="px-6 py-4 font-semibold text-[#35291F]">{model.name}</td>
                                        <td className="px-6 py-4 text-xs text-[#795C43] max-w-xs truncate">
                                            {model.description || '—'}
                                        </td>
                                        <td className="px-6 py-4 font-mono font-bold text-[#35291F]">
                                            {money(model.base_cost)}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-[#795C43]">
                                            {model.custom_orders_count} orders
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Button
                                                onClick={() => openEdit(model)}
                                                variant="outline"
                                                className="border-[#D8C7AF] text-[#795C43] hover:bg-[#F4F0E8] text-xs py-1 px-2.5"
                                            >
                                                <Edit className="h-3.5 w-3.5 mr-1" />
                                                Edit
                                            </Button>
                                            <Button
                                                onClick={() => handleDelete(model.id)}
                                                disabled={model.custom_orders_count > 0}
                                                variant="destructive"
                                                className="text-xs py-1 px-2.5 disabled:opacity-30"
                                            >
                                                <Trash2 className="h-3.5 w-3.5 mr-1" />
                                                Delete
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            {isCreating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#D8C7AF]">
                        <div className="flex items-center justify-between border-b border-[#D8C7AF] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#35291F]">
                                New Furniture Model
                            </h3>
                            <button onClick={() => setIsCreating(false)} className="text-[#795C43]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
                            <div>
                                <Label htmlFor="create_name" className="text-xs uppercase text-[#35291F]">Model Name</Label>
                                <Input
                                    id="create_name"
                                    required
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="e.g. Executive Desk"
                                    className="border-[#D8C7AF] mt-1"
                                />
                                <InputError message={createForm.errors.name} />
                            </div>

                            <div>
                                <Label htmlFor="create_desc" className="text-xs uppercase text-[#35291F]">Description</Label>
                                <textarea
                                    id="create_desc"
                                    value={createForm.data.description}
                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                    className="w-full rounded-xl border border-[#D8C7AF] p-2 text-sm mt-1"
                                    rows={3}
                                />
                                <InputError message={createForm.errors.description} />
                            </div>

                            <div>
                                <Label htmlFor="create_cost" className="text-xs uppercase text-[#35291F]">Base Cost (₱)</Label>
                                <Input
                                    id="create_cost"
                                    type="number"
                                    step="50"
                                    min="0"
                                    required
                                    value={createForm.data.base_cost}
                                    onChange={(e) => createForm.setData('base_cost', e.target.value)}
                                    className="border-[#D8C7AF] mt-1"
                                />
                                <InputError message={createForm.errors.base_cost} />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={createForm.processing} className="bg-[#795C43] text-white">
                                    Create Model
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editingModel && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#D8C7AF]">
                        <div className="flex items-center justify-between border-b border-[#D8C7AF] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#35291F]">
                                Edit #{editingModel.id} — {editingModel.name}
                            </h3>
                            <button onClick={() => setEditingModel(null)} className="text-[#795C43]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
                            <div>
                                <Label htmlFor="edit_name" className="text-xs uppercase text-[#35291F]">Model Name</Label>
                                <Input
                                    id="edit_name"
                                    required
                                    value={editForm.data.name}
                                    onChange={(e) => editForm.setData('name', e.target.value)}
                                    className="border-[#D8C7AF] mt-1"
                                />
                                <InputError message={editForm.errors.name} />
                            </div>

                            <div>
                                <Label htmlFor="edit_desc" className="text-xs uppercase text-[#35291F]">Description</Label>
                                <textarea
                                    id="edit_desc"
                                    value={editForm.data.description}
                                    onChange={(e) => editForm.setData('description', e.target.value)}
                                    className="w-full rounded-xl border border-[#D8C7AF] p-2 text-sm mt-1"
                                    rows={3}
                                />
                                <InputError message={editForm.errors.description} />
                            </div>

                            <div>
                                <Label htmlFor="edit_cost" className="text-xs uppercase text-[#35291F]">Base Cost (₱)</Label>
                                <Input
                                    id="edit_cost"
                                    type="number"
                                    step="50"
                                    min="0"
                                    required
                                    value={editForm.data.base_cost}
                                    onChange={(e) => editForm.setData('base_cost', e.target.value)}
                                    className="border-[#D8C7AF] mt-1"
                                />
                                <InputError message={editForm.errors.base_cost} />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setEditingModel(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={editForm.processing} className="bg-[#795C43] text-white">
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
