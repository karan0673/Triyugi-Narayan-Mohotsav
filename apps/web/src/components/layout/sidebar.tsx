'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type PermissionFlag, hasPermission } from '@triyugi/shared';
import { useAuth, useLogout } from '@/lib/auth';

interface NavItem {
  label: string;
  href: string;
  /** Permission flag needed, or 'admin' for admin-only items. */
  requires?: PermissionFlag | 'admin';
}

const NAV: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Events', href: '/events' },
  { label: 'Tasks', href: '/tasks' },
  { label: 'Expenses', href: '/expenses', requires: 'viewBudget' },
  { label: 'Guests', href: '/guests', requires: 'viewGuests' },
  { label: 'Invitations', href: '/messages', requires: 'sendInvites' },
  { label: 'Reminders', href: '/reminders', requires: 'sendInvites' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Vendors', href: '/vendors', requires: 'manageVendors' },
  { label: 'Timeline', href: '/timeline' },
  { label: 'Shagun', href: '/shagun', requires: 'viewShagun' },
  { label: 'Team', href: '/settings/users', requires: 'admin' },
  { label: 'Activity', href: '/activity', requires: 'admin' },
];

const ROLE_LABEL = { admin: 'Admin', member: 'Team member', vendor: 'Vendor' } as const;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

// TODO: replace with the final app shell from the Stitch design (grouped nav, top bar, mobile drawer).
export function Sidebar() {
  const user = useAuth();
  const logout = useLogout();
  const pathname = usePathname();

  const items = NAV.filter((item) => {
    if (!item.requires) return true;
    if (item.requires === 'admin') return user.role === 'admin';
    return hasPermission(user, item.requires);
  });

  return (
    <>
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-line bg-wine-950 p-4 md:flex">
        <div>
          <div className="mb-6 font-serif text-xl text-gold-soft">Triyugi Narayan</div>
          <nav aria-label="App" className="flex flex-col gap-1 text-sm">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3 py-2 transition-colors ${
                    active ? 'bg-gold/10 text-pearl' : 'text-pearl-muted hover:bg-white/5 hover:text-pearl'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-line pt-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-wine-700 text-xs font-semibold text-gold-soft">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm text-pearl">{user.name}</div>
              <div className="text-xs text-gold">{ROLE_LABEL[user.role]}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-sm">
            <Link href="/" className="text-pearl-muted underline underline-offset-4 hover:text-gold">
              Home page
            </Link>
            <button type="button" onClick={logout} className="text-pearl-muted underline underline-offset-4 hover:text-gold">
              Log out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex items-center justify-between border-b border-line bg-wine-950 px-4 py-3 md:hidden">
        <span className="font-serif text-lg text-gold-soft">Triyugi Narayan</span>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-pearl-muted underline underline-offset-4">Home page</Link>
          <button type="button" onClick={logout} className="text-pearl-muted underline underline-offset-4">
            Log out
          </button>
        </div>
      </div>
    </>
  );
}
