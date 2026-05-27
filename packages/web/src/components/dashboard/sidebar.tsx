import Link from "next/link";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/tickets", label: "Tickets" },
  { href: "/dashboard/metrics", label: "Metrics" },
];

export function Sidebar() {
  return (
    <nav className="border-r border-zinc-200 bg-white p-4">
      <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-4">Dashboard</h2>
      <ul className="space-y-1">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block px-2 py-1 rounded hover:bg-zinc-100 text-sm"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
