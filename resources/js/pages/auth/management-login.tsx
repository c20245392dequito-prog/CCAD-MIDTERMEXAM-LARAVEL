import { Head, Link, useForm } from '@inertiajs/react';
import { Hammer, LoaderCircle, ShieldCheck, User } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoginProps {
    status?: string;
}

export default function ManagementLogin({ status }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/management/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="flex min-h-screen bg-[#35291F] font-sans text-[#F4F0E8]">
            <Head title="Management Portal Login — WOODCRAFT" />

            {/* Left Decorative Banner (Desktop) */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between border-r border-[#795C43]/40 bg-[#251C15] p-12">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#795C43] text-white shadow-md">
                            <Hammer className="h-6 w-6" />
                        </div>
                        <div>
                            <span className="font-serif text-2xl font-bold tracking-wider text-[#D8C7AF]">WOODCRAFT</span>
                            <span className="ml-2 rounded bg-[#795C43]/40 px-2 py-0.5 text-xs font-semibold uppercase tracking-widest text-[#D8C7AF]">
                                Operations
                            </span>
                        </div>
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-widest text-[#D8C7AF]/70">
                        Manufacturing Command & Administrative Portal
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="flex items-start gap-3 rounded-xl border border-[#795C43]/40 bg-[#35291F]/60 p-4">
                        <ShieldCheck className="h-6 w-6 text-[#71806A] shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold text-[#D8C7AF]">Restricted Enterprise Environment</h3>
                            <p className="mt-1 text-xs text-[#F4F0E8]/70 leading-relaxed">
                                This portal is restricted to authorized Administrators and Production Staff. Session activity, deposit verifications, and manufacturing status transitions are recorded.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-xl border border-[#795C43]/30 bg-[#35291F]/40 p-4">
                            <span className="text-xs uppercase tracking-wider text-[#D8C7AF]">Role: Administrator</span>
                            <p className="mt-1 text-xs text-[#F4F0E8]/60">Order approval, deposit verification, catalog control, and user role management.</p>
                        </div>
                        <div className="rounded-xl border border-[#795C43]/30 bg-[#35291F]/40 p-4">
                            <span className="text-xs uppercase tracking-wider text-[#D8C7AF]">Role: Production Staff</span>
                            <p className="mt-1 text-xs text-[#F4F0E8]/60">Manufacturing queue, timber & finish specifications, order progress updates.</p>
                        </div>
                    </div>
                </div>

                <div className="text-xs text-[#D8C7AF]/50">
                    WOODCRAFT Internal Systems &bull; Build v2.0
                </div>
            </div>

            {/* Right Form Container */}
            <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
                <div className="mx-auto w-full max-w-md">
                    {/* Brand header for mobile */}
                    <div className="mb-8 lg:hidden">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#795C43] text-white">
                                <Hammer className="h-5 w-5" />
                            </div>
                            <span className="font-serif text-xl font-bold tracking-wider text-[#D8C7AF]">WOODCRAFT Operations</span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#795C43]/50 bg-[#2b2118] p-8 shadow-xl">
                        <div className="mb-6">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#71806A]/20 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-[#71806A]">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Staff & Admin Access
                            </span>
                            <h1 className="mt-3 font-serif text-3xl font-bold text-[#F4F0E8]">Management Sign In</h1>
                            <p className="mt-1 text-sm text-[#D8C7AF]/80">
                                Enter your organizational credentials to enter the operations portal.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 rounded-lg bg-emerald-950 border border-emerald-800 p-3 text-sm font-medium text-emerald-200">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-[#D8C7AF]">
                                    Staff / Admin Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="admin@woodcraft.com"
                                    className="mt-1 border-[#795C43] bg-[#35291F] text-[#F4F0E8] placeholder:text-[#F4F0E8]/30 focus-visible:ring-[#D8C7AF]"
                                />
                                <InputError message={errors.email} className="mt-1 text-rose-400" />
                            </div>

                            <div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-[#D8C7AF]">
                                        Security Password
                                    </Label>
                                    <Link
                                        href={route('password.request')}
                                        className="text-xs font-medium text-[#D8C7AF] hover:underline"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="mt-1 border-[#795C43] bg-[#35291F] text-[#F4F0E8] placeholder:text-[#F4F0E8]/30 focus-visible:ring-[#D8C7AF]"
                                />
                                <InputError message={errors.password} className="mt-1 text-rose-400" />
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', checked === true)}
                                    className="border-[#D8C7AF] data-[state=checked]:bg-[#795C43]"
                                />
                                <Label htmlFor="remember" className="text-sm text-[#D8C7AF] cursor-pointer">
                                    Maintain authenticated workstation session
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#795C43] hover:bg-[#8d6c4f] text-[#F4F0E8] py-2.5 font-semibold transition"
                            >
                                {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                Authenticate to Management
                            </Button>
                        </form>
                    </div>

                    {/* Customer portal redirect link */}
                    <div className="mt-6 text-center">
                        <Link
                            href="/customer/login"
                            className="inline-flex items-center gap-1.5 text-xs text-[#D8C7AF]/70 hover:text-[#D8C7AF] hover:underline"
                        >
                            <User className="h-3.5 w-3.5" />
                            Are you a customer? Return to Customer Portal &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
