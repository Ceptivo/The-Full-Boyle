export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col items-center justify-center bg-cream px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl text-rose">The Full Boyle</h1>
          <p className="mt-1 text-sm text-charcoal-soft">A private space for the two of us.</p>
        </div>
        {children}
      </div>
    </div>
  );
}
