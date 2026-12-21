"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "../auth";

export const getSession = async() =>{

    const session = await auth.api.getSession({
        headers: await headers()
    })
    return session;
}

export const requireRole = async(role) =>{
    const session = await getSession();
    if(!session || session?.user.role !== role){
        redirect('/unauthorized');
    }
}

export const getToken = async()=>{
    const session = await getSession();
    if(!session || !session.session?.token){
        redirect('/unauthorized');
    }
    return session.session.token;
}

export const authFetch = async(api) =>{
    const token = await getToken();
    const res = await fetch(api, {
        headers: {
            authorization: `Bearer ${token}`
        }
    })
    return res;
}