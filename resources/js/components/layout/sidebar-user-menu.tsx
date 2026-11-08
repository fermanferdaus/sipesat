import { Link } from '@inertiajs/react';
import { Bell, ChevronDown, LogOut, User } from 'lucide-react';
import { useState } from 'react';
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
import { SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

type Props = {
    isCollapsed: boolean;
    userName: string;
    userEmail?: string;
    roleLabel: string;
    avatarUrl: string;
    initials: string;
    unreadNotifications: number;
};

export function SidebarUserMenu({
    isCollapsed,
    userName,
    userEmail,
    roleLabel,
    avatarUrl,
    initials,
    unreadNotifications,
}: Props) {
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    if (isCollapsed) {
        return (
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
                                            {userEmail}
                                        </span>
                                        <span className="mt-0.5 truncate font-mono text-[10px] font-bold text-blue-700 uppercase">
                                            {roleLabel}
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
        );
    }

    return (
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
                        {roleLabel}
                    </span>
                </div>
                <ChevronDown
                    className={cn(
                        'size-4 shrink-0 text-blue-200 transition-transform duration-200',
                        isProfileOpen && 'rotate-180 text-white',
                    )}
                />
            </button>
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
    );
}
