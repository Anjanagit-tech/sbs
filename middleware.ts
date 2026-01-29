import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Only apply to /api/v1 routes
    if (request.nextUrl.pathname.startsWith('/api/v1')) {
        // Get the path after /api/v1
        const path = request.nextUrl.pathname.replace('/api/v1', '');
        const searchParams = request.nextUrl.search;

        // Backend requires trailing slash for these specific endpoints
        let targetPath = path;
        if (path === '/users' || path === '/projects') {
            targetPath = path + '/';
        }

        // Construct the target URL
        const targetUrl = `https://sbsdev-api.tricta.com/api/v1${targetPath}${searchParams}`;

        const requestHeaders = new Headers(request.headers);

        // Force HTTPS protocol and set host
        requestHeaders.set('x-forwarded-proto', 'https');
        requestHeaders.set('x-forwarded-host', 'sbsdev-api.tricta.com');
        requestHeaders.set('host', 'sbsdev-api.tricta.com');

        // Rewrite the request to the external API
        return NextResponse.rewrite(new URL(targetUrl), {
            request: {
                headers: requestHeaders,
            },
        });
    }
}

export const config = {
    matcher: '/api/v1/:path*',
};
