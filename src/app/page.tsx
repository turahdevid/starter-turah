import Link from "next/link";
import { auth } from "~/server/auth";
import { Button } from "~/components/ui/button";

export default async function Home() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand / Logo */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-primary">
                Turah Clipper
              </span>
            </Link>

            {/* Menu Navigasi */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link
                href="/"
                className="text-foreground transition-colors hover:text-primary"
              >
                Beranda
              </Link>
              <Link
                href="#features"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                Fitur
              </Link>
              <Link
                href="#pricing"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                Harga
              </Link>
              <Link
                href="#docs"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                Dokumentasi
              </Link>
            </nav>
          </div>

          {/* Tombol Aksi / Authentication */}
          <div className="flex items-center gap-3">
            {session?.user ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-block text-sm text-muted-foreground">
                  {session.user.name ?? session.user.email}
                </span>
                <Button variant="outline" size="sm" render={<Link href="/api/auth/signout" />}>
                  Keluar
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" render={<Link href="/api/auth/signin" />}>
                  Masuk
                </Button>
                <Button variant="default" size="sm" render={<Link href="/api/auth/signin" />}>
                  Daftar
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area - Ready for future components */}
      <main className="container mx-auto px-4 py-8">
        {/* Halaman kosong siap diisi komponen */}
      </main>
    </div>
  );
}
