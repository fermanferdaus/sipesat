import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    ClipboardList,
    CreditCard,
    FileText,
    Layers,
    LayoutDashboard,
    PackageCheck,
    PlusCircle,
    Settings,
    User,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/layout/app-logo';
import { NavMain, type NavGroup } from '@/components/layout/nav-main';
import { SidebarUserMenu } from '@/components/layout/sidebar-user-menu';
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

const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    petugas: 'Petugas',
    masyarakat: 'Masyarakat',
};

function getNavGroupsByRole(role?: string): NavGroup[] {
    if (role === 'admin') {
        return [
            {
                title: 'Utama',
                items: [
                    {
                        title: 'Dashboard',
                        href: '/admin/dashboard',
                        icon: LayoutDashboard,
                    },
                ],
            },
            {
                title: 'Pelayanan & Berkas',
                items: [
                    {
                        title: 'Antrean Pengajuan',
                        href: '/petugas/pengajuan',
                        icon: ClipboardList,
                    },
                    {
                        title: 'Pengambilan Dokumen',
                        href: '/petugas/pengambilan',
                        icon: PackageCheck,
                    },
                ],
            },
            {
                title: 'Master Data',
                items: [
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
                ],
            },
            {
                title: 'Laporan & Keuangan',
                items: [
                    {
                        title: 'Laporan',
                        href: '/admin/laporan',
                        icon: BarChart3,
                    },
                    {
                        title: 'Pembayaran',
                        href: '/admin/pembayaran',
                        icon: CreditCard,
                    },
                ],
            },
            {
                title: 'Sistem',
                items: [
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
                ],
            },
        ];
    }

    if (role === 'petugas') {
        return [
            {
                title: 'Utama',
                items: [
                    {
                        title: 'Dashboard',
                        href: '/petugas/dashboard',
                        icon: LayoutDashboard,
                    },
                ],
            },
            {
                title: 'Pelayanan & Berkas',
                items: [
                    {
                        title: 'Antrean Pengajuan',
                        href: '/petugas/pengajuan',
                        icon: ClipboardList,
                    },
                    {
                        title: 'Pengambilan Dokumen',
                        href: '/petugas/pengambilan',
                        icon: PackageCheck,
                    },
                ],
            },
            {
                title: 'Laporan & Keuangan',
                items: [
                    {
                        title: 'Laporan',
                        href: '/petugas/laporan',
                        icon: BarChart3,
                    },
                    {
                        title: 'Pembayaran',
                        href: '/petugas/pembayaran',
                        icon: CreditCard,
                    },
                ],
            },
            {
                title: 'Lainnya',
                items: [
                    {
                        title: 'Notifikasi',
                        href: '/notifikasi',
                        icon: Bell,
                    },
                ],
            },
        ];
    }

    return [
        {
            title: 'Menu Utama',
            items: [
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
            ],
        },
        {
            title: 'Akun',
            items: [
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
            ],
        },
    ];
}

export function AppSidebar() {
    const { auth, unreadNotifications } = usePage().props;
    const { state } = useSidebar();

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

    const navGroups = getNavGroupsByRole(role);
    const roleLabel = role ? ROLE_LABELS[role] || role : 'Tamu';
    const homeUrl =
        role === 'admin'
            ? '/admin/dashboard'
            : role === 'petugas'
              ? '/petugas/dashboard'
              : '/dashboard';

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r border-blue-500/40 bg-blue-600 text-white [&_[data-sidebar=sidebar]]:bg-blue-600 [&_[data-sidebar=sidebar]]:text-white"
        >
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
            <SidebarContent className="p-2 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:pt-3 group-data-[collapsible=icon]:pb-2">
                <NavMain groups={navGroups} />
            </SidebarContent>
            <SidebarFooter className="border-t border-blue-500/50 bg-blue-700/50 p-2 group-data-[collapsible=icon]:p-1.5">
                <SidebarUserMenu
                    isCollapsed={state === 'collapsed'}
                    userName={userName}
                    userEmail={auth?.user?.email}
                    roleLabel={roleLabel}
                    avatarUrl={avatarUrl}
                    initials={initials}
                    unreadNotifications={unreadNotifications}
                />
            </SidebarFooter>
        </Sidebar>
    );
}

export default AppSidebar;
