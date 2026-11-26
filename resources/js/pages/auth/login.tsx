import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Briefcase,
    CheckCircle2,
    Hammer,
    KeyRound,
    Layers,
    LoaderCircle,
    Lock,
    LogIn,
    Ruler,
    Shield,
    ShoppingBag,
    Sparkles,
    User,
    UserCheck,
    UserPlus,
    Wrench,
} from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

type UserRole = 'customer' | 'staff' | 'admin';

interface Props {
    status?: string;
    canResetPassword?: boolean;
    initialTab?: 'login' | 'register';
    initialRole?: UserRole;
}

export default function UnifiedAuth({
    status,
    canResetPassword = true,
    initialTab = 'login',
    initialRole = 'customer',
}: Props) {
    const [activeTab, setActiveTab] = useState<'login' | 'register'>(
        initialTab === 'register' ? 'register' : 'login'
    );

    // If initialRole was 'admin' and tab is 'register', default to 'customer' since admin cannot register
    const [selectedRole, setSelectedRole] = useState<UserRole>(
        initialTab === 'register' && initialRole === 'admin' ? 'customer' : initialRole
    );

    // When switching to the register tab, prevent selecting 'admin'
    const handleTabChange = (tab: 'login' | 'register') => {
        setActiveTab(tab);
        if (tab === 'register' && selectedRole === 'admin') {
            setSelectedRole('customer');
        }
    };

    // Login Form State
    const loginForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    // Registration Form State (Customer and Staff only)
    const registerForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: selectedRole === 'admin' ? 'customer' : selectedRole,
        staff_key: '',
    });

    // Synchronize registerForm role
    useEffect(() => {
        if (selectedRole !== 'admin') {
            registerForm.setData('role', selectedRole);
        } else if (activeTab === 'register') {
            setSelectedRole('customer');
            registerForm.setData('role', 'customer');
        }
    }, [selectedRole, activeTab]);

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
    const fillLoginDemo = (email: string, role: UserRole) => {
        setActiveTab('login');
        setSelectedRole(role);
        loginForm.setData({
            email,
            password: 'password',
            remember: false,
        });
    };

    const fillStaffKey = (key: string) => {
        registerForm.setData('staff_key', key);
    };

    return (
        <div className="flex min-h-screen bg-[#F4F0E8] font-sans text-[#35291F]">
            <Head
                title={
                    activeTab === 'login'
                        ? `${selectedRole.toUpperCase()} Sign In — WOODCRAFT`
                        : `Register ${selectedRole.toUpperCase()} Account — WOODCRAFT`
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
                                Production Platform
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
                        "Connecting bespoke furniture clients with master artisans and manufacturing operations."
                    </blockquote>

                    <div className="grid grid-cols-1 gap-4 pt-4 border-t border-[#795C43]/40">
                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#795C43]/40 text-[#D8C7AF]">
                                <User className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-[#D8C7AF]">Customer Portal</h4>
                                <p className="text-xs text-[#D8C7AF]/70">
                                    Interactive furniture builder, automated fee calculations, and live step-by-step progress tracking.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#795C43]/40 text-[#D8C7AF]">
                                <Wrench className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-[#D8C7AF]">Production Staff Hub</h4>
                                <p className="text-xs text-[#D8C7AF]/70">
                                    Direct access to woodworking specifications, cutting dimensions, and workshop stage management.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#795C43]/40 text-[#D8C7AF]">
                                <Shield className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-[#D8C7AF]">Administrator Control</h4>
                                <p className="text-xs text-[#D8C7AF]/70">
                                    Executive catalog management, timber pricing, deposit verification, and order auditing.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Attribution */}
                <div className="relative z-10 text-xs text-[#D8C7AF]/60 flex items-center justify-between border-t border-[#795C43]/30 pt-4">
                    <span>&copy; {new Date().getFullYear()} WOODCRAFT Manufacturing</span>
                    <span>Role-Based Authentication Engine</span>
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
                                Custom Furniture & Manufacturing
                            </p>
                        </div>
                    </div>

                    {/* Main Auth Container Card */}
                    <div className="rounded-2xl border border-[#D8C7AF] bg-white p-6 sm:p-8 shadow-sm">
                        {/* Tab Switcher: Sign In vs Create Account */}
                        <div className="flex rounded-xl bg-[#F4F0E8] p-1 border border-[#D8C7AF]/50 mb-5">
                            <button
                                type="button"
                                onClick={() => handleTabChange('login')}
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
                                onClick={() => handleTabChange('register')}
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

                        {/* Role Switcher Pills */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-1.5 text-[11px] font-semibold text-[#795C43]">
                                <span>{activeTab === 'login' ? 'Sign In as:' : 'Register as:'}</span>
                                <span className="capitalize text-[#35291F] font-bold">
                                    {selectedRole} Portal
                                </span>
                            </div>

                            {activeTab === 'login' ? (
                                /* In Sign In: Show Customer, Staff, Admin */
                                <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F4F0E8] p-1 border border-[#D8C7AF]/50 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRole('customer')}
                                        className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition ${
                                            selectedRole === 'customer'
                                                ? 'bg-white text-[#35291F] shadow-sm border border-[#D8C7AF]'
                                                : 'text-[#795C43] hover:text-[#35291F]'
                                        }`}
                                    >
                                        <User className="h-3.5 w-3.5" />
                                        Customer
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRole('staff')}
                                        className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition ${
                                            selectedRole === 'staff'
                                                ? 'bg-white text-[#35291F] shadow-sm border border-[#D8C7AF]'
                                                : 'text-[#795C43] hover:text-[#35291F]'
                                        }`}
                                    >
                                        <Wrench className="h-3.5 w-3.5" />
                                        Staff
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRole('admin')}
                                        className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition ${
                                            selectedRole === 'admin'
                                                ? 'bg-white text-[#35291F] shadow-sm border border-[#D8C7AF]'
                                                : 'text-[#795C43] hover:text-[#35291F]'
                                        }`}
                                    >
                                        <Shield className="h-3.5 w-3.5" />
                                        Admin
                                    </button>
                                </div>
                            ) : (
                                /* In Create Account: Show Customer & Staff ONLY (Admin Registration is removed) */
                                <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F4F0E8] p-1 border border-[#D8C7AF]/50 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRole('customer')}
                                        className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition ${
                                            selectedRole === 'customer'
                                                ? 'bg-white text-[#35291F] shadow-sm border border-[#D8C7AF]'
                                                : 'text-[#795C43] hover:text-[#35291F]'
                                        }`}
                                    >
                                        <User className="h-3.5 w-3.5" />
                                        Customer Account
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRole('staff')}
                                        className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition ${
                                            selectedRole === 'staff'
                                                ? 'bg-white text-[#35291F] shadow-sm border border-[#D8C7AF]'
                                                : 'text-[#795C43] hover:text-[#35291F]'
                                        }`}
                                    >
                                        <Wrench className="h-3.5 w-3.5" />
                                        Workshop Staff
                                    </button>
                                </div>
                            )}
                        </div>

                        {status && (
                            <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm font-medium text-emerald-800 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                <span>{status}</span>
                            </div>
                        )}

                        {/* ============================================================== */}
                        {/* TAB 1: SIGN IN                                                 */}
                        {/* ============================================================== */}
                        {activeTab === 'login' && (
                            <div className="space-y-5">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-[#D8C7AF]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#795C43]">
                                            {selectedRole} Portal Sign In
                                        </span>
                                    </div>
                                    <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#35291F]">
                                        {selectedRole === 'admin'
                                            ? 'Administrator Sign In'
                                            : selectedRole === 'staff'
                                              ? 'Production Staff Sign In'
                                              : 'Customer Sign In'}
                                    </h1>
                                    <p className="mt-1 text-xs text-[#795C43]">
                                        {selectedRole === 'admin'
                                            ? 'Executive access to furniture models, wood catalog, orders, and system governance.'
                                            : selectedRole === 'staff'
                                              ? 'Access the manufacturing queue, cutting schedules, and production stages.'
                                              : 'Sign in to customize furniture, check quotes, and track manufacturing milestones.'}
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
                                            placeholder={
                                                selectedRole === 'admin'
                                                    ? 'c20245392.dequito@gmail.com'
                                                    : selectedRole === 'staff'
                                                      ? 'staff@woodcraft.com'
                                                      : 'client@woodcraft.com'
                                            }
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
                                                    href={route('password.request', {
                                                        email: loginForm.data.email || (selectedRole === 'admin' ? 'c20245392.dequito@gmail.com' : ''),
                                                    })}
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
                                        className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 text-sm font-semibold transition shadow-sm"
                                    >
                                        {loginForm.processing && (
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Sign In as {selectedRole.toUpperCase()}
                                    </Button>
                                </form>

                                {/* Quick Demo Autofill Helper for Evaluators */}
                                <div className="rounded-xl border border-[#D8C7AF]/60 bg-[#F4F0E8]/70 p-3 text-xs">
                                    <div className="flex items-center justify-between text-[#795C43] mb-2 font-semibold">
                                        <span className="flex items-center gap-1.5">
                                            <KeyRound className="h-3.5 w-3.5" />
                                            Quick Demo Fill (Click):
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5 text-center">
                                        <button
                                            type="button"
                                            onClick={() => fillLoginDemo('client@woodcraft.com', 'customer')}
                                            className="rounded-lg border border-[#D8C7AF] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#35291F] hover:bg-[#35291F] hover:text-white transition"
                                        >
                                            Customer
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => fillLoginDemo('staff@woodcraft.com', 'staff')}
                                            className="rounded-lg border border-[#D8C7AF] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#35291F] hover:bg-[#35291F] hover:text-white transition"
                                        >
                                            Staff
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => fillLoginDemo('c20245392.dequito@gmail.com', 'admin')}
                                            className="rounded-lg border border-[#D8C7AF] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#35291F] hover:bg-[#35291F] hover:text-white transition"
                                            title="Admin Account: c20245392.dequito@gmail.com"
                                        >
                                            Admin
                                        </button>
                                    </div>
                                </div>

                                {/* Footer link logic: NO registration for Admin */}
                                {selectedRole === 'admin' ? (
                                    <div className="rounded-xl bg-[#F4F0E8] border border-[#D8C7AF]/70 p-3 text-center text-xs text-[#795C43]">
                                        <div className="font-semibold text-[#35291F] mb-1 flex items-center justify-center gap-1.5">
                                            <Shield className="h-3.5 w-3.5 text-[#795C43]" />
                                            Administrator Access Governance
                                        </div>
                                        <span>Administrator accounts are provisioned via administrative governance. Forgot your credentials? Use{' '}</span>
                                        <Link
                                            href={route('password.request', { email: 'c20245392.dequito@gmail.com' })}
                                            className="font-bold text-[#35291F] underline hover:text-[#795C43]"
                                        >
                                            Forgot Password
                                        </Link>
                                        <span> to set your new password.</span>
                                    </div>
                                ) : (
                                    <div className="border-t border-[#D8C7AF]/40 pt-4 text-center text-xs text-[#795C43]">
                                        Don't have a {selectedRole} account?{' '}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActiveTab('register');
                                            }}
                                            className="font-semibold text-[#35291F] underline hover:text-[#795C43]"
                                        >
                                            Register as {selectedRole.toUpperCase()} &rarr;
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ============================================================== */}
                        {/* TAB 2: ROLE-SPECIFIC REGISTRATION (CUSTOMER & STAFF ONLY)       */}
                        {/* ============================================================== */}
                        {activeTab === 'register' && (
                            <div className="space-y-5">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-[#D8C7AF]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#795C43]">
                                            {selectedRole === 'staff' ? 'Workshop Staff' : 'Customer'} Registration
                                        </span>
                                    </div>
                                    <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#35291F]">
                                        {selectedRole === 'staff'
                                            ? 'Register Production Staff'
                                            : 'Create Customer Account'}
                                    </h1>
                                    <p className="mt-1 text-xs text-[#795C43]">
                                        {selectedRole === 'staff'
                                            ? 'Workshop staff registration requiring authorized manufacturing team passcode.'
                                            : 'Join WOODCRAFT to configure custom furniture and monitor production progress.'}
                                    </p>
                                </div>

                                <form onSubmit={submitRegister} className="space-y-4">
                                    <input type="hidden" name="role" value={selectedRole} />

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
                                            placeholder={
                                                selectedRole === 'staff'
                                                    ? 'Staff Woodworker'
                                                    : 'Maria Santos'
                                            }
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
                                            placeholder={
                                                selectedRole === 'staff'
                                                    ? 'staff.new@woodcraft.com'
                                                    : 'maria@example.com'
                                            }
                                            className="mt-1 border-[#D8C7AF] focus-visible:ring-[#795C43]"
                                        />
                                        <InputError message={registerForm.errors.email} className="mt-1" />
                                    </div>

                                    {/* SECURITY KEY FIELD FOR WORKSHOP STAFF */}
                                    {selectedRole === 'staff' && (
                                        <div className="rounded-xl border border-[#795C43]/40 bg-[#F4F0E8] p-3 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Label
                                                    htmlFor="staff_key"
                                                    className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#35291F]"
                                                >
                                                    <Wrench className="h-3.5 w-3.5 text-[#795C43]" />
                                                    Workshop Staff Passcode
                                                </Label>
                                                <button
                                                    type="button"
                                                    onClick={() => fillStaffKey('WOODCRAFT-STAFF-2026')}
                                                    className="text-[10px] font-bold text-[#795C43] hover:underline"
                                                >
                                                    Fill Demo Passcode
                                                </button>
                                            </div>
                                            <Input
                                                id="staff_key"
                                                type="password"
                                                required
                                                value={registerForm.data.staff_key}
                                                onChange={(e) =>
                                                    registerForm.setData('staff_key', e.target.value)
                                                }
                                                placeholder="Enter Workshop Team Passcode"
                                                className="border-[#D8C7AF] bg-white focus-visible:ring-[#795C43]"
                                            />
                                            <div className="flex items-center justify-between text-[10px] text-[#795C43]">
                                                <span>Restricted to workshop staff</span>
                                                <span className="font-mono bg-[#D8C7AF]/40 px-1.5 py-0.5 rounded">
                                                    Demo: WOODCRAFT-STAFF-2026
                                                </span>
                                            </div>
                                            <InputError message={registerForm.errors.staff_key} className="mt-1" />
                                        </div>
                                    )}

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

                                    <Button
                                        type="submit"
                                        disabled={registerForm.processing}
                                        className="w-full bg-[#795C43] hover:bg-[#35291F] text-white py-2.5 text-sm font-semibold transition shadow-sm"
                                    >
                                        {registerForm.processing && (
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Create {selectedRole === 'staff' ? 'Staff' : 'Customer'} Account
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
