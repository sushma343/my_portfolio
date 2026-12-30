import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { settingsQuery } from "@/lib/queries";
import { ChatWidget } from "./ChatWidget";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

/** Navbar + footer around every public page. Admin pages use their own layout. */
export function PublicLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <ChatWidget />
    </div>
  );
}
