import { LogOut } from "lucide-react";
import { signOut } from "@/app/actions/auth";

export function Header({ displayName }: { displayName: string }) {
  return (
    <header className="safe-top sticky top-0 z-10 flex items-center justify-between border-b border-blush bg-cream/95 px-5 py-3 backdrop-blur">
      <div>
        <p className="font-serif text-lg leading-tight text-rose">The Full Boyle</p>
        <p className="text-xs text-charcoal-soft">Hi, {displayName}</p>
      </div>
      <form action={signOut}>
        <button
          type="submit"
          aria-label="Log out"
          className="rounded-full p-2 text-charcoal-soft hover:bg-blush hover:text-rose"
        >
          <LogOut size={18} />
        </button>
      </form>
    </header>
  );
}
