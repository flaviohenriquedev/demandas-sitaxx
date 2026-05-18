import {redirect} from "next/navigation";
import {Suspense} from "react";
import {LoginBrandPanel} from "@/components/auth/login-brand-panel";
import {LoginForm} from "@/components/auth/login-form";
import {ThemeToggle} from "@/components/layout/theme-toggle";
import {getSession} from "@/lib/auth/session";

export default async function LoginPage() {
    const session = await getSession();

    if (session?.user && session.error !== "RefreshTokenExpired") {
        redirect("/");
    }

    return (
        <div className="login-page min-h-screen flex">
            <LoginBrandPanel/>

            <div className="flex flex-1 flex-col bg-base-200">
                <div className="flex justify-end p-4 sm:p-6">
                    <ThemeToggle/>
                </div>

                <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
                    <Suspense
                        fallback={
                            <div className="skeleton h-[480px] w-full max-w-[420px] rounded-2xl"/>
                        }
                    >
                        <LoginForm/>
                    </Suspense>
                </div>
            </div>
        </div>
    );
}
