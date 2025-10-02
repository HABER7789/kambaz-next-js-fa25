"use client";

import { Table } from "react-bootstrap";
import { FaUserCircle } from "react-icons/fa";

export default function PeopleTable() {
    return (
        <div id="wd-people-table">
            <Table striped>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Login ID</th>
                        <th>Section</th>
                        <th>Role</th>
                        <th>Last Activity</th>
                        <th>Total Activity</th>
                    </tr>
                </thead>
                <tbody>
                    {/* Existing rows */}
                    <tr>
                        <td className="wd-full-name text-nowrap">
                            <FaUserCircle className="me-2 fs-1 text-secondary" />
                            <span className="wd-first-name">Yuji</span>{" "}
                            <span className="wd-last-name">Itadori</span>
                        </td>
                        <td className="wd-login-id">001234561Y</td>
                        <td className="wd-section">S101</td>
                        <td className="wd-role">STUDENT</td>
                        <td className="wd-last-activity">2020-10-01</td>
                        <td className="wd-total-activity">10:21:32</td>
                    </tr>

                    <tr>
                        <td className="wd-full-name text-nowrap">
                            <FaUserCircle className="me-2 fs-1 text-secondary" />
                            <span className="wd-first-name">Satoru</span>{" "}
                            <span className="wd-last-name">Gojo</span>
                        </td>
                        <td className="wd-login-id">001234562G</td>
                        <td className="wd-section">S101</td>
                        <td className="wd-role">TA</td>
                        <td className="wd-last-activity">2020-10-02</td>
                        <td className="wd-total-activity">12:05:17</td>
                    </tr>

                    <tr>
                        <td className="wd-full-name text-nowrap">
                            <FaUserCircle className="me-2 fs-1 text-secondary" />
                            <span className="wd-first-name">Megumi</span>{" "}
                            <span className="wd-last-name">Fushiguro</span>
                        </td>
                        <td className="wd-login-id">001234563M</td>
                        <td className="wd-section">S101</td>
                        <td className="wd-role">STUDENT</td>
                        <td className="wd-last-activity">2020-10-05</td>
                        <td className="wd-total-activity">08:44:02</td>
                    </tr>

                    {/* Added rows */}
                    <tr>
                        <td className="wd-full-name text-nowrap">
                            <FaUserCircle className="me-2 fs-1 text-secondary" />
                            <span className="wd-first-name">Nobara</span>{" "}
                            <span className="wd-last-name">Kugisaki</span>
                        </td>
                        <td className="wd-login-id">001234564N</td>
                        <td className="wd-section">S101</td>
                        <td className="wd-role">STUDENT</td>
                        <td className="wd-last-activity">2020-10-06</td>
                        <td className="wd-total-activity">07:12:40</td>
                    </tr>

                    <tr>
                        <td className="wd-full-name text-nowrap">
                            <FaUserCircle className="me-2 fs-1 text-secondary" />
                            <span className="wd-first-name">Panda</span>{" "}
                            <span className="wd-last-name"></span>
                        </td>
                        <td className="wd-login-id">001234565P</td>
                        <td className="wd-section">S101</td>
                        <td className="wd-role">STUDENT</td>
                        <td className="wd-last-activity">2020-10-07</td>
                        <td className="wd-total-activity">05:33:11</td>
                    </tr>

                    <tr>
                        <td className="wd-full-name text-nowrap">
                            <FaUserCircle className="me-2 fs-1 text-secondary" />
                            <span className="wd-first-name">Yuta</span>{" "}
                            <span className="wd-last-name">Okkotsu</span>
                        </td>
                        <td className="wd-login-id">001234566Y</td>
                        <td className="wd-section">S101</td>
                        <td className="wd-role">STUDENT</td>
                        <td className="wd-last-activity">2020-10-08</td>
                        <td className="wd-total-activity">09:27:03</td>
                    </tr>
                </tbody>
            </Table>
        </div>
    );
}
