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
    ShieldCheck,
} from 'lucide-react';
import { FormEventHandler } from 'react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

interface ResetPasswordForm {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
    [key: string]: unknown;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors, reset } = useForm<ResetPasswordForm>({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="flex min-h-screen bg-[#F4F0E8] font-sans text-[#35291F]">
            <Head title="Set New Password — WOODCRAFT" />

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
                        "Create a strong, unique password to safeguard your custom orders and workspace."
                    </blockquote>
                    <p className="text-xs text-[#D8C7AF]/80 leading-relaxed">
                        Ensure your new password contains at least 8 characters. Once updated, you can immediately sign in with your new credentials.
                    </p>
                </div>

                <div className="relative z-10 text-xs text-[#D8C7AF]/60 flex items-center justify-between border-t border-[#795C43]/30 pt-4">
                    <span>&copy; {new Date().getFullYear()} WOODCRAFT Manufacturing</span>
                    <span>Secure Password Update</span>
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
                                Password Reset
                            </span>
                            <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-[#35291F]">
                                Create New Password
                            </h1>
                            <p className="mt-1 text-xs text-[#795C43]">
                                Specify your new password for account <span className="font-semibold text-[#35291F]">{email}</span>.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <input type="hidden" name="token" value={data.token} />

                            <div>
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                >
                                    Account Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    readOnly
                                    value={data.email}
                                    className="mt-1 border-[#D8C7AF] bg-[#F4F0E8]/50 text-[#35291F] cursor-not-allowed"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            <div>
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                >
                                    New Password
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    required
                                    autoFocus
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.password} className="mt-1" />
                            </div>

                            <div>
                                <Label
                                    htmlFor="password_confirmation"
                                    className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                >
                                    Confirm New Password
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    name="password_confirmation"
                                    required
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="••••••••"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.password_confirmation} className="mt-1" />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 text-sm font-semibold transition shadow-sm mt-2"
                            >
                                {processing && (
                                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Update Password & Sign In
                            </Button>
                        </form>

                        <div className="border-t border-[#D8C7AF]/40 pt-4 mt-6 text-center text-xs text-[#795C43]">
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
