import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Hammer,
    KeyRound,
    Layers,
    LoaderCircle,
    LogIn,
    Ruler,
    Shield,
    ShoppingBag,
    Sparkles,
    UserCheck,
    UserPlus,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface Props {
    status?: string;
    canResetPassword?: boolean;
    initialTab?: 'login' | 'register';
}

export default function UnifiedAuth({
    status,
    canResetPassword = true,
    initialTab = 'login',
}: Props) {
    const [activeTab, setActiveTab] = useState<'login' | 'register'>(
        initialTab === 'register' ? 'register' : 'login'
    );

    // Login Form State
    const loginForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    // Registration Form State
    const registerForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submitLogin: FormEventHandler = (e) => {
        e.preventDefault();
        loginForm.post(route('login'), {
            onFinish: () => loginForm.reset('password'),
        });
    };

    const submitRegister: FormEventHandler = (e) => {
        e.preventDefault();
        registerForm.post(route('register'), {
            onFinish: () => registerForm.reset('password', 'password_confirmation'),
        });
    };

    // Quick demo autofill helper for evaluators
    const fillDemo = (email: string) => {
        setActiveTab('login');
        loginForm.setData({
            email,
            password: 'password',
            remember: false,
        });
    };

    return (
        <div className="flex min-h-screen bg-[#F4F0E8] font-sans text-[#35291F]">
            <Head
                title={
                    activeTab === 'login'
                        ? 'Sign In — WOODCRAFT'
                        : 'Create Customer Account — WOODCRAFT'
                }
            />

            {/* Left Decorative Showcase Side (Desktop) */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#35291F] p-12 text-[#F4F0E8] relative overflow-hidden">
                <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-[#795C43]/20 blur-3xl pointer-events-none" />
                <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-[#D8C7AF]/10 blur-2xl pointer-events-none" />

                {/* Brand Header */}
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
                                Production 2.0
                            </span>
                        </div>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-widest text-[#D8C7AF]/80">
                        Online Furniture Customization & Manufacturing Order Tracker
                    </p>
                </div>

                {/* Value Propositions & Capabilities */}
                <div className="relative z-10 space-y-6 my-auto max-w-lg">
                    <blockquote className="font-serif text-3xl font-medium leading-relaxed text-[#F4F0E8]">
                        "Craftsmanship tailored to your lifestyle. Personalize every dimension, finish tone, and timber species."
                    </blockquote>

                    <div className="grid grid-cols-1 gap-4 pt-4 border-t border-[#795C43]/40">
                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#795C43]/40 text-[#D8C7AF]">
                                <Ruler className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-[#D8C7AF]">Bespoke Sizing & Options</h4>
                                <p className="text-xs text-[#D8C7AF]/70">
                                    Clean dimension sanitization, automated pricing calculations, and premium wood tones.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#795C43]/40 text-[#D8C7AF]">
                                <Layers className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-[#D8C7AF]">Manufacturing Tracker</h4>
                                <p className="text-xs text-[#D8C7AF]/70">
                                    Live step-by-step progress tracking: Pending &rarr; In Production (40% deposit) &rarr; Completed.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#795C43]/40 text-[#D8C7AF]">
                                <Shield className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-[#D8C7AF]">Unified Portal for All Roles</h4>
                                <p className="text-xs text-[#D8C7AF]/70">
                                    Customers, Production Staff, and Administrators log in together with automatic workspace redirection.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Attribution */}
                <div className="relative z-10 text-xs text-[#D8C7AF]/60 flex items-center justify-between border-t border-[#795C43]/30 pt-4">
                    <span>&copy; {new Date().getFullYear()} WOODCRAFT Manufacturing</span>
                    <span>BSIS Final System Document</span>
                </div>
            </div>

            {/* Right Authentication Form Card */}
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
                            <p className="text-[10px] uppercase tracking-wider text-[#795C43]">
                                Bespoke Furniture & Manufacturing
                            </p>
                        </div>
                    </div>

                    {/* Main Single-Page Auth Container */}
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm">
                        {/* Tab Switcher Segmented Control */}
                        <div className="flex rounded-xl bg-[#F4F0E8] p-1 border border-[#D8C7AF]/50 mb-6">
                            <button
                                type="button"
                                onClick={() => setActiveTab('login')}
                                className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition ${
                                    activeTab === 'login'
                                        ? 'bg-[#35291F] text-white shadow-sm'
                                        : 'text-[#795C43] hover:text-[#35291F]'
                                }`}
                            >
                                <LogIn className="h-4 w-4" />
                                Sign In
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('register')}
                                className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition ${
                                    activeTab === 'register'
                                        ? 'bg-[#35291F] text-white shadow-sm'
                                        : 'text-[#795C43] hover:text-[#35291F]'
                                }`}
                            >
                                <UserPlus className="h-4 w-4" />
                                Create Account
                            </button>
                        </div>

                        {status && (
                            <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm font-medium text-emerald-800 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                <span>{status}</span>
                            </div>
                        )}

                        {/* ============================================================== */}
                        {/* TAB 1: UNIFIED SIGN IN (CUSTOMER, STAFF, ADMIN)               */}
                        {/* ============================================================== */}
                        {activeTab === 'login' && (
                            <div className="space-y-5">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-[#D8C7AF]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#795C43]">
                                            Unified Login
                                        </span>
                                        <span className="text-[10px] text-[#795C43]">
                                            Single portal for all accounts
                                        </span>
                                    </div>
                                    <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#35291F]">
                                        Sign In
                                    </h1>
                                    <p className="mt-1 text-xs text-[#795C43]">
                                        Enter your credentials to access your Customer, Production Staff, or Administrator workspace.
                                    </p>
                                </div>

                                <form onSubmit={submitLogin} className="space-y-4">
                                    <div>
                                        <Label
                                            htmlFor="email"
                                            className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                        >
                                            Email Address
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            autoFocus
                                            autoComplete="email"
                                            value={loginForm.data.email}
                                            onChange={(e) => loginForm.setData('email', e.target.value)}
                                            placeholder="youremail@example.com"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={loginForm.errors.email} className="mt-1" />
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between">
                                            <Label
                                                htmlFor="password"
                                                className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                            >
                                                Password
                                            </Label>
                                            {canResetPassword && (
                                                <Link
                                                    href={route('password.request')}
                                                    className="text-xs font-medium text-[#795C43] hover:text-[#35291F] hover:underline"
                                                >
                                                    Forgot password?
                                                </Link>
                                            )}
                                        </div>
                                        <Input
                                            id="password"
                                            type="password"
                                            required
                                            autoComplete="current-password"
                                            value={loginForm.data.password}
                                            onChange={(e) => loginForm.setData('password', e.target.value)}
                                            placeholder="••••••••"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={loginForm.errors.password} className="mt-1" />
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="remember"
                                            checked={loginForm.data.remember}
                                            onCheckedChange={(checked) =>
                                                loginForm.setData('remember', checked === true)
                                            }
                                            className="border-[#795C43] data-[state=checked]:bg-[#795C43]"
                                        />
                                        <Label htmlFor="remember" className="text-xs text-[#35291F] cursor-pointer">
                                            Remember me on this browser
                                        </Label>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={loginForm.processing}
                                        className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 text-sm font-semibold transition"
                                    >
                                        {loginForm.processing && (
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Sign In to WOODCRAFT
                                    </Button>
                                </form>

                                {/* Quick Demo Autofill Helper for Evaluators */}
                                <div className="rounded-xl border border-[#D8C7AF]/60 bg-[#F4F0E8]/70 p-3 text-xs">
                                    <div className="flex items-center justify-between text-[#795C43] mb-2 font-semibold">
                                        <span className="flex items-center gap-1.5">
                                            <KeyRound className="h-3.5 w-3.5" />
                                            Quick Test Logins (Click to fill):
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5 text-center">
                                        <button
                                            type="button"
                                            onClick={() => fillDemo('c20245392.dequito@csav.edu.ph')}
                                            className="rounded-lg border border-[#D8C7AF] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#35291F] hover:bg-[#35291F] hover:text-white transition"
                                        >
                                            Admin
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => fillDemo('staff@woodcraft.com')}
                                            className="rounded-lg border border-[#D8C7AF] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#35291F] hover:bg-[#35291F] hover:text-white transition"
                                        >
                                            Staff
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => fillDemo('client@woodcraft.com')}
                                            className="rounded-lg border border-[#D8C7AF] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#35291F] hover:bg-[#35291F] hover:text-white transition"
                                        >
                                            Customer
                                        </button>
                                    </div>
                                </div>

                                <div className="border-t border-[#D8C7AF]/40 pt-4 text-center text-xs text-[#795C43]">
                                    Don't have a customer account?{' '}
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('register')}
                                        className="font-semibold text-[#35291F] underline hover:text-[#795C43]"
                                    >
                                        Create one now
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ============================================================== */}
                        {/* TAB 2: CUSTOMER REGISTRATION                                  */}
                        {/* ============================================================== */}
                        {activeTab === 'register' && (
                            <div className="space-y-5">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-[#D8C7AF]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#795C43]">
                                            Customer Registration
                                        </span>
                                    </div>
                                    <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#35291F]">
                                        Create Account
                                    </h1>
                                    <p className="mt-1 text-xs text-[#795C43]">
                                        Register to configure bespoke furniture, calculate transparent quotes, and track manufacturing.
                                    </p>
                                </div>

                                <form onSubmit={submitRegister} className="space-y-4">
                                    <div>
                                        <Label
                                            htmlFor="name"
                                            className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                        >
                                            Full Name
                                        </Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            required
                                            autoFocus
                                            autoComplete="name"
                                            value={registerForm.data.name}
                                            onChange={(e) => registerForm.setData('name', e.target.value)}
                                            placeholder="Maria Santos"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={registerForm.errors.name} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label
                                            htmlFor="register-email"
                                            className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                        >
                                            Email Address
                                        </Label>
                                        <Input
                                            id="register-email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={registerForm.data.email}
                                            onChange={(e) => registerForm.setData('email', e.target.value)}
                                            placeholder="maria@example.com"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={registerForm.errors.email} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label
                                            htmlFor="register-password"
                                            className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                        >
                                            Password
                                        </Label>
                                        <Input
                                            id="register-password"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            value={registerForm.data.password}
                                            onChange={(e) => registerForm.setData('password', e.target.value)}
                                            placeholder="••••••••"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={registerForm.errors.password} className="mt-1" />
                                    </div>

                                    <div>
                                        <Label
                                            htmlFor="password_confirmation"
                                            className="text-xs font-semibold uppercase tracking-wider text-[#35291F]"
                                        >
                                            Confirm Password
                                        </Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            value={registerForm.data.password_confirmation}
                                            onChange={(e) =>
                                                registerForm.setData('password_confirmation', e.target.value)
                                            }
                                            placeholder="••••••••"
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError
                                            message={registerForm.errors.password_confirmation}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div className="rounded-lg bg-[#F4F0E8] p-3 text-[11px] text-[#795C43] border border-[#D8C7AF]/60">
                                        <div className="flex items-center gap-1.5 font-semibold text-[#35291F] mb-1">
                                            <UserCheck className="h-3.5 w-3.5 text-[#795C43]" />
                                            Customer Account Security
                                        </div>
                                        Your account is securely initialized with Customer privileges. Staff and Administrator access is managed through backend governance.
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={registerForm.processing}
                                        className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 text-sm font-semibold transition"
                                    >
                                        {registerForm.processing && (
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Create Customer Account
                                    </Button>
                                </form>

                                <div className="border-t border-[#D8C7AF]/40 pt-4 text-center text-xs text-[#795C43]">
                                    Already have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('login')}
                                        className="font-semibold text-[#35291F] underline hover:text-[#795C43]"
                                    >
                                        Sign In
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
