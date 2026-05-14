import { redirect } from "next/navigation";
import { Sidebar } from "@/components/nav/Sidebar";
import { MobileNav } from "@/components/nav/MobileNav";
import { UserProvider } from "@/contexts/UserProvider";
import { ToastProvider } from "@/contexts/ToastProvider";
import { ConfirmProvider } from "@/contexts/ConfirmProvider";
import { ProUpsellProvider } from "@/contexts/ProUpsellProvider";
import { getSupabaseServer } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sb = getSupabaseServer();
  if (sb) {
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) redirect("/login");
  }

  return (
    <ToastProvider>
      <ConfirmProvider>
        <UserProvider>
          <ProUpsellProvider>
            <div className="flex min-h-screen">
              <Sidebar />
              <div className="relative flex-1">
                <div className="mx-auto max-w-[1320px] px-4 pb-24 pt-2 md:px-8 md:pt-4">
                  {children}
                </div>
              </div>
              <MobileNav />
            </div>
          </ProUpsellProvider>
        </UserProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}
