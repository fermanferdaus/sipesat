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
            <SidebarHeader className="border-b border-blue-100 bg-blue-50/50 p-4 group-data-[collapsible=icon]:p-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-transparent"
                            tooltip={{
                                children: 'SIPESAT Polres Tulang Bawang Barat',
                            }}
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
                {/* User Info - Hidden in collapsed icon mode */}
                <div className="px-2.5 py-2 group-data-[collapsible=icon]:hidden">
                    <p className="truncate text-xs font-bold text-slate-800">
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

                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip={{ children: 'Lihat Beranda Publik' }}
                            className="font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                            <Link href="/">
                                <Globe className="h-4 w-4 shrink-0 text-blue-700" />
                                <span>Lihat Beranda Publik</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip={{ children: 'Keluar' }}
                            className="font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                            <Link href="/logout" method="post" as="button">
                                <LogOut className="h-4 w-4 shrink-0" />
                                <span>Keluar</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
