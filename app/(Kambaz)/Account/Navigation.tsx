"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

export default function AccountNavigation() {
    const pathname = usePathname();
    const currentUser = useSelector((s: RootState) => s.accountReducer.currentUser);

    // Mount gate to avoid SSR/CSR mismatch
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // During SSR and the very first client render, show a stable set of links (Signin/Signup).
    // After mount, switch based on currentUser.
    const items = mounted && currentUser
        ? [{ id: "wd-account-profile-link", label: "Profile", href: "/Account/Profile" }]
        : [
            { id: "wd-account-signin-link", label: "Signin", href: "/Account/Signin" },
            { id: "wd-account-signup-link", label: "Signup", href: "/Account/Signup" },
        ];

    return (
        <div id="wd-account-navigation" className="wd list-group fs-5 rounded-0">
            {items.map((it) => {
                const active = pathname.startsWith(it.href);
                return (
                    <Link
                        key={it.id}
                        id={it.id}
                        href={it.href}
                        className={`list-group-item border-0 ${active ? "active" : "text-danger"}`}
                    >
                        {it.label}
                    </Link>
                );
            })}
        </div>
    );
}
