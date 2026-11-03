import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { Breadcrumbs } from '@/components/common';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth, unreadNotifications } = usePage().props;

    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border/50 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-6">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-2">
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="relative h-9 px-2.5 text-muted-foreground hover:text-foreground"
                >
                    <Link href="/notifikasi" aria-label="Notifikasi">
                        <Bell className="h-4 w-4" />
                        {unreadNotifications > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white">
                                {unreadNotifications > 99
                                    ? '99+'
                                    : unreadNotifications}
                            </span>
                        )}
                    </Link>
                </Button>

                {auth?.user && (
                    <div className="hidden items-center gap-2 border-l border-border pl-3 text-xs md:flex">
                        <div className="flex flex-col text-right">
                            <span className="font-medium text-foreground">
                                {auth.user.name || auth.user.email}
                            </span>
                            <span className="text-[11px] text-muted-foreground capitalize">
                                {auth.user.role}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
