import { Suspense } from "react";
import { ResetPasswordPage } from "../ResetPassword/ResetPasswordPage";

export default function Page() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        }>
            <ResetPasswordPage />
        </Suspense>
    );
}
