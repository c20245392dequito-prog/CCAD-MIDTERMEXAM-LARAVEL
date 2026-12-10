import AppLayout from '@/layouts/app-layout';
import InputError from '@/components/input-error';
import { FurnitureImage } from '@/components/furniture-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Armchair,
    Check,
    CheckCircle2,
    DollarSign,
    Hammer,
    HelpCircle,
    Info,
    Layers,
    LoaderCircle,
    Lock,
    Palette,
    Ruler,
    ShieldCheck,
    Sparkles,
    Trees,
} from 'lucide-react';
import { FormEventHandler, useEffect, useMemo, useState } from 'react';

type FurnitureModel = {
    id: number;
    name: string;
    description: string | null;
    base_cost: string;
    image_url?: string | null;
    image_fit?: 'cover' | 'contain';
    image_position?: string;
    image_zoom?: number;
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

// Wood pricing tier calculator
const getWoodFee = (name: string): number => {
    if (name.includes('Narra') || name.includes('Black Walnut')) return 2200;
    if (name.includes('Mahogany') || name.includes('Teak')) return 1500;
    if (name.includes('White Oak') || name.includes('Hard Maple')) return 800;
    return 0; // Oak, Japanese Cedar, default
};

const getWoodTier = (name: string): { label: string; badge: string } => {
    if (name.includes('Narra') || name.includes('Black Walnut')) {
        return { label: 'Prestige Hardwood', badge: '+₱2,200' };
    }
    if (name.includes('Mahogany') || name.includes('Teak')) {
        return { label: 'Heirloom Hardwood', badge: '+₱1,500' };
    }
    if (name.includes('White Oak') || name.includes('Hard Maple')) {
        return { label: 'Premium Hardwood', badge: '+₱800' };
    }
    return { label: 'Base Timber', badge: 'Included' };
};

const getWoodDescription = (name: string): string => {
    if (name.includes('Narra')) return 'Philippine Rosewood. Prestigious amber-red grain with extraordinary natural luster.';
    if (name.includes('Black Walnut')) return 'Ultra-dense North American timber with rich deep chocolate and espresso marbling.';
    if (name.includes('Mahogany')) return 'Fine-grained dense hardwood renowned for heirloom stability and dimensional strength.';
    if (name.includes('Teak')) return 'High organic silica & oil content. Unmatched moisture resilience with warm honey tone.';
    if (name.includes('White Oak')) return 'Distinctive medullary ray grain. Remarkable structural hardness and classic presence.';
    if (name.includes('Hard Maple')) return 'Fine uniform grain, clean Scandinavian cream tone, and high abrasion resistance.';
    if (name.includes('Japanese Cedar')) return 'Aromatic lightweight softwood with straight organic grain and natural warmth.';
    return 'Reliable solid timber with pronounced grain structure and traditional carpentry durability.';
};

// Finish pricing and visual swatches
const getFinishFee = (name: string): number => {
    if (name.includes('Espresso') || name.includes('Regal Mahogany') || name.includes('Charcoal')) return 900;
    if (name.includes('Walnut') || name.includes('Golden Honey') || name.includes('Driftwood')) return 500;
    return 0; // Natural, Danish Oil, default
};

const getFinishTier = (name: string): { label: string; badge: string } => {
    if (name.includes('Espresso') || name.includes('Regal Mahogany') || name.includes('Charcoal')) {
        return { label: 'Multi-Coat Treatment', badge: '+₱900' };
    }
    if (name.includes('Walnut') || name.includes('Golden Honey') || name.includes('Driftwood')) {
        return { label: 'Hand-Rubbed Stain', badge: '+₱500' };
    }
    return { label: 'Natural Sealant', badge: 'Included' };
};

const getToneColor = (name: string): string => {
    if (name.includes('Deep Espresso')) return '#231710';
    if (name.includes('Charcoal')) return '#1E1E1E';
    if (name.includes('Regal Mahogany')) return '#52140D';
    if (name.includes('Mahogany')) return '#6D2C20';
    if (name.includes('Warm Walnut')) return '#5E3D28';
    if (name.includes('Walnut')) return '#735137';
    if (name.includes('Golden Honey')) return '#D4A359';
    if (name.includes('Weathered Driftwood')) return '#878078';
    if (name.includes('Danish Oil')) return '#B58E62';
    if (name.includes('Clear Satin') || name.includes('Natural Clear')) return '#EFE3D0';
    return '#DDC9AC'; // Natural
};

// Dimension surcharge based on Length
const getDimensionFee = (lengthCm: number): number => {
    if (lengthCm > 210) return 2500;
    if (lengthCm > 160) return 1200;
    return 0;
};

const getDimensionScaleLabel = (lengthCm: number): { label: string; badge: string } => {
    if (lengthCm > 210) return { label: 'Grand Executive Scale', badge: '+₱2,500' };
    if (lengthCm > 160) return { label: 'Extended Scale', badge: '+₱1,200' };
    return { label: 'Standard Scale', badge: 'Included' };
};

export default function CustomerCustomize({
    furnitureModels,
    woodTypes,
    finishes,
    preselectedModelId,
    user,
}: Props) {
    // Individual dimension parts
    const [length, setLength] = useState<number>(160);
    const [width, setWidth] = useState<number>(85);
    const [height, setHeight] = useState<number>(76);
    const [specialNotes, setSpecialNotes] = useState<string>('Standard chamfered edge profiling');

    // Default models, woods, and finishes
    const initialModel = preselectedModelId
        ? furnitureModels.find((m) => m.id === preselectedModelId) || furnitureModels[0]
        : furnitureModels[0];

    const initialWood = woodTypes[0] || { id: 1, name: 'White Oak' };
    const initialFinish = finishes[0] || { id: 1, color_name: 'Natural Clear Satin' };

    const { data, setData, post, processing, errors } = useForm({
        client_name: user.name || '',
        contact_email: user.email || '',
        contact_number: '',
        delivery_address: '',
        furniture_model_id: initialModel ? String(initialModel.id) : '',
        wood_type_id: initialWood ? String(initialWood.id) : '',
        finish_id: initialFinish ? String(initialFinish.id) : '',
        custom_dimensions: `Length 160cm x Width 85cm x Height 76cm (Standard Scale)`,
        customization_fee: '0',
        deposit_paid: '0',
    });

    const selectedModel = useMemo(() => {
        return furnitureModels.find((m) => String(m.id) === String(data.furniture_model_id));
    }, [furnitureModels, data.furniture_model_id]);

    const selectedWood = useMemo(() => {
        return woodTypes.find((w) => String(w.id) === String(data.wood_type_id)) || woodTypes[0];
    }, [woodTypes, data.wood_type_id]);

    const selectedFinish = useMemo(() => {
        return finishes.find((f) => String(f.id) === String(data.finish_id)) || finishes[0];
    }, [finishes, data.finish_id]);

    // Calculate sub-fees
    const woodFee = selectedWood ? getWoodFee(selectedWood.name) : 0;
    const finishFee = selectedFinish ? getFinishFee(selectedFinish.color_name) : 0;
    const dimensionFee = getDimensionFee(length);

    // Total calculated fee
    const calculatedCustomizationFee = woodFee + finishFee + dimensionFee;

    // Financial breakdown
    const baseCost = Number(selectedModel?.base_cost || 0);
    const totalPrice = baseCost + calculatedCustomizationFee;
    const minRequiredDeposit = totalPrice * 0.40;
    const currentDeposit = Math.max(0, Number(data.deposit_paid || 0));
    const depositQualifies = currentDeposit >= minRequiredDeposit;

    // Automatically synchronize the calculated fee and clean dimensions whenever inputs change
    useEffect(() => {
        const dimLabel = getDimensionScaleLabel(length).label;
        const noteText = specialNotes.trim() ? ` — Note: ${specialNotes.trim()}` : '';
        const dimensionString = `Length ${length}cm x Width ${width}cm x Height ${height}cm (${dimLabel})${noteText}`;

        setData((prev) => ({
            ...prev,
            customization_fee: String(calculatedCustomizationFee),
            custom_dimensions: dimensionString,
        }));
    }, [length, width, height, specialNotes, calculatedCustomizationFee]);

    // Quick deposit buttons
    const setDepositToMin = () => {
        setData('deposit_paid', String(Math.ceil(minRequiredDeposit)));
    };

    const setDepositToFull = () => {
        setData('deposit_paid', String(Math.ceil(totalPrice)));
    };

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

            <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1110] p-4 sm:p-6 lg:p-8 font-sans text-[#161614] dark:text-[#F4F4F0]">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] dark:border-[#2A2F2C] pb-6">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-[#71806A]/20 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#71806A]">
                                    Precision Customizer
                                </span>
                                <span className="text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                    Automated Price Calculation
                                </span>
                            </div>
                            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                Bespoke Furniture Builder
                            </h1>
                            <p className="mt-1 text-sm text-[#1B4332] dark:text-[#D4AF37]">
                                Select your baseline timber design, specify custom dimensions, and pick your hand-rubbed finishes.
                            </p>
                        </div>

                        <Link
                            href="/customer/furniture"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:text-[#161614] dark:text-[#F4F4F0]"
                        >
                            &larr; Browse Catalog
                        </Link>
                    </div>

                    <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        {/* ========================================================= */}
                        {/* LEFT & MIDDLE: 4-STEP CONFIGURATION WIZARD                */}
                        {/* ========================================================= */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* ----------------------------------------------------- */}
                            {/* STEP 1: FURNITURE MODEL SELECTION                     */}
                            {/* ----------------------------------------------------- */}
                            <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white text-xs font-bold">
                                            1
                                        </div>
                                        <h2 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">
                                            Select Baseline Furniture Model
                                        </h2>
                                    </div>
                                    <span className="text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37]">
                                        {furnitureModels.length} Models Available
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {furnitureModels.map((model) => {
                                        const isSelected = String(model.id) === String(data.furniture_model_id);
                                        return (
                                            <div
                                                key={model.id}
                                                onClick={() => setData('furniture_model_id', String(model.id))}
                                                className={`cursor-pointer rounded-xl border p-4 transition relative ${
                                                    isSelected
                                                        ? 'border-[#1B4332] dark:border-[#34A874] bg-[#FAF9F6] dark:bg-[#0F1110] ring-2 ring-[#1B4332] dark:ring-[#34A874]'
                                                        : 'border-[#E5E0D8]/80 dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] hover:border-[#1B4332] dark:border-[#34A874]/60 hover:bg-[#F2EFE9]/50 dark:bg-[#1E221F]/50'
                                                }`}
                                            >
                                                {isSelected && (
                                                    <span className="absolute top-3 right-3 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white shadow">
                                                        <Check className="h-3 w-3" />
                                                    </span>
                                                )}
                                                <FurnitureImage
                                                    model={model}
                                                    className="h-32 w-full rounded-lg mb-3 border border-[#E5E0D8]/60 dark:border-[#2A2F2C]"
                                                    iconClassName="h-10 w-10 opacity-75"
                                                />
                                                <div className="pr-2">
                                                    <h3 className="font-semibold text-[#161614] dark:text-[#F4F4F0] text-base">
                                                        {model.name}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37] line-clamp-2">
                                                        {model.description || 'Mastercrafted solid timber structure.'}
                                                    </p>
                                                    <div className="mt-3 flex items-center justify-between border-t border-[#E5E0D8]/60 dark:border-[#2A2F2C] pt-2">
                                                        <span className="text-[11px] uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                                            Base Cost:
                                                        </span>
                                                        <span className="font-mono text-sm font-bold text-[#161614] dark:text-[#F4F4F0]">
                                                            {money(model.base_cost)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <InputError message={errors.furniture_model_id} className="mt-2" />
                            </div>

                            {/* ----------------------------------------------------- */}
                            {/* STEP 2: WOOD SPECIES SELECTION                        */}
                            {/* ----------------------------------------------------- */}
                            <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white text-xs font-bold">
                                            2
                                        </div>
                                        <h2 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">
                                            Select Timber Species (Wood Type)
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37]">
                                        <Trees className="h-4 w-4" />
                                        <span>{woodTypes.length} Timber Grades</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    {woodTypes.map((wood) => {
                                        const isSelected = String(wood.id) === String(data.wood_type_id);
                                        const tier = getWoodTier(wood.name);
                                        const desc = getWoodDescription(wood.name);

                                        return (
                                            <div
                                                key={wood.id}
                                                onClick={() => setData('wood_type_id', String(wood.id))}
                                                className={`cursor-pointer rounded-xl border p-4 transition relative flex flex-col justify-between ${
                                                    isSelected
                                                        ? 'border-[#1B4332] dark:border-[#34A874] bg-[#FAF9F6] dark:bg-[#0F1110] ring-2 ring-[#1B4332] dark:ring-[#34A874]'
                                                        : 'border-[#E5E0D8]/80 dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] hover:border-[#1B4332] dark:border-[#34A874]/60 hover:bg-[#F2EFE9]/50 dark:bg-[#1E221F]/50'
                                                }`}
                                            >
                                                {isSelected && (
                                                    <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white">
                                                        <Check className="h-3 w-3" />
                                                    </span>
                                                )}

                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="font-semibold text-sm text-[#161614] dark:text-[#F4F4F0]">
                                                            {wood.name}
                                                        </h4>
                                                    </div>
                                                    <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37] leading-relaxed">
                                                        {desc}
                                                    </p>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between border-t border-[#E5E0D8]/60 dark:border-[#2A2F2C] pt-2 text-xs">
                                                    <span className="text-[11px] text-[#1B4332] dark:text-[#D4AF37]">
                                                        {tier.label}
                                                    </span>
                                                    <span className={`font-mono font-bold ${
                                                        tier.badge === 'Included'
                                                            ? 'text-emerald-700'
                                                            : 'text-[#1B4332] dark:text-[#D4AF37]'
                                                    }`}>
                                                        {tier.badge}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <InputError message={errors.wood_type_id} className="mt-2" />
                            </div>

                            {/* ----------------------------------------------------- */}
                            {/* STEP 3: FINISH & COLOR TONE SELECTION                 */}
                            {/* ----------------------------------------------------- */}
                            <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white text-xs font-bold">
                                            3
                                        </div>
                                        <h2 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">
                                            Select Finish Tone & Protective Coat
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37]">
                                        <Palette className="h-4 w-4" />
                                        <span>{finishes.length} Tones & Sheens</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                    {finishes.map((finish) => {
                                        const isSelected = String(finish.id) === String(data.finish_id);
                                        const toneHex = getToneColor(finish.color_name);
                                        const tier = getFinishTier(finish.color_name);

                                        return (
                                            <div
                                                key={finish.id}
                                                onClick={() => setData('finish_id', String(finish.id))}
                                                className={`cursor-pointer rounded-xl border p-3.5 transition relative flex items-start gap-3 ${
                                                    isSelected
                                                        ? 'border-[#1B4332] dark:border-[#34A874] bg-[#FAF9F6] dark:bg-[#0F1110] ring-2 ring-[#1B4332] dark:ring-[#34A874]'
                                                        : 'border-[#E5E0D8]/80 dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] hover:border-[#1B4332] dark:border-[#34A874]/60 hover:bg-[#F2EFE9]/50 dark:bg-[#1E221F]/50'
                                                }`}
                                            >
                                                {/* Color Swatch Circle */}
                                                <div
                                                    className="h-8 w-8 rounded-full border border-black/20 shadow-inner shrink-0 mt-0.5"
                                                    style={{ backgroundColor: toneHex }}
                                                    title={finish.color_name}
                                                />

                                                <div className="flex-1 min-w-0 pr-4">
                                                    <div className="font-semibold text-xs text-[#161614] dark:text-[#F4F4F0] truncate">
                                                        {finish.color_name}
                                                    </div>
                                                    <div className="text-[10px] text-[#1B4332] dark:text-[#D4AF37]">
                                                        {tier.label}
                                                    </div>
                                                    <div className="mt-1 font-mono text-[11px] font-bold text-[#1B4332] dark:text-[#D4AF37]">
                                                        {tier.badge}
                                                    </div>
                                                </div>

                                                {isSelected && (
                                                    <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white">
                                                        <Check className="h-2.5 w-2.5" />
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                <InputError message={errors.finish_id} className="mt-2" />
                            </div>

                            {/* ----------------------------------------------------- */}
                            {/* STEP 4: CUSTOM DIMENSIONS & AUTOMATED FEE BREAKDOWN   */}
                            {/* ----------------------------------------------------- */}
                            <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white text-xs font-bold">
                                            4
                                        </div>
                                        <h2 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">
                                            Custom Dimensions & Craftsmanship
                                        </h2>
                                    </div>
                                    <span className="text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37]">
                                        Precise Millimeter Tolerance
                                    </span>
                                </div>

                                <div className="space-y-5">
                                    {/* 3 Dimension Inputs: Length, Width, Height */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <Label htmlFor="dim-length" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                                Length (cm)
                                            </Label>
                                            <Input
                                                id="dim-length"
                                                type="number"
                                                min="40"
                                                max="400"
                                                value={length}
                                                onChange={(e) => setLength(Number(e.target.value))}
                                                className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                            />
                                            <span className="text-[10px] text-[#1B4332] dark:text-[#D4AF37]">
                                                {getDimensionScaleLabel(length).label} ({getDimensionScaleLabel(length).badge})
                                            </span>
                                        </div>

                                        <div>
                                            <Label htmlFor="dim-width" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                                Width / Depth (cm)
                                            </Label>
                                            <Input
                                                id="dim-width"
                                                type="number"
                                                min="30"
                                                max="250"
                                                value={width}
                                                onChange={(e) => setWidth(Number(e.target.value))}
                                                className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                            />
                                            <span className="text-[10px] text-[#1B4332] dark:text-[#D4AF37]">Front to back span</span>
                                        </div>

                                        <div>
                                            <Label htmlFor="dim-height" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                                Height (cm)
                                            </Label>
                                            <Input
                                                id="dim-height"
                                                type="number"
                                                min="20"
                                                max="250"
                                                value={height}
                                                onChange={(e) => setHeight(Number(e.target.value))}
                                                className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                            />
                                            <span className="text-[10px] text-[#1B4332] dark:text-[#D4AF37]">Floor to top surface</span>
                                        </div>
                                    </div>

                                    {/* Special Notes / Instructions */}
                                    <div>
                                        <Label htmlFor="special-notes" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                            Special Craftsmanship Specifications / Joinery Notes
                                        </Label>
                                        <Input
                                            id="special-notes"
                                            type="text"
                                            value={specialNotes}
                                            onChange={(e) => setSpecialNotes(e.target.value)}
                                            placeholder="e.g. Mortise-and-tenon joinery, wire pass-through hole, chamfered edge"
                                            className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                        />
                                        <p className="mt-1 text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                            Our production staff will consult these exact requirements during cutting and assembly.
                                        </p>
                                    </div>

                                    {/* AUTOMATED CUSTOMIZATION FEE BREAKDOWN (LOCKED - NO MANUAL EDITING) */}
                                    <div className="rounded-xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-[#FAF9F6] dark:bg-[#0F1110] p-4.5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white">
                                                    <Lock className="h-3 w-3" />
                                                </div>
                                                <span className="text-xs font-bold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                                    Automated Customization Fee Breakdown
                                                </span>
                                            </div>
                                            <span className="rounded-full bg-[#1B4332] dark:bg-[#2D6A4F]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#1B4332] dark:text-[#D4AF37]">
                                                System Calculated &bull; Locked
                                            </span>
                                        </div>

                                        <p className="text-xs text-[#1B4332] dark:text-[#D4AF37]">
                                            The customization fee is mathematically determined from your chosen hardwood species, finish treatment complexity, and dimensional scale. Customers cannot alter or manipulate this rate.
                                        </p>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E5E0D8]/80 dark:border-[#2A2F2C] text-xs">
                                            <div className="rounded-lg bg-white dark:bg-[#181B19] p-2.5 border border-[#E5E0D8]/80 dark:border-[#2A2F2C]">
                                                <div className="text-[10px] text-[#1B4332] dark:text-[#D4AF37] uppercase tracking-wider">
                                                    Timber Surcharge
                                                </div>
                                                <div className="font-semibold text-[#161614] dark:text-[#F4F4F0] truncate">
                                                    {selectedWood?.name || 'Standard'}
                                                </div>
                                                <div className="mt-1 font-mono font-bold text-[#1B4332] dark:text-[#D4AF37]">
                                                    +{money(woodFee)}
                                                </div>
                                            </div>

                                            <div className="rounded-lg bg-white dark:bg-[#181B19] p-2.5 border border-[#E5E0D8]/80 dark:border-[#2A2F2C]">
                                                <div className="text-[10px] text-[#1B4332] dark:text-[#D4AF37] uppercase tracking-wider">
                                                    Finish Treatment
                                                </div>
                                                <div className="font-semibold text-[#161614] dark:text-[#F4F4F0] truncate">
                                                    {selectedFinish?.color_name || 'Natural'}
                                                </div>
                                                <div className="mt-1 font-mono font-bold text-[#1B4332] dark:text-[#D4AF37]">
                                                    +{money(finishFee)}
                                                </div>
                                            </div>

                                            <div className="rounded-lg bg-white dark:bg-[#181B19] p-2.5 border border-[#E5E0D8]/80 dark:border-[#2A2F2C]">
                                                <div className="text-[10px] text-[#1B4332] dark:text-[#D4AF37] uppercase tracking-wider">
                                                    Dimensional Scale
                                                </div>
                                                <div className="font-semibold text-[#161614] dark:text-[#F4F4F0] truncate">
                                                    {length}cm Span
                                                </div>
                                                <div className="mt-1 font-mono font-bold text-[#1B4332] dark:text-[#D4AF37]">
                                                    +{money(dimensionFee)}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between rounded-lg bg-[#12211A] dark:bg-[#16261E] p-3 text-white text-xs">
                                            <span className="font-medium">
                                                Total Customization Surcharge:
                                            </span>
                                            <span className="font-mono text-base font-bold text-[#B68D40] dark:text-[#D4AF37]">
                                                {money(calculatedCustomizationFee)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* DEPOSIT SELECTION & VERIFICATION */}
                                    <div className="pt-2 border-t border-[#E5E0D8]/70 dark:border-[#2A2F2C] space-y-3">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="deposit_paid" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                                Initial Deposit to Tender (₱)
                                            </Label>
                                            <span className="text-[11px] font-semibold text-[#1B4332] dark:text-[#D4AF37]">
                                                Required: 40% ({money(minRequiredDeposit)})
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Input
                                                id="deposit_paid"
                                                type="number"
                                                min="0"
                                                step="100"
                                                value={data.deposit_paid}
                                                onChange={(e) => setData('deposit_paid', e.target.value)}
                                                className="border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={setDepositToMin}
                                                className="shrink-0 border-[#E5E0D8] dark:border-[#2A2F2C] text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27]"
                                            >
                                                Min 40% ({money(minRequiredDeposit)})
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={setDepositToFull}
                                                className="shrink-0 border-[#E5E0D8] dark:border-[#2A2F2C] text-xs font-semibold text-[#1B4332] dark:text-[#D4AF37] hover:bg-[#EAE5DC] dark:hover:bg-[#262B27]"
                                            >
                                                Full 100%
                                            </Button>
                                        </div>
                                        <InputError message={errors.deposit_paid} className="mt-1" />

                                        {/* Status Qualifier Banner */}
                                        {depositQualifies ? (
                                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                                                <div>
                                                    <span className="font-bold">Qualifies for Immediate Production:</span>{' '}
                                                    Your tender of {money(currentDeposit)} meets the 40% minimum ({money(minRequiredDeposit)}). The administrator can immediately approve cutting and manufacturing.
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 flex items-start gap-2">
                                                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                                                <div>
                                                    <span className="font-bold">Pending Deposit Notice:</span>{' '}
                                                    Tender is currently below the 40% threshold ({money(minRequiredDeposit)}). Your order will remain in Pending status until deposit verification is completed.
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* ----------------------------------------------------- */}
                            {/* STEP 5: CONTACT INFORMATION                           */}
                            {/* ----------------------------------------------------- */}
                            <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B4332] dark:bg-[#2D6A4F] text-white text-xs font-bold">
                                        5
                                    </div>
                                    <h2 className="font-serif text-lg font-bold text-[#161614] dark:text-[#F4F4F0]">
                                        Customer Identity & Notifications
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="client_name" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                            Client Full Name <span className="text-rose-500">*</span>
                                        </Label>
                                        <Input
                                            id="client_name"
                                            type="text"
                                            required
                                            value={data.client_name}
                                            onChange={(e) => setData('client_name', e.target.value)}
                                            className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                        />
                                        <InputError message={errors.client_name} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label htmlFor="contact_email" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                            Contact Email <span className="text-rose-500">*</span>
                                        </Label>
                                        <Input
                                            id="contact_email"
                                            type="email"
                                            required
                                            value={data.contact_email}
                                            onChange={(e) => setData('contact_email', e.target.value)}
                                            className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                        />
                                        <InputError message={errors.contact_email} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label htmlFor="contact_number" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                            Contact Number <span className="text-rose-500">*</span>
                                        </Label>
                                        <Input
                                            id="contact_number"
                                            type="tel"
                                            required
                                            placeholder="e.g. 09171234567"
                                            value={data.contact_number}
                                            onChange={(e) => setData('contact_number', e.target.value)}
                                            className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                        />
                                        <InputError message={errors.contact_number} className="mt-1" />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <Label htmlFor="delivery_address" className="text-xs font-semibold uppercase tracking-wider text-[#161614] dark:text-[#F4F4F0]">
                                        Complete Delivery Address <span className="text-rose-500">*</span>
                                    </Label>
                                    <Textarea
                                        id="delivery_address"
                                        required
                                        rows={3}
                                        placeholder="House/Unit No., Street, Barangay, City/Municipality, Province, ZIP Code"
                                        value={data.delivery_address}
                                        onChange={(e) => setData('delivery_address', e.target.value)}
                                        className="mt-1 border-[#E5E0D8] dark:border-[#2A2F2C] focus-visible:ring-[#1B4332] dark:focus-visible:ring-[#34A874]"
                                    />
                                    <InputError message={errors.delivery_address} className="mt-1" />
                                </div>
                            </div>
                        </div>

                        {/* ========================================================= */}
                        {/* RIGHT: LIVE ORDER SUMMARY & SUBMISSION CARD               */}
                        {/* ========================================================= */}
                        <div className="space-y-6 lg:sticky lg:top-6">
                            <div className="rounded-2xl border border-[#E5E0D8] dark:border-[#2A2F2C] bg-white dark:bg-[#181B19] p-6 shadow-md space-y-5">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                                        Real-Time Order Summary
                                    </span>
                                    <h3 className="font-serif text-xl font-bold text-[#161614] dark:text-[#F4F4F0]">
                                        Custom Order Quotation
                                    </h3>
                                </div>

                                {/* Selected Specifications Summary */}
                                <div className="space-y-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0F1110] p-4 text-xs border border-[#E5E0D8]/80 dark:border-[#2A2F2C]">
                                    <div className="flex justify-between items-center pb-2 border-b border-[#E5E0D8]/60 dark:border-[#2A2F2C]">
                                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Model:</span>
                                        <span className="font-bold text-[#161614] dark:text-[#F4F4F0] text-right truncate max-w-[160px]">
                                            {selectedModel?.name || 'None selected'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center pb-2 border-b border-[#E5E0D8]/60 dark:border-[#2A2F2C]">
                                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Timber:</span>
                                        <span className="font-semibold text-[#161614] dark:text-[#F4F4F0] text-right truncate max-w-[160px]">
                                            {selectedWood?.name || 'Standard'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center pb-2 border-b border-[#E5E0D8]/60 dark:border-[#2A2F2C]">
                                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Finish Tone:</span>
                                        <span className="font-semibold text-[#161614] dark:text-[#F4F4F0] text-right flex items-center gap-1.5">
                                            <span
                                                className="h-3 w-3 rounded-full border border-black/20"
                                                style={{ backgroundColor: getToneColor(selectedFinish?.color_name || '') }}
                                            />
                                            {selectedFinish?.color_name || 'Natural'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-start">
                                        <span className="text-[#1B4332] dark:text-[#D4AF37]">Dimensions:</span>
                                        <span className="font-mono text-[11px] text-[#161614] dark:text-[#F4F4F0] text-right max-w-[160px]">
                                            {length} × {width} × {height} cm
                                        </span>
                                    </div>
                                </div>

                                {/* Price Ledger Breakdown */}
                                <div className="space-y-2.5 pt-2 text-sm border-t border-[#E5E0D8] dark:border-[#2A2F2C]">
                                    <div className="flex justify-between text-[#1B4332] dark:text-[#D4AF37]">
                                        <span>Base Model Cost:</span>
                                        <span className="font-mono font-medium text-[#161614] dark:text-[#F4F4F0]">
                                            {money(baseCost)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-[#1B4332] dark:text-[#D4AF37]">
                                        <span className="flex items-center gap-1">
                                            Customization Fee:
                                            <Lock className="h-3 w-3 text-[#1B4332] dark:text-[#D4AF37]" />
                                        </span>
                                        <span className="font-mono font-medium text-[#1B4332] dark:text-[#D4AF37]">
                                            +{money(calculatedCustomizationFee)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center pt-3 border-t border-[#E5E0D8] dark:border-[#2A2F2C] text-base font-bold text-[#161614] dark:text-[#F4F4F0]">
                                        <span className="font-serif">Total Order Price:</span>
                                        <span className="font-mono text-xl text-[#161614] dark:text-[#F4F4F0]">
                                            {money(totalPrice)}
                                        </span>
                                    </div>

                                    <div className="rounded-lg bg-[#1B4332]/5 dark:bg-[#D4AF37]/10 p-2.5 text-xs text-[#1B4332] dark:text-[#D4AF37] space-y-1">
                                        <div className="flex justify-between font-semibold">
                                            <span>40% Required Deposit:</span>
                                            <span className="font-mono text-[#161614] dark:text-[#F4F4F0]">
                                                {money(minRequiredDeposit)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Initial Tender:</span>
                                            <span className="font-mono font-bold text-[#161614] dark:text-[#F4F4F0]">
                                                {money(currentDeposit)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#1B4332] dark:bg-[#2D6A4F] hover:bg-[#12211A] dark:bg-[#16261E] text-white py-3 text-sm font-semibold transition shadow-md"
                                >
                                    {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                    Submit Bespoke Order
                                </Button>

                                <div className="text-[11px] text-[#1B4332] dark:text-[#D4AF37]/80 space-y-1 text-center">
                                    <p className="flex items-center justify-center gap-1 text-[#71806A] font-semibold">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        40% Minimum Deposit Manufacturing Policy
                                    </p>
                                    <p>
                                        Live tracking begins immediately upon order placement.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
