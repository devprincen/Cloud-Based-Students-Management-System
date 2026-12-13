// src/components/common/Icons.jsx
// NEW FILE: all icons used by the new design. They are plain inline SVG, so nothing needs to be installed.
// Usage: <UsersIcon className="h-5 w-5" />   (colour comes from the text colour of the parent)

const Svg = ({ className = 'h-5 w-5', children, ...rest }) => (
    <svg
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        viewBox="0 0 24 24"
        aria-hidden="true"
        {...rest}
    >
        {children}
    </svg>
);

export const DashboardIcon = (p) => (
    <Svg {...p}>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
    </Svg>
);

export const HomeIcon = (p) => (
    <Svg {...p}>
        <path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9z" />
    </Svg>
);

export const UsersIcon = (p) => (
    <Svg {...p}>
        <path d="M17 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M21 20v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
    </Svg>
);

export const UserIcon = (p) => (
    <Svg {...p}>
        <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </Svg>
);

export const UserPlusIcon = (p) => (
    <Svg {...p}>
        <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="8.5" cy="7" r="4" />
        <path d="M20 8v6M23 11h-6" />
    </Svg>
);

export const CapIcon = (p) => (
    <Svg {...p}>
        <path d="M3 9l9-4 9 4-9 4-9-4z" />
        <path d="M7 11v4c0 1.3 2.2 2.5 5 2.5s5-1.2 5-2.5v-4" />
    </Svg>
);

export const KeyIcon = (p) => (
    <Svg {...p}>
        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </Svg>
);

export const LockIcon = (p) => (
    <Svg {...p}>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 118 0v4" />
    </Svg>
);

export const CalendarIcon = (p) => (
    <Svg {...p}>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
    </Svg>
);

export const ChartIcon = (p) => (
    <Svg {...p}>
        <path d="M18 20V10M12 20V4M6 20v-6" />
    </Svg>
);

export const BookIcon = (p) => (
    <Svg {...p}>
        <path d="M12 6.5C10.5 5.2 8.4 4.7 6 5v13c2.4-.3 4.5.2 6 1.5 1.5-1.3 3.6-1.8 6-1.5V5c-2.4-.3-4.5.2-6 1.5zM12 6.5v13" />
    </Svg>
);

export const FolderIcon = (p) => (
    <Svg {...p}>
        <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
    </Svg>
);

export const LogoutIcon = (p) => (
    <Svg {...p}>
        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
    </Svg>
);

export const MenuIcon = (p) => (
    <Svg {...p}>
        <path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
);

export const SearchIcon = (p) => (
    <Svg {...p}>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
    </Svg>
);

export const PlusIcon = (p) => (
    <Svg {...p}>
        <path d="M12 5v14M5 12h14" />
    </Svg>
);

export const ArrowLeftIcon = (p) => (
    <Svg {...p}>
        <path d="M15 19l-7-7 7-7" />
    </Svg>
);

export const ArrowRightIcon = (p) => (
    <Svg {...p}>
        <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
);

export const ChevronRightIcon = (p) => (
    <Svg {...p}>
        <path d="M9 5l7 7-7 7" />
    </Svg>
);

export const ChevronDownIcon = (p) => (
    <Svg {...p}>
        <path d="M6 9l6 6 6-6" />
    </Svg>
);

export const MailIcon = (p) => (
    <Svg {...p}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
    </Svg>
);

export const PhoneIcon = (p) => (
    <Svg {...p}>
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
    </Svg>
);

export const PinIcon = (p) => (
    <Svg {...p}>
        <path d="M17.7 11.7a5.7 5.7 0 10-11.4 0C6.3 16 12 21 12 21s5.7-5 5.7-9.3z" />
        <circle cx="12" cy="11" r="2" />
    </Svg>
);

export const BuildingIcon = (p) => (
    <Svg {...p}>
        <path d="M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16M16 9h2a2 2 0 012 2v10M2 21h20M8 7h4M8 11h4M8 15h4" />
    </Svg>
);

export const CheckIcon = (p) => (
    <Svg {...p}>
        <path d="M5 13l4 4L19 7" />
    </Svg>
);

export const XIcon = (p) => (
    <Svg {...p}>
        <path d="M18 6L6 18M6 6l12 12" />
    </Svg>
);

export const ClockIcon = (p) => (
    <Svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
    </Svg>
);

export const EditIcon = (p) => (
    <Svg {...p}>
        <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
    </Svg>
);

export const EyeIcon = (p) => (
    <Svg {...p}>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
    </Svg>
);

export const EyeOffIcon = (p) => (
    <Svg {...p}>
        <path d="M3 3l18 18M10.6 5.1A9.7 9.7 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 4M6.5 6.5C3.8 8.3 2 12 2 12s4 7 10 7a9.6 9.6 0 004.5-1.1M9.9 9.9a3 3 0 004.2 4.2" />
    </Svg>
);

export const IdCardIcon = (p) => (
    <Svg {...p}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="11" r="2" />
        <path d="M6 16c.5-1.5 1.7-2 3-2s2.5.5 3 2M14 10h4M14 14h3" />
    </Svg>
);

// CHANGED (NEW ICONS): used by the collapsible sidebar, delete buttons and the profile page
export const SidebarIcon = (p) => (
    <Svg {...p}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16" />
    </Svg>
);

export const ChevronLeftIcon = (p) => (
    <Svg {...p}>
        <path d="M15 5l-7 7 7 7" />
    </Svg>
);

export const TrashIcon = (p) => (
    <Svg {...p}>
        <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M10 11v6M14 11v6" />
    </Svg>
);

export const ShieldIcon = (p) => (
    <Svg {...p}>
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
        <path d="M9 12l2 2 4-4" />
    </Svg>
);

export const AlertIcon = (p) => (
    <Svg {...p}>
        <path d="M12 3l10 18H2L12 3z" />
        <path d="M12 10v4M12 17.5v.01" />
    </Svg>
);