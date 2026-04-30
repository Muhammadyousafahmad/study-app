import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    const token = request.cookies.get('access_token')?.value;
    const { pathname } = request.nextUrl;

    // 1. Define routes that don't need authentication
    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
    const isPublicPage = pathname === '/';

    // 2. If no token and trying to access protected route
    if (!token && !isAuthPage && !isPublicPage) {
        const loginUrl = new URL('/login', request.url);
        // Store the attempted URL to redirect back after login
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // 3. If logged in, prevent access to login/register pages
    if (token && isAuthPage) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    // Match all routes except static files, icon files, and api routes
    matcher: ['/((?!api|_next/static|_next/image|images|favicon.ico).*)'],
};