import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Armchair,
    ClipboardList,
    Hammer,
    LayoutGrid,
    Palette,
    Shield,
    Sparkles,
    Trees,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const role = auth?.user?.role || 'customer';

    let navItems: NavItem[] = [];

    if (role === 'admin') {
        navItems = [
            {
                title: 'Admin Dashboard',
                url: '/admin/dashboard',
                icon: LayoutGrid,
            },
            {
                title: 'Customer Orders',
                url: '/admin/orders',
                icon: ClipboardList,
            },
            {
                title: 'Furniture Models',
                url: '/admin/furniture-models',
                icon: Armchair,
            },
            {
                title: 'Wood Types',
                url: '/admin/wood-types',
                icon: Trees,
            },
            {
                title: 'Finishes',
                url: '/admin/finishes',
                icon: Palette,
            },
            {
                title: 'User Management',
                url: '/admin/users',
                icon: Users,
            },
        ];
    } else if (role === 'staff') {
        navItems = [
            {
                title: 'Production Dashboard',
                url: '/staff/dashboard',
                icon: LayoutGrid,
            },
            {
                title: 'Manufacturing Queue',
                url: '/staff/orders',
                icon: Hammer,
            },
        ];
    } else {
        // Customer Navigation
        navItems = [
            {
                title: 'My Dashboard',
                url: '/customer/dashboard',
                icon: LayoutGrid,
            },
            {
                title: 'Furniture Catalog',
                url: '/customer/furniture',
                icon: Armchair,
            },
            {
                title: 'Customize Furniture',
                url: '/customer/customize',
                icon: Sparkles,
            },
            {
                title: 'My Orders',
                url: '/customer/orders',
                icon: ClipboardList,
            },
        ];
    }

    const footerNavItems: NavItem[] = [
        {
            title: 'WOODCRAFT Studio',
            url: role === 'customer' ? '/customer/furniture' : '/dashboard',
            icon: Shield,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset" className="border-r border-sidebar-border">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#1B4332] dark:text-[#D4AF37]">
                    {role === 'admin'
                        ? 'Administrator'
                        : role === 'staff'
                        ? 'Production Staff'
                        : 'Customer Portal'}
                </div>
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
