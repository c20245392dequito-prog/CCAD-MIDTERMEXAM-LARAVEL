import { Hammer } from 'lucide-react';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#1B4332] dark:bg-[#2D6A4F] text-[#D4AF37] shadow-sm border border-[#B68D40]/30">
                <Hammer className="size-4" />
            </div>
            <div className="grid flex-1 text-left">
                <span className="font-serif font-bold text-sm tracking-wide text-[#161614] dark:text-[#F4F4F0]">
                    WOODCRAFT
                </span>
                <span className="text-[10px] tracking-wider uppercase text-[#B68D40] dark:text-[#D4AF37] font-semibold">
                    Atelier &amp; Studio
                </span>
            </div>
        </div>
    );
}
