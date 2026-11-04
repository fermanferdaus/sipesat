import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    ClipboardList,
    FileText,
    Globe,
    Layers,
    LayoutDashboard,
    LogOut,
    PlusCircle,
    ScrollText,
    Settings,
    User,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/layout/app-logo';
import { NavMain } from '@/components/layout/nav-main';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { auth, unreadNotifications } = usePage().props;
    const role = auth?.user?.role;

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
                href: '/layanan',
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

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r border-slate-200 bg-white"
        >
            <SidebarHeader className="border-b border-blue-100 bg-blue-50/50 p-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-transparent"
                        >
                            <Link href="/" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="p-2">
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200 p-2">
                <div className="text-xs">
                    <div className="flex items-center justify-between px-2.5 py-2">
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-bold text-slate-800">
                                {auth?.user?.name || auth?.user?.email}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                                <span className="font-mono text-[10px] font-bold tracking-wider text-blue-700 uppercase">
                                    {role ? roleLabels[role] || role : 'Tamu'}
                                </span>
                                {unreadNotifications > 0 && (
                                    <span className="font-mono text-[10px] font-bold text-red-600">
                                        ({unreadNotifications})
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-2 space-y-1">
                        <Link
                            href="/"
                            className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            <Globe className="h-4 w-4 text-blue-700" />
                            <span>Lihat Beranda Publik</span>
                        </Link>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-700"
                        >
                            <LogOut className="h-4 w-4" />
                            <span>Keluar</span>
                        </Link>
                    </div>
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
