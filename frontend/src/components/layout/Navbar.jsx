import { NavLink } from 'react-router-dom';

export const PUBLIC_NAV_LINKS = [
  { label: 'Study Abroad', to: '/study-abroad' },
  { label: 'Countries', to: '/countries' },
  { label: 'Universities', to: '/universities' },
  { label: 'Courses', to: '/courses' },
  { label: 'Services', to: '/services' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Blog', to: '/blog' }
];

export function Navbar() {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-5 text-sm font-medium lg:flex"
    >
      {PUBLIC_NAV_LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `transition-colors whitespace-nowrap ${
              isActive ? 'text-purple-accent font-semibold' : 'text-navy-muted hover:text-navy'
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
