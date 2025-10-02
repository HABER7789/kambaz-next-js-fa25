"use client";

import { ListGroup, ListGroupItem } from "react-bootstrap";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AiOutlineDashboard } from "react-icons/ai";
import { BsPersonCircle, BsFillInboxFill, BsCalendar3 } from "react-icons/bs";
import { LiaBookSolid } from "react-icons/lia";
import { FaFlask } from "react-icons/fa6";

export default function KambazNavigation() {
    const pathname = usePathname();

    const isActive = (href: string) =>
        pathname === href || pathname.startsWith(href + "/");

    type ItemProps = {
        href: string;
        id: string;
        label: string;
        Icon: React.ComponentType<{ className?: string }>;
        variant?: "account" | "dashboard" | "default";
    };

    const Item = ({ href, id, label, Icon, variant = "default" }: ItemProps) => {
        // --- Special rules for Account ---
        if (variant === "account") {
            return (
                <ListGroupItem className="bg-black border-0 text-center">
                    <Link href={href} id={id} className="text-white text-decoration-none d-inline-block w-100">
                        <Icon className="fs-1 text-white" />
                        <br />
                        <span className="fs-6">{label}</span>
                    </Link>
                </ListGroupItem>
            );
        }

        
        if (variant === "dashboard") {
            return (
                <ListGroupItem className="bg-white border-start border-0 border-dark text-center">
                    <Link href={href} id={id} className="text-danger text-decoration-none d-inline-block w-100">
                        <Icon className="fs-1 text-danger" />
                        <br />
                        <span className="fs-6">{label}</span>
                    </Link>
                </ListGroupItem>
            );
        }

        // --- Default items use "active" logic ---
        const active = isActive(href);
        const itemCls =
            "border-0 text-center " +
            (active ? "bg-white border-start border-3 border-dark" : "bg-black");

        const linkCls =
            "text-decoration-none d-inline-block w-100 " +
            (active ? "text-danger" : "text-white");

        const iconCls = "fs-1 " + (active ? "text-danger" : "text-danger");

        return (
            <ListGroupItem className={itemCls}>
                <Link href={href} id={id} className={linkCls}>
                    <Icon className={iconCls} />
                    <br />
                    <span className="fs-6">{label}</span>
                </Link>
            </ListGroupItem>
        );
    };

    return (
        <ListGroup
            id="wd-kambaz-navigation"
            className="rounded-0 position-fixed bottom-0 top-0 bg-black z-2"
            style={{ width: 115 }}
        >
            {/* NEU logo */}
            <ListGroupItem
                className="bg-black border-0 text-center"
                as="a"
                target="_blank"
                href="https://www.northeastern.edu/"
                id="wd-neu-link"
            >
                <img src="/images/neu.png" width="75" alt="Northeastern University" />
            </ListGroupItem>
            <br />

            <Item
                href="/Account"
                id="wd-account-link"
                label="Account"
                Icon={BsPersonCircle}
                variant="account"
            />
            <br />
            <Item
                href="/Dashboard"
                id="wd-dashboard-link"
                label="Dashboard"
                Icon={AiOutlineDashboard}
                variant="dashboard"
            />
            <br />
            <Item
                href="/Courses/1234"
                id="wd-course-link"
                label="Courses"
                Icon={LiaBookSolid}
                variant="default"
            />
            <br />
            <Item
                href="/Calendar"
                id="wd-calendar-link"
                label="Calendar"
                Icon={BsCalendar3}
                variant="default"
            />
            <br />
            <Item
                href="/Inbox"
                id="wd-inbox-link"
                label="Inbox"
                Icon={BsFillInboxFill}
                variant="default"
            />
            <br />
            <Item
                href="/Labs"
                id="wd-labs-link"
                label="Labs"
                Icon={FaFlask}
                variant="default"
            />
        </ListGroup>
    );
}
