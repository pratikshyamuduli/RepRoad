import type { ReactNode } from "react";

type ScreenProps = {
  title: string;
  /** Sits above the title, for example the logo. */
  top?: ReactNode;
  children: ReactNode;
};

/** One scrolling page inside the phone, with room for the bottom bar. */
export function Screen({ title, top, children }: ScreenProps) {
  return (
    <main className="h-full overflow-y-auto overscroll-contain">
      <div className="screen-in flex min-h-full flex-col gap-6 px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(7.5rem+env(safe-area-inset-bottom))]">
        {top}
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  );
}
