import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Armchair, Sparkles, Trees, Palette } from 'lucide-react';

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
    furnitureModels: {
        data: FurnitureModel[];
        links: any[];
    };
    woodTypes: WoodType[];
    finishes: Finish[];
};

const money = (val: string | number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(Number(val));

export default function CustomerCatalog({ furnitureModels, woodTypes, finishes }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Customer Portal', href: '/customer/dashboard' },
                { title: 'Furniture Collection', href: '/customer/furniture' },
            ]}
        >
            <Head title="Furniture Collection — WOODCRAFT" />

            <div className="min-h-screen bg-[#F4F0E8] p-4 sm:p-6 lg:p-8 font-sans text-[#35291F]">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D8C7AF] pb-6">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">
                                Bespoke Furniture Portfolio
                            </span>
                            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#35291F]">
                                Furniture Models Collection
                            </h1>
                            <p className="mt-1 text-sm text-[#795C43] max-w-2xl">
                                Select any of our master-crafted furniture models as your starting canvas. Personalize dimensions, lumber species, and stain tones.
                            </p>
                        </div>

                        <Link
                            href="/customer/customize"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#795C43] px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#35291F] transition shrink-0"
                        >
                            <Sparkles className="h-4 w-4" />
                            Launch Customizer
                        </Link>
                    </div>

                    {/* Available Customization Options Quick Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-[#D8C7AF] bg-white p-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F0E8] text-[#795C43]">
                                <Trees className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">Available Timbers</span>
                                <p className="text-sm font-medium text-[#35291F]">
                                    {woodTypes.map((w) => w.name).join(', ') || 'Hardwoods available'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#D8C7AF] bg-white p-4 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F0E8] text-[#795C43]">
                                <Palette className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#795C43]">Finish Stains</span>
                                <p className="text-sm font-medium text-[#35291F]">
                                    {finishes.map((f) => f.color_name).join(', ') || 'Custom finishes available'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {furnitureModels.data.map((model) => (
                            <div
                                key={model.id}
                                className="group flex flex-col justify-between rounded-2xl border border-[#D8C7AF] bg-white p-6 shadow-sm hover:border-[#795C43] hover:shadow-md transition"
                            >
                                <div>
                                    <div className="flex h-48 w-full items-center justify-center rounded-xl bg-[#F4F0E8] text-[#795C43] group-hover:bg-[#EAE4D7] transition">
                                        <Armchair className="h-20 w-20 opacity-80" />
                                    </div>

                                    <div className="mt-5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#795C43]">
                                                Model #{model.id}
                                            </span>
                                            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                Customizable
                                            </span>
                                        </div>
                                        <h3 className="mt-1 font-serif text-xl font-bold text-[#35291F]">{model.name}</h3>
                                        <p className="mt-2 text-xs text-[#795C43] leading-relaxed">
                                            {model.description || 'Premium solid wood furniture crafted for durability, precision, and architectural balance.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-between border-t border-[#D8C7AF]/50 pt-4">
                                    <div>
                                        <span className="text-[10px] uppercase tracking-wider text-[#795C43]">Starting Base Cost</span>
                                        <p className="text-xl font-bold text-[#35291F]">{money(model.base_cost)}</p>
                                    </div>

                                    <Link
                                        href={`/customer/customize?model_id=${model.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#795C43] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[#35291F] transition"
                                    >
                                        <Sparkles className="h-3.5 w-3.5" />
                                        Customize
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
