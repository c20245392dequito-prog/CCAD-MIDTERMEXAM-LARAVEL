import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Shield, ShoppingBag } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CustomerRegister() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/customer/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="flex min-h-screen bg-[#F4F0E8] font-sans text-[#35291F]">
            <Head title="Customer Registration — WOODCRAFT" />

            {/* Left Decorative Side (Desktop) */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#35291F] p-12 text-[#F4F0E8]">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#795C43] text-white">
                            <ShoppingBag className="h-5 w-5" />
                        </div>
                        <span className="font-serif text-2xl font-bold tracking-wider text-[#D8C7AF]">WOODCRAFT</span>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-widest text-[#D8C7AF]/80">Online Furniture Customization & Manufacturing Tracker</p>
                </div>

                <div className="space-y-4">
                    <blockquote className="font-serif text-2xl leading-relaxed text-[#F4F0E8]">
                        "Begin your bespoke furniture journey today. Create an account to customize models and follow our craftsmen every step of the way."
                    </blockquote>
                    <p className="text-sm text-[#D8C7AF]">Instant access to custom dimension pricing and live status tracking.</p>
                </div>

                <div className="text-xs text-[#D8C7AF]/60">
                    &copy; {new Date().getFullYear()} WOODCRAFT Manufacturing. All rights reserved.
                </div>
            </div>

            {/* Right Form Side */}
            <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
                <div className="mx-auto w-full max-w-md">
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-8 shadow-sm">
                        <div className="mb-6">
                            <span className="inline-block rounded-full bg-[#D8C7AF]/40 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-[#795C43]">
                                Customer Portal
                            </span>
                            <h1 className="mt-3 font-serif text-3xl font-bold text-[#35291F]">Create Account</h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Join WOODCRAFT to design bespoke furniture and monitor production.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                    Full Name
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Maria Santos"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>

                            <div>
                                <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                    Email Address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="maria@example.com"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            <div>
                                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                    Password
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Minimum 8 characters"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.password} className="mt-1" />
                            </div>

                            <div>
                                <Label htmlFor="password_confirmation" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                    Confirm Password
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Repeat password"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.password_confirmation} className="mt-1" />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 font-semibold transition mt-2"
                            >
                                {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                Complete Registration
                            </Button>
                        </form>

                        <div className="mt-6 border-t border-[#D8C7AF]/40 pt-4 text-center text-sm text-[#795C43]">
                            Already have an account?{' '}
                            <Link href="/customer/login" className="font-semibold text-[#35291F] hover:underline">
                                Sign In here
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <Link
                            href="/management/login"
                            className="inline-flex items-center gap-1.5 text-xs text-[#795C43] hover:text-[#35291F] hover:underline"
                        >
                            <Shield className="h-3.5 w-3.5" />
                            Staff or Administrator Login &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
