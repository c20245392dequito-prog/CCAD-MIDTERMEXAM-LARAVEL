import AppLayout from '@/layouts/app-layout';
import InputError from '@/components/input-error';
import { Pagination } from '@/components/pagination';
import { FurnitureImage } from '@/components/furniture-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit, Image as ImageIcon, Plus, Trash2, Upload, X, ZoomIn } from 'lucide-react';
import { useState } from 'react';

type FurnitureModel = {
    id: number;
    name: string;
    description: string | null;
    base_cost: string;
    image_path: string | null;
    image_url: string | null;
    image_fit: 'cover' | 'contain';
    image_position: 'center' | 'top' | 'bottom' | 'left' | 'right';
    image_zoom: number;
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

    const [createPreview, setCreatePreview] = useState<string | null>(null);
    const [editPreview, setEditPreview] = useState<string | null>(null);

    const createForm = useForm<{
        name: string;
        description: string;
        base_cost: string;
        image: File | null;
        image_url_input: string;
        image_fit: 'cover' | 'contain';
        image_position: 'center' | 'top' | 'bottom' | 'left' | 'right';
        image_zoom: number;
    }>({
        name: '',
        description: '',
        base_cost: '',
        image: null,
        image_url_input: '',
        image_fit: 'cover',
        image_position: 'center',
        image_zoom: 100,
    });

    const editForm = useForm<{
        _method: string;
        name: string;
        description: string;
        base_cost: string;
        image: File | null;
        image_url_input: string;
        remove_image: boolean;
        image_fit: 'cover' | 'contain';
        image_position: 'center' | 'top' | 'bottom' | 'left' | 'right';
        image_zoom: number;
    }>({
        _method: 'put',
        name: '',
        description: '',
        base_cost: '',
        image: null,
        image_url_input: '',
        remove_image: false,
        image_fit: 'cover',
        image_position: 'center',
        image_zoom: 100,
    });

    const handleCreateFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        createForm.setData('image', file);
        if (file) {
            setCreatePreview(URL.createObjectURL(file));
        } else {
            setCreatePreview(createForm.data.image_url_input || null);
        }
    };

    const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        editForm.setData((prev) => ({
            ...prev,
            image: file,
            remove_image: false,
        }));
        if (file) {
            setEditPreview(URL.createObjectURL(file));
        }
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/furniture-models', {
            forceFormData: true,
            onSuccess: () => {
                createForm.reset();
                setCreatePreview(null);
                setIsCreating(false);
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingModel) return;

        editForm.post(`/admin/furniture-models/${editingModel.id}`, {
            forceFormData: true,
            onSuccess: () => {
                setEditingModel(null);
                setEditPreview(null);
            },
        });
    };

    const openEdit = (model: FurnitureModel) => {
        setEditingModel(model);
        setEditPreview(model.image_url);
        editForm.setData({
            _method: 'put',
            name: model.name,
            description: model.description || '',
            base_cost: model.base_cost,
            image: null,
            image_url_input: '',
            remove_image: false,
            image_fit: model.image_fit || 'cover',
            image_position: model.image_position || 'center',
            image_zoom: model.image_zoom || 100,
        });
    };

    const handleDelete = (model: FurnitureModel) => {
        const msg =
            model.custom_orders_count > 0
                ? `"${model.name}" is linked to ${model.custom_orders_count} customer order(s). Deleting it will also remove those linked orders. Are you sure you want to delete it?`
                : `Are you sure you want to delete "${model.name}"?`;

        if (confirm(msg)) {
            router.delete(`/admin/furniture-models/${model.id}`, { preserveScroll: true });
        }
    };

    const positions: Array<'center' | 'top' | 'bottom' | 'left' | 'right'> = [
        'center',
        'top',
        'bottom',
        'left',
        'right',
    ];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Administration', href: '/admin/dashboard' },
                { title: 'Furniture Models', href: '/admin/furniture-models' },
            ]}
        >
            <Head title="Manage Furniture Models — WOODCRAFT" />

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-6xl space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                Catalog Governance
                            </span>
                            <h1 className="mt-1 font-serif text-3xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                Furniture Models &amp; Image Studio
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Upload furniture photography, adjust framing/zoom, and preview the exact view customers see.
                            </p>
                        </div>

                        <Button
                            onClick={() => setIsCreating(true)}
                            className="bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#122D21] dark:hover:bg-[#34A874] text-white rounded-xl"
                        >
                            <Plus className="h-4 w-4 mr-1.5" />
                            Add Furniture Model
                        </Button>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#F2EFE9]/80 dark:bg-[#1E221F] text-xs uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                    <tr>
                                        <th className="px-6 py-4">Preview</th>
                                        <th className="px-6 py-4">ID</th>
                                        <th className="px-6 py-4">Model Name</th>
                                        <th className="px-6 py-4">Description</th>
                                        <th className="px-6 py-4">Base Cost</th>
                                        <th className="px-6 py-4">Linked Orders</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E0D8]/70 dark:divide-[#2A2F2C]">
                                    {furnitureModels.data.map((model) => (
                                        <tr key={model.id} className="hover:bg-[#F2EFE9]/30 dark:hover:bg-[#1E221F]/30 transition">
                                            <td className="px-6 py-3">
                                                <FurnitureImage
                                                    model={model}
                                                    className="h-14 w-20 rounded-lg border border-[#E5E0D8] dark:border-[#2A2F2C]"
                                                    iconClassName="h-6 w-6 opacity-70"
                                                />
                                            </td>
                                            <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">#{model.id}</td>
                                            <td className="px-6 py-4 font-semibold text-[#161614] dark:text-[#F4F4F0]">{model.name}</td>
                                            <td className="px-6 py-4 text-xs text-[#1B4332] dark:text-[#D4AF37] max-w-xs truncate">
                                                {model.description || '—'}
                                            </td>
                                            <td className="px-6 py-4 font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">
                                                {money(model.base_cost)}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                                {model.custom_orders_count} orders
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <Button
                                                    onClick={() => openEdit(model)}
                                                    variant="outline"
                                                    className="border-[#E5E0D8] dark:border-[#2A2F2C] text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27] text-xs py-1 px-2.5"
                                                >
                                                    <Edit className="h-3.5 w-3.5 mr-1" />
                                                    Edit / Image
                                                </Button>
                                                <Button
                                                    onClick={() => handleDelete(model)}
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
                        </div>
                        <Pagination links={furnitureModels.links} className="border-t border-[#E5E0D8] dark:border-[#2A2F2C] px-4" />
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            {isCreating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] my-8">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">
                                New Furniture Model &amp; Image
                            </h3>
                            <button onClick={() => setIsCreating(false)} className="text-[#1B4332] dark:text-[#D4AF37]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="create_name" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Model Name</Label>
                                    <Input
                                        id="create_name"
                                        required
                                        value={createForm.data.name}
                                        onChange={(e) => createForm.setData('name', e.target.value)}
                                        placeholder="e.g. Executive Desk"
                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1"
                                    />
                                    <InputError message={createForm.errors.name} />
                                </div>

                                <div>
                                    <Label htmlFor="create_desc" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Description</Label>
                                    <textarea
                                        id="create_desc"
                                        value={createForm.data.description}
                                        onChange={(e) => createForm.setData('description', e.target.value)}
                                        className="w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-transparent p-2 text-sm mt-1"
                                        rows={3}
                                    />
                                    <InputError message={createForm.errors.description} />
                                </div>

                                <div>
                                    <Label htmlFor="create_cost" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Base Cost (₱)</Label>
                                    <Input
                                        id="create_cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={createForm.data.base_cost}
                                        onChange={(e) => createForm.setData('base_cost', e.target.value)}
                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1"
                                    />
                                    <InputError message={createForm.errors.base_cost} />
                                </div>

                                <div>
                                    <Label htmlFor="create_image" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Upload Image</Label>
                                    <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#1B4332]/50 dark:border-[#34A874]/50 bg-[#FAF9F6] dark:bg-[#0F1110] px-4 py-3 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#F2EFE9] dark:hover:bg-[#1E221F] transition">
                                        <Upload className="h-4 w-4" />
                                        <span>{createForm.data.image ? createForm.data.image.name : 'Choose Furniture Photo (JPG, PNG, WEBP)'}</span>
                                        <input
                                            id="create_image"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleCreateFileChange}
                                        />
                                    </label>
                                    <InputError message={createForm.errors.image} />
                                </div>

                                <div>
                                    <Label htmlFor="create_image_url" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Or Image URL</Label>
                                    <Input
                                        id="create_image_url"
                                        type="text"
                                        placeholder="https://..."
                                        value={createForm.data.image_url_input}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            createForm.setData('image_url_input', val);
                                            if (!createForm.data.image) setCreatePreview(val || null);
                                        }}
                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1 text-xs"
                                    />
                                </div>
                            </div>

                            {/* Live Customer View Preview & Adjustments */}
                            <div className="space-y-4 rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-[#FAF9F6] dark:bg-[#0F1110] p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37] flex items-center gap-1.5">
                                        <ImageIcon className="h-3.5 w-3.5" />
                                        Exact Customer View Preview
                                    </span>
                                </div>

                                <FurnitureImage
                                    model={{
                                        name: createForm.data.name || 'Preview',
                                        image_url: createPreview,
                                        image_fit: createForm.data.image_fit,
                                        image_position: createForm.data.image_position,
                                        image_zoom: createForm.data.image_zoom,
                                    }}
                                    className="h-48 w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C]"
                                />

                                <div className="space-y-3 pt-1">
                                    <div>
                                        <span className="block text-[11px] font-semibold uppercase text-[#5C5852] dark:text-[#A3A39E] mb-1">
                                            Framing Mode
                                        </span>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => createForm.setData('image_fit', 'cover')}
                                                className={`rounded-lg py-1.5 text-xs font-semibold border transition ${
                                                    createForm.data.image_fit === 'cover'
                                                        ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white border-[#1B4332]'
                                                        : 'bg-white dark:bg-[#181B19] border-[#E5E0D8] dark:border-[#2A2F2C]'
                                                }`}
                                            >
                                                Fill Frame (Cover)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => createForm.setData('image_fit', 'contain')}
                                                className={`rounded-lg py-1.5 text-xs font-semibold border transition ${
                                                    createForm.data.image_fit === 'contain'
                                                        ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white border-[#1B4332]'
                                                        : 'bg-white dark:bg-[#181B19] border-[#E5E0D8] dark:border-[#2A2F2C]'
                                                }`}
                                            >
                                                Whole Piece (Contain)
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <span className="block text-[11px] font-semibold uppercase text-[#5C5852] dark:text-[#A3A39E] mb-1">
                                            Focal Position
                                        </span>
                                        <div className="grid grid-cols-5 gap-1">
                                            {positions.map((pos) => (
                                                <button
                                                    key={pos}
                                                    type="button"
                                                    onClick={() => createForm.setData('image_position', pos)}
                                                    className={`rounded-lg py-1 text-[11px] font-semibold capitalize border transition ${
                                                        createForm.data.image_position === pos
                                                            ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white border-[#1B4332]'
                                                            : 'bg-white dark:bg-[#181B19] border-[#E5E0D8] dark:border-[#2A2F2C]'
                                                    }`}
                                                >
                                                    {pos}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-[#5C5852] dark:text-[#A3A39E] mb-1">
                                            <span className="flex items-center gap-1">
                                                <ZoomIn className="h-3 w-3" /> Zoom
                                            </span>
                                            <span className="font-mono">{createForm.data.image_zoom}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min={100}
                                            max={160}
                                            step={5}
                                            value={createForm.data.image_zoom}
                                            onChange={(e) => createForm.setData('image_zoom', Number(e.target.value))}
                                            className="w-full accent-[#1B4332]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-2 flex justify-end gap-2 border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-4">
                                <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={createForm.processing} className="bg-[#1B4332] dark:bg-[#2D6A4F] text-white">
                                    Create Model
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editingModel && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#181B19] p-6 shadow-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] my-8">
                        <div className="flex items-center justify-between border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-3">
                            <h3 className="font-serif font-bold text-lg text-[#161614] dark:text-[#F4F4F0]">
                                Edit #{editingModel.id} — {editingModel.name}
                            </h3>
                            <button onClick={() => setEditingModel(null)} className="text-[#1B4332] dark:text-[#D4AF37]">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="edit_name" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Model Name</Label>
                                    <Input
                                        id="edit_name"
                                        required
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1"
                                    />
                                    <InputError message={editForm.errors.name} />
                                </div>

                                <div>
                                    <Label htmlFor="edit_desc" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Description</Label>
                                    <textarea
                                        id="edit_desc"
                                        value={editForm.data.description}
                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                        className="w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-transparent p-2 text-sm mt-1"
                                        rows={3}
                                    />
                                    <InputError message={editForm.errors.description} />
                                </div>

                                <div>
                                    <Label htmlFor="edit_cost" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Base Cost (₱)</Label>
                                    <Input
                                        id="edit_cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={editForm.data.base_cost}
                                        onChange={(e) => editForm.setData('base_cost', e.target.value)}
                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1"
                                    />
                                    <InputError message={editForm.errors.base_cost} />
                                </div>

                                <div>
                                    <Label htmlFor="edit_image" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Upload New Image</Label>
                                    <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#1B4332]/50 dark:border-[#34A874]/50 bg-[#FAF9F6] dark:bg-[#0F1110] px-4 py-3 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#F2EFE9] dark:hover:bg-[#1E221F] transition">
                                        <Upload className="h-4 w-4" />
                                        <span>{editForm.data.image ? editForm.data.image.name : 'Replace Furniture Photo'}</span>
                                        <input
                                            id="edit_image"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleEditFileChange}
                                        />
                                    </label>
                                    <InputError message={editForm.errors.image} />
                                </div>

                                <div>
                                    <Label htmlFor="edit_image_url" className="text-xs uppercase text-[#161614] dark:text-[#F4F4F0]">Or Image URL</Label>
                                    <Input
                                        id="edit_image_url"
                                        type="text"
                                        placeholder="https://..."
                                        value={editForm.data.image_url_input}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            editForm.setData((prev) => ({
                                                ...prev,
                                                image_url_input: val,
                                                remove_image: false,
                                            }));
                                            if (!editForm.data.image) setEditPreview(val || editingModel.image_url);
                                        }}
                                        className="border-[#E5E0D8] dark:border-[#2A2F2C] mt-1 text-xs"
                                    />
                                </div>
                            </div>

                            {/* Live Customer View Preview & Adjustments */}
                            <div className="space-y-4 rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-[#FAF9F6] dark:bg-[#0F1110] p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37] flex items-center gap-1.5">
                                        <ImageIcon className="h-3.5 w-3.5" />
                                        Exact Customer View Preview
                                    </span>
                                    {editPreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditPreview(null);
                                                editForm.setData((prev) => ({
                                                    ...prev,
                                                    image: null,
                                                    image_url_input: '',
                                                    remove_image: true,
                                                }));
                                            }}
                                            className="text-[11px] font-semibold text-rose-600 hover:underline"
                                        >
                                            Remove Image
                                        </button>
                                    )}
                                </div>

                                <FurnitureImage
                                    model={{
                                        name: editForm.data.name || editingModel.name,
                                        image_url: editPreview,
                                        image_fit: editForm.data.image_fit,
                                        image_position: editForm.data.image_position,
                                        image_zoom: editForm.data.image_zoom,
                                    }}
                                    className="h-48 w-full rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C]"
                                />

                                <div className="space-y-3 pt-1">
                                    <div>
                                        <span className="block text-[11px] font-semibold uppercase text-[#5C5852] dark:text-[#A3A39E] mb-1">
                                            Framing Mode
                                        </span>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => editForm.setData('image_fit', 'cover')}
                                                className={`rounded-lg py-1.5 text-xs font-semibold border transition ${
                                                    editForm.data.image_fit === 'cover'
                                                        ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white border-[#1B4332]'
                                                        : 'bg-white dark:bg-[#181B19] border-[#E5E0D8] dark:border-[#2A2F2C]'
                                                }`}
                                            >
                                                Fill Frame (Cover)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => editForm.setData('image_fit', 'contain')}
                                                className={`rounded-lg py-1.5 text-xs font-semibold border transition ${
                                                    editForm.data.image_fit === 'contain'
                                                        ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white border-[#1B4332]'
                                                        : 'bg-white dark:bg-[#181B19] border-[#E5E0D8] dark:border-[#2A2F2C]'
                                                }`}
                                            >
                                                Whole Piece (Contain)
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <span className="block text-[11px] font-semibold uppercase text-[#5C5852] dark:text-[#A3A39E] mb-1">
                                            Focal Position
                                        </span>
                                        <div className="grid grid-cols-5 gap-1">
                                            {positions.map((pos) => (
                                                <button
                                                    key={pos}
                                                    type="button"
                                                    onClick={() => editForm.setData('image_position', pos)}
                                                    className={`rounded-lg py-1 text-[11px] font-semibold capitalize border transition ${
                                                        editForm.data.image_position === pos
                                                            ? 'bg-[#1B4332] dark:bg-[#2D6A4F] text-white border-[#1B4332]'
                                                            : 'bg-white dark:bg-[#181B19] border-[#E5E0D8] dark:border-[#2A2F2C]'
                                                    }`}
                                                >
                                                    {pos}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-[#5C5852] dark:text-[#A3A39E] mb-1">
                                            <span className="flex items-center gap-1">
                                                <ZoomIn className="h-3 w-3" /> Zoom
                                            </span>
                                            <span className="font-mono">{editForm.data.image_zoom}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min={100}
                                            max={160}
                                            step={5}
                                            value={editForm.data.image_zoom}
                                            onChange={(e) => editForm.setData('image_zoom', Number(e.target.value))}
                                            className="w-full accent-[#1B4332]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-2 flex justify-end gap-2 border-t border-[#E5E0D8] dark:border-[#2A2F2C] pt-4">
                                <Button type="button" variant="outline" onClick={() => setEditingModel(null)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={editForm.processing} className="bg-[#1B4332] dark:bg-[#2D6A4F] text-white">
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
