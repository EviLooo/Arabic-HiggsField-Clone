import Link from "next/link"
import { Logo } from "@/components/logo"
import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-6">
      <Link href="/"><Logo /></Link>
      <Suspense>
        <SignIn />
      </Suspense>
    </div>
  );
}
