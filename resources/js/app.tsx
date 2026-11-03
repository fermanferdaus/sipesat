import { createInertiaApp } from '@inertiajs/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { queryClient } from '@/config/queryClient';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';

const standalonePages = ['welcome', 'public/', 'auth/'];
const isStandalone = (name: string) =>
    standalonePages.some(
        (prefix) => name === prefix || name.startsWith(prefix),
    );

void createInertiaApp({
    title: (title) => (title ? `${title}` : 'SIPESAT'),
    layout: (name) => (isStandalone(name) ? null : AppLayout),
    strictMode: true,
    withApp(app) {
        return (
            <QueryClientProvider client={queryClient}>
                <TooltipProvider delayDuration={0}>
                    {app}
                    <Toaster />
                </TooltipProvider>
            </QueryClientProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

initializeTheme();
