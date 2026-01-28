import { ReactNode } from 'react';
import { ImageWithFallback } from '@/lib/ui/image-with-fallback';

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 md:p-10 w-full max-w-md">
                <div className="text-center mb-8">
                    <ImageWithFallback
                        src="/logo.png"
                        alt="SBS Logo"
                        className="h-auto w-48 mx-auto"
                    />
                </div>
                {children}
            </div>
        </div>
    );
}
