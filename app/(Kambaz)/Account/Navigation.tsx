"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppSelector } from "../hooks"; // ← one level up from Account to (Kambaz)

export default function AccountNavigation() {
    const pathname = usePathname();

    
    const currentUser = useAppSelector((s) => s.account.currentUser);

    // mount gate to avoid SSR/CSR mismatch
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const items =
        mounted && currentUser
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
