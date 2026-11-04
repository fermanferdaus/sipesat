import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0 group-data-[collapsible=icon]:px-0">
            <SidebarGroupLabel className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Menu Utama
            </SidebarGroupLabel>
            <SidebarMenu className="group-data-[collapsible=icon]:items-center">
                {items.map((item) => (
                    <SidebarMenuItem
                        key={item.title}
                        className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                    >
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href)}
                            tooltip={{ children: item.title }}
                            className="font-medium text-slate-700 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:shadow-none hover:bg-blue-50 hover:text-blue-700 data-[active=true]:bg-blue-600 data-[active=true]:font-bold data-[active=true]:text-white data-[active=true]:shadow-[2px_3px_0_0_#1e3a8a] data-[active=true]:hover:bg-blue-700 data-[active=true]:hover:text-white"
                        >
                            <Link
                                href={item.href}
                                prefetch
                                className="group-data-[collapsible=icon]:justify-center"
                            >
                                {item.icon && (
                                    <item.icon className="shrink-0" />
                                )}
                                <span className="group-data-[collapsible=icon]:hidden">
                                    {item.title}
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
