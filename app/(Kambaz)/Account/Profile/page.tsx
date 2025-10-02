"use client";

export default function Profile() {
    return (
        <div id="wd-profile-screen" className="p-3" style={{ maxWidth: 420 }}>
            <h3 className="mb-3">Profile</h3>

            <input id="wd-profile-first" placeholder="first name" defaultValue="Dhairya"
                className="form-control mb-2" />
            <input id="wd-profile-last" placeholder="last name" defaultValue="Patel"
                className="form-control mb-2" />
            <input id="wd-profile-id" placeholder="514" defaultValue="514"
                className="form-control mb-2" />
            <input id="wd-profile-dob" type="date" className="form-control mb-2" />
            <input id="wd-profile-email" placeholder="patel.dhairya@northeastern.edu" defaultValue="patel.dhairya@northeastern.edu"
                className="form-control mb-2" />
            <select id="wd-profile-role" className="form-control mb-3" defaultValue="User">
                <option>User</option>
                <option>TA</option>
                <option>Faculty</option>
            </select>

            <button id="wd-signout-btn" className="btn btn-danger w-100">Signout</button>
        </div>
    );
}
