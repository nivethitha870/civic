import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div className="flex min-h-[calc(100vh-300px)] items-center justify-center">
      <div className="w-full max-w-4xl text-center px-4">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary via-primary-light to-secondary shadow-xl mb-8">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200')] bg-cover bg-center opacity-20"></div>
          <div className="relative px-8 py-20 text-white">
            <h1 className="font-heading text-4xl font-bold md:text-5xl mb-4">
              Report Civic Issues. Track Progress.
            </h1>
            <p className="text-lg md:text-xl opacity-95">
              Build cleaner cities together
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/login"
            className="rounded-lg border-2 border-primary bg-transparent px-8 py-3 font-medium text-primary transition hover:bg-primary/10"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-primary px-8 py-3 font-medium text-white shadow-lg transition hover:bg-primary-light"
          >
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
