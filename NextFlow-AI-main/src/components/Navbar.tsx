'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sun, Moon, Menu, X, Home } from 'lucide-react';
import { useTheme } from 'next-themes';

interface NavbarProps {
  sidebarOpen?: boolean;
  setSidebarOpen?: (open: boolean) => void;
}

export function Navbar({ sidebarOpen, setSidebarOpen }: NavbarProps) {
  const pathname = usePathname();
  const { theme: nextTheme, setTheme, resolvedTheme } = useTheme();
  const currentTheme = resolvedTheme ?? nextTheme ?? 'dark';

  const isAiActive = pathname === '/ai' || pathname.startsWith('/ai/');
  const isNodeActive = pathname === '/nodeeditor' || pathname.startsWith('/nodeeditor/');

  return (
    <nav className="w-full flex justify-between items-center px-2 sm:px-6 min-h-16 bg-primary border-b border-slateb transition-colors duration-300 z-30">
      
      {/* Left branding / navigation tabs */}
      <div className="flex items-center gap-5 sm:gap-8">
        <Link
          href="/"
          className="rounded-full text-orange-100 hover:text-orange-400 hover:scale-105 active:scale-95 transition flex items-center justify-center"
          aria-label="Home"
        >
          <Home className="w-4 h-4 sm:w-5 sm:h-5" />
        </Link>
        <Link
          href="/ai"
          className={`font-sans font-extrabold text-lg sm:text-xl tracking-tight transition duration-200 ${
            isAiActive
              ? 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent hover:opacity-90'
              : 'text-slate3 hover:text-slate2'
          }`}
        >
          AI Workspace
        </Link>
        <Link
          href="/nodeeditor"
          className={`font-sans font-extrabold text-lg sm:text-xl tracking-tight transition duration-200 ${
            isNodeActive
              ? 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent hover:opacity-90'
              : 'text-slate3 hover:text-slate2'
          }`}
        >
          Node Editor
        </Link>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={() => setTheme(currentTheme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-full cursor-pointer bg-slate8 hover:scale-105 active:scale-95 transition"
          aria-label="Toggle theme"
        >
          {currentTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-900" />}
        </button>

        {setSidebarOpen !== undefined && (
          <button
            className="p-2 text-slate3 hover:text-slate2 sm:hidden hover:scale-105 active:scale-95 transition"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
