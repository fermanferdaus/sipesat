import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

export type NavGroup = {
    title: string;
    items: NavItem[];
};

export function NavMain({ groups }: { groups: NavGroup[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <div className="space-y-3">
            {groups.map((group) => (
                <SidebarGroup
                    key={group.title}
                    className="px-2 py-0 group-data-[collapsible=icon]:px-0"
                >
                    <SidebarGroupLabel className="font-mono text-[10px] font-bold tracking-wider text-blue-200/90 uppercase">
                        {group.title}
                    </SidebarGroupLabel>
                    <SidebarMenu className="group-data-[collapsible=icon]:items-center">
                        {group.items.map((item) => {
                            const isApplicationsItem =
                                item.href === '/pengajuan';
                            const isCreateApplicationItem =
                                item.href === '/pengajuan/buat';
                            const active =
                                isCurrentUrl(item.href, undefined, true) &&
                                (!isApplicationsItem ||
                                    !isCurrentUrl(
                                        '/pengajuan/buat',
                                        undefined,
                                        true,
                                    )) &&
                                (!isCreateApplicationItem ||
                                    isCurrentUrl(
                                        '/pengajuan/buat',
                                        undefined,
                                        true,
                                    ));

                            return (
                                <SidebarMenuItem
                                    key={item.title}
                                    className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                                >
                                    <SidebarMenuButton
                                        asChild
                                        isActive={active}
                                        tooltip={{ children: item.title }}
                                        className={cn(
                                            'font-medium text-blue-100 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:shadow-none hover:bg-blue-700/80 hover:text-white',
                                            'data-[active=true]:bg-white data-[active=true]:font-bold data-[active=true]:text-blue-700 data-[active=true]:shadow-[2px_3px_0_0_#172554] data-[active=true]:hover:bg-white data-[active=true]:hover:text-blue-700',
                                        )}
                                    >
                                        <Link
                                            href={item.href}
                                            prefetch
                                            className="group-data-[collapsible=icon]:justify-center"
                                        >
                                            {item.icon && (
                                                <item.icon
                                                    className={cn(
                                                        'shrink-0',
                                                        active
                                                            ? 'text-blue-700'
                                                            : 'text-blue-200 group-hover/menu-button:text-white',
                                                    )}
                                                />
                                            )}
                                            <span className="group-data-[collapsible=icon]:hidden">
                                                {item.title}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </div>
    );
}
