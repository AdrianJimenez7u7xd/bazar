import { AppSidebar } from "@/components/app-sidebar"

export default function GeneralLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <div className="hidden md:block">
                <AppSidebar />
            </div>
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
                {children}
            </main>
        </div>
    )
}
