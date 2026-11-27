import { Armchair } from 'lucide-react';

export type FurnitureImageConfig = {
    image_url?: string | null;
    image_fit?: 'cover' | 'contain' | string | null;
    image_position?: 'center' | 'top' | 'bottom' | 'left' | 'right' | string | null;
    image_zoom?: number | null;
    name?: string;
};

type Props = {
    model: FurnitureImageConfig;
    className?: string;
    iconClassName?: string;
};

export function FurnitureImage({
    model,
    className = 'h-48 w-full rounded-xl',
    iconClassName = 'h-16 w-16 opacity-80',
}: Props) {
    const src = model.image_url;
    const fit = model.image_fit === 'contain' ? 'contain' : 'cover';
    const position = model.image_position || 'center';
    const zoom = Math.max(100, Math.min(160, Number(model.image_zoom || 100)));

    if (!src) {
        return (
            <div
                className={`flex items-center justify-center overflow-hidden bg-[#FAF9F6] dark:bg-[#0F1110] text-[#1B4332] dark:text-[#D4AF37] ${className}`}
            >
                <Armchair className={iconClassName} />
            </div>
        );
    }

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden bg-[#FAF9F6] dark:bg-[#0F1110] ${className}`}
        >
            <img
                src={src}
                alt={model.name || 'Furniture piece'}
                style={{
                    objectFit: fit,
                    objectPosition: position,
                    transform: `scale(${zoom / 100})`,
                }}
                className="h-full w-full transition-transform duration-300"
            />
        </div>
    );
}
