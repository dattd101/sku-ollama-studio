import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'LocalTools — Cửa hàng công cụ AI',
  description: 'Cửa hàng phần mềm AI tích hợp Ollama dành cho phụ đề, âm thanh và video.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      {/* Browser extensions such as ColorZilla may inject attributes on body. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
