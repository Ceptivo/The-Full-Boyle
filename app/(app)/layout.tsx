import { getCoupleContext } from "@/lib/couple";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { me } = await getCoupleContext();

  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <Header displayName={me.displayName} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
      <BottomNav />
    </div>
  );
}
