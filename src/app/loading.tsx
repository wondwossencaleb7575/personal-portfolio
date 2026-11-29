import { profile } from "@/data/profile";

/**
 * Route-level Suspense fallback. The home page is static, so this mostly
 * matters for future routes (e.g. Phase 4 case studies); it mirrors the
 * preloader's mark so any wait still feels on-brand.
 */
export default function Loading() {
  return (
    <div role="status" className="flex min-h-svh items-center justify-center">
      <p className="label flex items-center gap-3">
        <span aria-hidden className="block h-px w-8 bg-accent" />
        Loading {profile.firstName}
        <span className="text-accent">.</span>
      </p>
    </div>
  );
}
