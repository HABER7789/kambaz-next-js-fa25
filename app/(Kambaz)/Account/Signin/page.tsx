"use client";

import Link from "next/link";
import { redirect } from "next/navigation";
import { useState } from "react";
import { FormControl, Button } from "react-bootstrap";
import { setCurrentUser } from "../reducer";
import * as db from "../../Database";
import { useAppDispatch } from "../../hooks";

// credentials for the form
interface Credentials {
    username: string;
    password: string;
}

// shape based on your users.json
interface User {
    _id: string;
    username: string;
    password: string;
    firstName: string;
    lastName: string;
    loginId: string;
    section: string;
    role: "STUDENT" | "FACULTY" | "TA";
    lastActivity: string;
    totalActivity: string;
    // add/remove fields if your reducer expects a different shape
}

export default function Signin() {
    const [credentials, setCredentials] = useState<Credentials>({
        username: "",
        password: "",
    });

    const dispatch = useAppDispatch();

    const signin = () => {
        // find a matching user
        const users = (db as { users: User[] }).users;
        const user = users.find(
            (u) =>
                u.username === credentials.username &&
                u.password === credentials.password
        );

        if (!user) return; // ignore invalid login

        // Save user to Redux state
        dispatch(setCurrentUser(user));

        // Navigate to Dashboard
        redirect("/Dashboard");
    };

    return (
        <div id="wd-signin-screen" className="p-3" style={{ maxWidth: 360 }}>
            <h3 className="mb-3">Sign In</h3>

            <FormControl
                className="mb-2"
                placeholder="username"
                id="wd-username"
                value={credentials.username}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCredentials({ ...credentials, username: e.target.value })
                }
            />

            <FormControl
                className="mb-3"
                placeholder="password"
                type="password"
                id="wd-password"
                value={credentials.password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setCredentials({ ...credentials, password: e.target.value })
                }
            />

            <Button
                id="wd-signin-btn"
                className="w-100 mb-2"
                onClick={signin}
                variant="primary"
            >
                Sign In
            </Button>

            <Link href="/Account/Signup" id="wd-signup-link">
                Sign Up
            </Link>
        </div>
    );
}
