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

        whiteIconWhenIdle?: boolean;
    };

    const Item = ({ href, id, label, Icon, whiteIconWhenIdle }: ItemProps) => {
        const active = isActive(href);

        const itemCls =
            "border-0 text-center " +
            (active ? "bg-white border-start border-3 border-dark" : "bg-black");

        const linkCls =
            "text-decoration-none d-inline-block w-100 " +
            (active ? "text-danger" : "text-white");


        const iconIdle = whiteIconWhenIdle ? "text-white" : "text-danger";
        const iconCls = "fs-1 " + (active ? "text-danger" : iconIdle);

        return (
            <ListGroupItem className={itemCls}>
                <Link
                    href={href}
                    id={id}
                    className={linkCls}
                    aria-current={active ? "page" : undefined}
                >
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
            className="rounded-0 position-fixed bottom-0 top-0 d-none d-md-block bg-black z-2"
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
                whiteIconWhenIdle
            />
            <br />
            <Item
                href="/Dashboard"
                id="wd-dashboard-link"
                label="Dashboard"
                Icon={AiOutlineDashboard}
            />
            <br />
            <Item
                href="/Courses/1234"
                id="wd-course-link"
                label="Courses"
                Icon={LiaBookSolid}
            />
            <br />
            <Item
                href="/Calendar"
                id="wd-calendar-link"
                label="Calendar"
                Icon={BsCalendar3}
            />
            <br />
            <Item href="/Inbox" id="wd-inbox-link" label="Inbox" Icon={BsFillInboxFill} />
            <br />
            <Item href="/Labs" id="wd-labs-link" label="Labs" Icon={FaFlask} />
        </ListGroup>
    );
}
