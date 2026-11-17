import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Shield, ShoppingBag } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoginProps {
    status?: string;
}

export default function CustomerLogin({ status }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/customer/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="flex min-h-screen bg-[#F4F0E8] font-sans text-[#35291F]">
            <Head title="Customer Sign In — WOODCRAFT" />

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
                        "Craftsmanship tailored to your lifestyle. Personalize every dimension, finish, and timber."
                    </blockquote>
                    <p className="text-sm text-[#D8C7AF]">Live order tracking from raw lumber to final assembly.</p>
                </div>

                <div className="text-xs text-[#D8C7AF]/60">
                    &copy; {new Date().getFullYear()} WOODCRAFT Manufacturing. All rights reserved.
                </div>
            </div>

            {/* Right Form Side */}
            <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
                <div className="mx-auto w-full max-w-md">
                    {/* Brand header for mobile */}
                    <div className="mb-8 lg:hidden">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#795C43] text-white">
                                <ShoppingBag className="h-5 w-5" />
                            </div>
                            <span className="font-serif text-xl font-bold tracking-wider text-[#35291F]">WOODCRAFT</span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-8 shadow-sm">
                        <div className="mb-6">
                            <span className="inline-block rounded-full bg-[#D8C7AF]/40 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-[#795C43]">
                                Customer Portal
                            </span>
                            <h1 className="mt-3 font-serif text-3xl font-bold text-[#35291F]">Sign In</h1>
                            <p className="mt-1 text-sm text-[#795C43]">
                                Track your custom furniture orders and monitor production in real time.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                    Email Address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="client@example.com"
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            <div>
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-[#35291F]">
                                        Password
                                    </Label>
                                    <Link
                                        href={route('password.request')}
                                        className="text-xs font-medium text-[#795C43] hover:underline"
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
                                    className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                />
                                <InputError message={errors.password} className="mt-1" />
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', checked === true)}
                                    className="border-[#795C43] data-[state=checked]:bg-[#795C43]"
                                />
                                <Label htmlFor="remember" className="text-sm text-[#35291F] cursor-pointer">
                                    Remember me on this browser
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 font-semibold transition"
                            >
                                {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                Sign In to Customer Portal
                            </Button>
                        </form>

                        <div className="mt-6 border-t border-[#D8C7AF]/40 pt-4 text-center text-sm text-[#795C43]">
                            Don't have an account yet?{' '}
                            <Link href="/customer/register" className="font-semibold text-[#35291F] hover:underline">
                                Register as a Customer
                            </Link>
                        </div>
                    </div>

                    {/* Management portal link */}
                    <div className="mt-6 text-center">
                        <Link
                            href="/management/login"
                            className="inline-flex items-center gap-1.5 text-xs text-[#795C43] hover:text-[#35291F] hover:underline"
                        >
                            <Shield className="h-3.5 w-3.5" />
                            Administrator or Production Staff? Sign in to Management Portal &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
