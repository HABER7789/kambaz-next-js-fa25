
"use client";

import { ReactNode, Suspense } from "react";
import { Provider } from "react-redux";
import store from "./store";
import KambazNavigation from "./Navigation";
import "./styles.css";

export default function KambazLayout({
    children,
}: Readonly<{ children: ReactNode }>) {
    return (
        <Provider store={store}>
            <div id="wd-kambaz">
                <div className="d-flex">
                    <div>
                        <Suspense fallback={null}>
                            <KambazNavigation />
                        </Suspense>
                    </div>
                    <div className="wd-main-content-offset p-3 flex-fill">
                        {children}
                    </div>
                </div>
            </div>
        </Provider>
    );
}
