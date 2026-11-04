import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    ChevronDown,
    ClipboardList,
    FileText,
    Layers,
    LayoutDashboard,
    LogOut,
    PlusCircle,
    ScrollText,
    Settings,
    User,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/layout/app-logo';
import { NavMain } from '@/components/layout/nav-main';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { auth, unreadNotifications } = usePage().props;
    const { state } = useSidebar();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const role = auth?.user?.role;
    const userName = auth?.user?.name || auth?.user?.email || 'Pengguna';
    const initials = (auth?.user?.name || 'U')
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
    const avatarUrl =
        auth?.user?.avatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=1d4ed8&color=ffffff&bold=true`;

    const navItems: NavItem[] = [];

    if (role === 'admin') {
        navItems.push(
            {
                title: 'Dashboard',
                href: '/admin/dashboard',
                icon: LayoutDashboard,
            },
            {
                title: 'Kelola Pengguna',
                href: '/admin/pengguna',
                icon: Users,
            },
            {
                title: 'Kelola Layanan',
                href: '/admin/layanan',
                icon: Layers,
            },
            {
                title: 'Laporan',
                href: '/admin/laporan',
                icon: BarChart3,
            },
            {
                title: 'Audit Log',
                href: '/admin/audit-log',
                icon: ScrollText,
            },
            {
                title: 'Pengaturan',
                href: '/admin/pengaturan',
                icon: Settings,
            },
            {
                title: 'Notifikasi',
                href: '/notifikasi',
                icon: Bell,
            },
        );
    } else if (role === 'petugas') {
        navItems.push(
            {
                title: 'Dashboard',
                href: '/petugas/dashboard',
                icon: LayoutDashboard,
            },
            {
                title: 'Antrean Pengajuan',
                href: '/petugas/pengajuan',
                icon: ClipboardList,
            },
            {
                title: 'Notifikasi',
                href: '/notifikasi',
                icon: Bell,
            },
        );
    } else {
        navItems.push(
            {
                title: 'Dashboard',
                href: '/dashboard',
                icon: LayoutDashboard,
            },
            {
                title: 'Pengajuan Saya',
                href: '/pengajuan',
                icon: FileText,
            },
            {
                title: 'Buat Pengajuan',
                href: '/pengajuan/buat',
                icon: PlusCircle,
            },
            {
                title: 'Profil Saya',
                href: '/profil',
                icon: User,
            },
            {
                title: 'Notifikasi',
                href: '/notifikasi',
                icon: Bell,
            },
        );
    }

    const roleLabels: Record<string, string> = {
        admin: 'Admin',
        petugas: 'Petugas',
        masyarakat: 'Masyarakat',
    };

    const homeUrl =
        role === 'admin'
            ? '/admin/dashboard'
            : role === 'petugas'
              ? '/petugas/dashboard'
              : '/dashboard';

    const isCollapsed = state === 'collapsed';

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r border-blue-500/40 bg-blue-600 text-white [&_[data-sidebar=sidebar]]:bg-blue-600 [&_[data-sidebar=sidebar]]:text-white"
        >
            {/* Header with App Logo */}
            <SidebarHeader className="flex h-16 justify-center border-b border-blue-500/50 bg-blue-700/50 px-4 py-0 group-data-[collapsible=icon]:px-0">
                <SidebarMenu className="group-data-[collapsible=icon]:items-center">
                    <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="group-data-[collapsible=icon]:justify-center hover:bg-transparent"
                            tooltip={{
                                children: 'SIPESAT Polres Tulang Bawang Barat',
                            }}
                        >
                            <Link
                                href={homeUrl}
                                prefetch
                                className="group-data-[collapsible=icon]:justify-center"
                            >
                                <AppLogo theme="light" />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            {/* Navigation Items */}
            <SidebarContent className="p-2 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:pt-3 group-data-[collapsible=icon]:pb-2">
                <NavMain items={navItems} />
            </SidebarContent>

            {/* Footer with User Profile & Logout */}
            <SidebarFooter className="border-t border-blue-500/50 bg-blue-700/50 p-2 group-data-[collapsible=icon]:p-1.5">
                {isCollapsed ? (
                    /* Collapsed icon mode: Radix Dropdown */
                    <SidebarMenu className="items-center">
                        <SidebarMenuItem className="flex justify-center">
                            <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        aria-label="Profil Pengguna"
                                        className="flex h-9 w-9 items-center justify-center rounded-full transition hover:opacity-90 focus:outline-hidden"
                                    >
                                        <Avatar className="h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 border-white/60 shadow-sm">
                                            <AvatarImage
                                                src={avatarUrl}
                                                alt={userName}
                                                className="aspect-square rounded-full object-cover"
                                            />
                                            <AvatarFallback className="rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    className="min-w-56 rounded-xl border-slate-200 bg-white p-1.5 shadow-[4px_4px_0_0_rgba(29,78,216,0.12)]"
                                    side="right"
                                    align="end"
                                    sideOffset={8}
                                >
                                    <DropdownMenuLabel className="p-0 font-normal">
                                        <div className="flex items-center gap-2.5 px-2 py-2 text-left">
                                            <Avatar className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200">
                                                <AvatarImage
                                                    src={avatarUrl}
                                                    alt={userName}
                                                    className="aspect-square rounded-full object-cover"
                                                />
                                                <AvatarFallback className="rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                                                    {initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="grid flex-1 text-left text-xs leading-tight">
                                                <span className="truncate font-bold text-slate-900">
                                                    {userName}
                                                </span>
                                                <span className="truncate text-[11px] text-slate-500">
                                                    {auth?.user?.email}
                                                </span>
                                                <span className="mt-0.5 truncate font-mono text-[10px] font-bold text-blue-700 uppercase">
                                                    {role
                                                        ? roleLabels[role] ||
                                                          role
                                                        : 'Tamu'}
                                                </span>
                                            </div>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator className="bg-slate-100" />
                                    <DropdownMenuGroup>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/profil"
                                                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                                            >
                                                <User className="h-4 w-4 text-blue-700" />
                                                <span>Profil Saya</span>
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/notifikasi"
                                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Bell className="h-4 w-4 text-blue-700" />
                                                    <span>Notifikasi</span>
                                                </div>
                                                {unreadNotifications > 0 && (
                                                    <span className="rounded-full bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-red-600">
                                                        {unreadNotifications}
                                                    </span>
                                                )}
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>
                                    <DropdownMenuSeparator className="bg-slate-100" />
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href="/logout"
                                            method="post"
                                            as="button"
                                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            <span>Keluar</span>
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </SidebarMenuItem>
                    </SidebarMenu>
                ) : (
                    /* Expanded mode: Interactive Profile with Click-to-Show Logout */
                    <div className="flex flex-col">
                        <button
                            type="button"
                            onClick={() => setIsProfileOpen((prev) => !prev)}
                            className={cn(
                                'flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors',
                                isProfileOpen
                                    ? 'bg-blue-700 text-white'
                                    : 'text-blue-100 hover:bg-blue-700/60 hover:text-white',
                            )}
                        >
                            <Avatar className="h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-white/70 shadow-xs">
                                <AvatarImage
                                    src={avatarUrl}
                                    alt={userName}
                                    className="aspect-square rounded-full object-cover"
                                />
                                <AvatarFallback className="rounded-full bg-blue-700 font-mono text-xs font-bold text-white">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-xs leading-tight">
                                <span className="truncate font-bold text-white">
                                    {userName}
                                </span>
                                <span className="truncate font-mono text-[10px] font-semibold text-blue-100 uppercase">
                                    {role ? roleLabels[role] || role : 'Tamu'}
                                </span>
                            </div>
                            <ChevronDown
                                className={cn(
                                    'size-4 shrink-0 text-blue-200 transition-transform duration-200',
                                    isProfileOpen && 'rotate-180 text-white',
                                )}
                            />
                        </button>

                        {/* Dropdown Menu when clicked */}
                        {isProfileOpen && (
                            <div className="mt-1.5 animate-in space-y-1 rounded-xl border border-blue-500/60 bg-blue-700 p-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.2)] duration-150 fade-in-50">
                                <Link
                                    href="/profil"
                                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-white transition hover:bg-blue-600/90"
                                >
                                    <User className="h-4 w-4 text-blue-200" />
                                    <span>Profil Saya</span>
                                </Link>
                                <Link
                                    href="/notifikasi"
                                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-white transition hover:bg-blue-600/90"
                                >
                                    <div className="flex items-center gap-2">
                                        <Bell className="h-4 w-4 text-blue-200" />
                                        <span>Notifikasi</span>
                                    </div>
                                    {unreadNotifications > 0 && (
                                        <span className="rounded-full bg-red-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                            {unreadNotifications}
                                        </span>
                                    )}
                                </Link>
                                <div className="my-1 border-t border-blue-500/60" />
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="group flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold text-red-400 transition hover:bg-red-600 hover:text-white"
                                >
                                    <LogOut className="h-4 w-4 shrink-0 text-red-400 transition group-hover:text-white" />
                                    <span>Keluar</span>
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </SidebarFooter>
        </Sidebar>
    );
}

export default AppSidebar;
