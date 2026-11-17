import { Hammer } from 'lucide-react';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#795C43] text-white shadow-sm">
                <Hammer className="size-4" />
            </div>
            <div className="grid flex-1 text-left">
                <span className="font-serif font-bold text-sm tracking-wide text-[#35291F] dark:text-[#F4F0E8]">
                    WOODCRAFT
                </span>
                <span className="text-[10px] tracking-wider uppercase text-[#795C43] dark:text-[#D8C7AF]">
                    Furniture Studio
                </span>
            </div>
        </div>
    );
}
