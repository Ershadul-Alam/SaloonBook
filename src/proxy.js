import { NextResponse } from 'next/server'
import { headers } from "next/headers";
import { auth } from '@/lib/auth';

// This function can be marked `async` if using `await` inside
export async function proxy(request) {
  const session = await auth.api.getSession({
        headers: await headers()
    })
    
    const user = session?.user
    if(!user){
        return NextResponse.redirect(new URL('/signup', request.url))
    }
}

export const config = {
  matcher: ['/browseServices/:id', '/dashboard' ],
}