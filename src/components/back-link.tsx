import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function BackLink({ href = "/", label = "Back to Today" }: { href?: string; label?: string }) {
  return (
    <Link href={href} aria-label={label} className="-ml-2 grid size-11 place-items-center rounded-full text-soft">
      <ArrowLeft size={22} />
    </Link>
  );
}
