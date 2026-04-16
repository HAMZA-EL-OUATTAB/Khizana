import { auth } from '@/lib/auth';

export const middleware = auth((req) => {
  // If user is not authenticated and trying to access protected routes
  if (!req.auth && req.nextUrl.pathname !== '/login' && !req.nextUrl.pathname.startsWith('/api/auth')) {
    const newUrl = new URL('/login', req.nextUrl.origin);
    return Response.redirect(newUrl);
  }

  // If user is authenticated and trying to access login page, redirect to home
  if (req.auth && req.nextUrl.pathname === '/login') {
    const newUrl = new URL('/', req.nextUrl.origin);
    return Response.redirect(newUrl);
  }
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
