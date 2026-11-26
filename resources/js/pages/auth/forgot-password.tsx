import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Hammer,
    KeyRound,
    LoaderCircle,
    Lock,
    Shield,
    Sparkles,
} from 'lucide-react';
import { FormEventHandler } from 'react';

interface Props {
    status?: string;
    prefillEmail?: string;
}

export default function ForgotPassword({ status, prefillEmail = '' }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        email: prefillEmail || '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <div className="flex min-h-screen bg-[#F4F0E8] font-sans text-[#35291F]">
            <Head title="Forgot Password — WOODCRAFT" />

            {/* Left Decorative Showcase Side (Desktop) */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#35291F] p-12 text-[#F4F0E8] relative overflow-hidden">
                <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-[#795C43]/20 blur-3xl pointer-events-none" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#795C43] text-white shadow-md">
                            <Hammer className="h-6 w-6" />
                        </div>
                        <div>
                            <span className="font-serif text-2xl font-bold tracking-wider text-[#D8C7AF]">
                                WOODCRAFT
                            </span>
                            <span className="ml-2 rounded bg-[#71806A]/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D8C7AF]">
                                Security
                            </span>
                        </div>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-widest text-[#D8C7AF]/80">
                        Credential Recovery & Account Access
                    </p>
                </div>

                <div className="relative z-10 space-y-4 my-auto max-w-lg">
                    <blockquote className="font-serif text-3xl font-medium leading-relaxed text-[#F4F0E8]">
                        "Instant and secure account recovery for Administrators, Workshop Staff, and Clients."
                    </blockquote>
                    <p className="text-xs text-[#D8C7AF]/80 leading-relaxed">
                        Enter your registered email address to verify your account and immediately create a new, secure password.
                    </p>
                </div>

                <div className="relative z-10 text-xs text-[#D8C7AF]/60 flex items-center justify-between border-t border-[#795C43]/30 pt-4">
                    <span>&copy; {new Date().getFullYear()} WOODCRAFT Manufacturing</span>
                    <span>Self-Service Credential Reset</span>
                </div>
            </div>

            {/* Right Card Side */}
            <div className="flex flex-1 flex-col justify-center px-4 py-8 sm:px-8 lg:px-16 overflow-y-auto">
                <div className="mx-auto w-full max-w-md">
                    {/* Mobile Brand Header */}
                    <div className="mb-6 lg:hidden flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#795C43] text-white">
                            <Hammer className="h-5 w-5" />
                        </div>
                        <div>
                            <span className="font-serif text-xl font-bold tracking-wider text-[#35291F]">
                                WOODCRAFT
                            </span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm">
                        <div className="mb-6">
                            <span className="inline-block rounded-full bg-[#D8C7AF]/40 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-[#795C43]">
                                Credential Recovery
                            </span>
                            <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-[#35291F]">
                                Reset Password
                            </h1>
                            <p className="mt-1 text-xs text-[#795C43]">
                                Enter your account email below. Once verified, you will be taken directly to set your new password.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm font-medium text-emerald-800 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                <span>{status}</span>
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                >
                                    Account Email Address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="c20245392.dequito@gmail.com"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            {/* Quick fill button for admin */}
                            <div className="flex items-center justify-between text-xs pt-1">
                                <span className="text-[#795C43]">Your Admin Account:</span>
                                <button
                                    type="button"
                                    onClick={() => setData('email', 'c20245392.dequito@gmail.com')}
                                    className="font-semibold text-[#35291F] underline hover:text-[#795C43]"
                                >
                                    c20245392.dequito@gmail.com
                                </button>
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 text-sm font-semibold transition shadow-sm mt-2"
                            >
                                {processing && (
                                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Verify Account & Create New Password &rarr;
                            </Button>
                        </form>

                        <div className="border-t border-[#D8C7AF]/40 pt-4 mt-6 text-center text-xs text-[#795C43]">
                            Remembered your password?{' '}
                            <Link
                                href={route('login')}
                                className="font-semibold text-[#35291F] underline hover:text-[#795C43] inline-flex items-center gap-1"
                            >
                                <ArrowLeft className="h-3 w-3" />
                                Return to Sign In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
