"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { redirect } from "next/dist/client/components/navigation";
import { Button, FormControl } from "react-bootstrap";
import { setCurrentUser } from "../reducer";
import type { RootState } from "../../store";

type User = {
    _id?: string;
    username?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    dob?: string;
    email?: string;
    role?: string;
} | null;

export default function Profile() {
    const dispatch = useDispatch();
    const currentUser = useSelector((s: RootState) => s.accountReducer.currentUser) as User;
    const [profile, setProfile] = useState<User>(null);

    const fetchProfile = () => {
        if (!currentUser) {
            redirect("/Account/Signin");
            return;
        }
        setProfile(currentUser);
    };

    const signout = () => {
        dispatch(setCurrentUser(null));
        redirect("/Account/Signin");
    };

    useEffect(() => {
        fetchProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div id="wd-profile-screen" className="p-3" style={{ maxWidth: 420 }}>
            <h3 className="mb-3">Profile</h3>

            {profile && (
                <div>
                    <FormControl
                        id="wd-username"
                        className="mb-2"
                        defaultValue={profile.username}
                        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    />
                    <FormControl
                        id="wd-password"
                        className="mb-2"
                        defaultValue={profile.password}
                        onChange={(e) => setProfile({ ...profile, password: e.target.value })}
                    />
                    <FormControl
                        id="wd-firstname"
                        className="mb-2"
                        defaultValue={profile.firstName}
                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    />
                    <FormControl
                        id="wd-lastname"
                        className="mb-2"
                        defaultValue={profile.lastName}
                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    />
                    <FormControl
                        id="wd-dob"
                        className="mb-2"
                        type="date"
                        defaultValue={profile.dob}
                        onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
                    />
                    <FormControl
                        id="wd-email"
                        className="mb-2"
                        defaultValue={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />

                    <select
                        id="wd-role"
                        className="form-control mb-3"
                        defaultValue={profile.role || "STUDENT"}
                        onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                    >
                        <option value="ADMIN">Admin</option>
                        <option value="FACULTY">Faculty</option>
                        <option value="TA">TA</option>
                        <option value="STUDENT">Student</option>
                    </select>

                    <Button onClick={signout} className="w-100 mb-2" id="wd-signout-btn" variant="danger">
                        Sign out
                    </Button>
                </div>
            )}
        </div>
    );
}
