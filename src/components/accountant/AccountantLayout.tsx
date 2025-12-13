"use client";

import AccountantSidebar from "./AccountantSidebar";

interface AccountantLayoutProps {
  children: React.ReactNode;
}

export default function AccountantLayout({ children }: AccountantLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      <AccountantSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
