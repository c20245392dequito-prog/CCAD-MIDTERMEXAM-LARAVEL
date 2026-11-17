import AppLayout from '@/layouts/app-layout';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Armchair,
    CheckCircle2,
    DollarSign,
    LoaderCircle,
    Palette,
    Ruler,
    Sparkles,
    Trees,
} from 'lucide-react';
import { FormEventHandler, useMemo } from 'react';

type FurnitureModel = {
    id: number;
    name: string;
    description: string | null;
    base_cost: string;
};

type WoodType = {
    id: number;
    name: string;
};

type Finish = {
    id: number;
    color_name: string;
};

type Props = {
    furnitureModels: FurnitureModel[];
    woodTypes: WoodType[];
    finishes: Finish[];
    preselectedModelId?: number | null;
    user: {
        name: string;
        email: string;
    };
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(val));

export default function CustomerCustomize({
    furnitureModels,
    woodTypes,
    finishes,
    preselectedModelId,
    user,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        client_name: user.name || '',
        contact_email: user.email || '',
        furniture_model_id: preselectedModelId ? String(preselectedModelId) : (furnitureModels[0]?.id ? String(furnitureModels[0].id) : ''),
        wood_type_id: woodTypes[0]?.id ? String(woodTypes[0].id) : '',
        finish_id: finishes[0]?.id ? String(finishes[0].id) : '',
        custom_dimensions: 'Length 150cm x Width 80cm x Height 75cm',
        customization_fee: '1500',
        deposit_paid: '0',
    });

    const selectedModel = useMemo(() => {
        return furnitureModels.find((m) => String(m.id) === String(data.furniture_model_id));
    }, [furnitureModels, data.furniture_model_id]);

    const baseCost = Number(selectedModel?.base_cost || 0);
    const customFee = Math.max(0, Number(data.customization_fee || 0));
    const totalPrice = baseCost + customFee;
    const minRequiredDeposit = totalPrice * 0.40;
    const currentDeposit = Math.max(0, Number(data.deposit_paid || 0));
    const depositQualifies = currentDeposit >= minRequiredDeposit;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/customer/orders');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Customer Portal', href: '/customer/dashboard' },
                { title: 'Customizer', href: '/customer/customize' },
            ]}
        >
            <Head title="Customize Furniture — WOODCRAFT" />

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Custom Order Configuration
                            </span>
                            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#35291F]">
                                Customize Your Furniture
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Select your baseline model, specify custom dimensions, and pick your premium materials.
                            </p>
                        </div>

                        <Link
                            href="/customer/furniture"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#795C43] hover:text-[#35291F]"
                        >
                            &larr; Back to Catalog
                        </Link>
                    </div>

                    <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left & Middle: Specifications Input Form */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Step 1: Model Selection */}
                            <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#795C43] text-white text-xs font-bold">
                                        1
                                    </div>
                                    <h2 className="font-serif text-lg font-bold text-[#35291F]">
                                        Choose Furniture Model
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {furnitureModels.map((model) => {
                                        const isSelected = String(model.id) === String(data.furniture_model_id);
                                        return (
                                            <div
                                                key={model.id}
                                                onClick={() => setData('furniture_model_id', String(model.id))}
                                                className={`cursor-pointer rounded-xl border p-4 transition ${
                                                    isSelected
                                                        ? 'border-[#795C43] bg-[#F4F0E8] ring-2 ring-[#795C43]'
                                                        : 'border-[#D8C7AF]/60 bg-white hover:border-[#795C43]/60'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-semibold text-[#35291F]">{model.name}</span>
                                                    <span className="font-mono text-sm font-bold text-[#795C43]">
                                                        {money(model.base_cost)}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-[#795C43] line-clamp-2">
                                                    {model.description || 'Solid handcrafted timber structure.'}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                                <InputError message={errors.furniture_model_id} className="mt-2" />
                            </div>

                            {/* Step 2: Wood Species & Finish Stains */}
                            <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#795C43] text-white text-xs font-bold">
                                        2
                                    </div>
                                    <h2 className="font-serif text-lg font-bold text-[#35291F]">
                                        Materials & Finishes
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="wood_type_id" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                            <Trees className="h-4 w-4 text-[#795C43]" />
                                            Wood Type
                                        </Label>
                                        <select
                                            id="wood_type_id"
                                            value={data.wood_type_id}
                                            onChange={(e) => setData('wood_type_id', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-[#D8C7AF] bg-white p-2.5 text-sm text-[#35291F] focus:border-[#795C43] focus:ring-[#795C43]"
                                        >
                                            {woodTypes.map((w) => (
                                                <option key={w.id} value={w.id}>
                                                    {w.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.wood_type_id} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label htmlFor="finish_id" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                            <Palette className="h-4 w-4 text-[#795C43]" />
                                            Finish Tone
                                        </Label>
                                        <select
                                            id="finish_id"
                                            value={data.finish_id}
                                            onChange={(e) => setData('finish_id', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-[#D8C7AF] bg-white p-2.5 text-sm text-[#35291F] focus:border-[#795C43] focus:ring-[#795C43]"
                                        >
                                            {finishes.map((f) => (
                                                <option key={f.id} value={f.id}>
                                                    {f.color_name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.finish_id} className="mt-1" />
                                    </div>
                                </div>
                            </div>

                            {/* Step 3: Custom Dimensions & Customization Fee */}
                            <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#795C43] text-white text-xs font-bold">
                                        3
                                    </div>
                                    <h2 className="font-serif text-lg font-bold text-[#35291F]">
                                        Custom Dimensions & Requirements
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="custom_dimensions" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                            <Ruler className="h-4 w-4 text-[#795C43]" />
                                            Custom Dimensions Specification
                                        </Label>
                                        <Input
                                            id="custom_dimensions"
                                            type="text"
                                            required
                                            value={data.custom_dimensions}
                                            onChange={(e) => setData('custom_dimensions', e.target.value)}
                                            placeholder="e.g. Length 180cm x Width 90cm x Height 76cm"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <p className="mt-1 text-xs text-[#795C43]">
                                            Please provide Length, Width, and Height in cm, mm, or inches.
                                        </p>
                                        <InputError message={errors.custom_dimensions} className="mt-1" />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="customization_fee" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                                Customization Fee (₱)
                                            </Label>
                                            <Input
                                                id="customization_fee"
                                                type="number"
                                                min="0"
                                                step="50"
                                                value={data.customization_fee}
                                                onChange={(e) => setData('customization_fee', e.target.value)}
                                                className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                            />
                                            <InputError message={errors.customization_fee} className="mt-1" />
                                        </div>

                                        <div>
                                            <Label htmlFor="deposit_paid" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                                Initial Deposit to Record (₱)
                                            </Label>
                                            <Input
                                                id="deposit_paid"
                                                type="number"
                                                min="0"
                                                step="100"
                                                value={data.deposit_paid}
                                                onChange={(e) => setData('deposit_paid', e.target.value)}
                                                className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                            />
                                            <InputError message={errors.deposit_paid} className="mt-1" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Step 4: Client Contact Information */}
                            <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#795C43] text-white text-xs font-bold">
                                        4
                                    </div>
                                    <h2 className="font-serif text-lg font-bold text-[#35291F]">
                                        Contact Information
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="client_name" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                            Client Full Name
                                        </Label>
                                        <Input
                                            id="client_name"
                                            type="text"
                                            required
                                            value={data.client_name}
                                            onChange={(e) => setData('client_name', e.target.value)}
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={errors.client_name} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label htmlFor="contact_email" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                            Contact Email
                                        </Label>
                                        <Input
                                            id="contact_email"
                                            type="email"
                                            required
                                            value={data.contact_email}
                                            onChange={(e) => setData('contact_email', e.target.value)}
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={errors.contact_email} className="mt-1" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: Live Price Summary & Deposit Calculation */}
                        <div className="space-y-6">
                            <div className="rounded-2xl border border-[#795C43]/40 bg-[#35291F] p-6 text-[#F4F0E8] shadow-lg sticky top-6">
                                <span className="text-xs font-semibold uppercase tracking-widest text-[#D8C7AF]">
                                    Live Financial Summary
                                </span>
                                <h3 className="mt-1 font-serif text-2xl font-bold text-white">
                                    Price Breakdown
                                </h3>

                                <div className="mt-6 space-y-4 border-t border-[#795C43]/40 pt-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-[#D8C7AF]">Selected Model:</span>
                                        <span className="font-semibold text-white">
                                            {selectedModel?.name ?? 'None'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-[#D8C7AF]">Base Cost:</span>
                                        <span className="font-mono font-semibold text-white">
                                            {money(baseCost)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-[#D8C7AF]">Customization Fee:</span>
                                        <span className="font-mono font-semibold text-white">
                                            {money(customFee)}
                                        </span>
                                    </div>

                                    <div className="border-t border-[#795C43]/60 pt-3 flex items-center justify-between">
                                        <span className="font-serif text-lg font-bold text-white">
                                            Total Price:
                                        </span>
                                        <span className="font-mono text-2xl font-bold text-[#D8C7AF]">
                                            {money(totalPrice)}
                                        </span>
                                    </div>
                                </div>

                                {/* Deposit Gate Policy Reminder */}
                                <div className="mt-6 rounded-xl border border-[#795C43] bg-[#251C15] p-4 text-xs space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#D8C7AF] uppercase tracking-wider font-semibold">
                                            Required 40% Deposit:
                                        </span>
                                        <span className="font-mono font-bold text-white">
                                            {money(minRequiredDeposit)}
                                        </span>
                                    </div>

                                    {depositQualifies ? (
                                        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold pt-1">
                                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                                            <span>Qualifies for In Production upon admin verification</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-start gap-1.5 text-amber-300 pt-1">
                                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                            <span>Initial status will be Pending until 40% minimum deposit is verified</span>
                                        </div>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="mt-6 w-full bg-[#795C43] hover:bg-[#8e6d4f] text-white py-3 font-semibold rounded-xl transition shadow"
                                >
                                    {processing ? (
                                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                        <Sparkles className="mr-2 h-4 w-4" />
                                    )}
                                    Submit Custom Order
                                </Button>

                                <p className="mt-3 text-center text-[11px] text-[#D8C7AF]/60">
                                    All orders are formally reviewed and verified before cutting begins.
                                </p>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
