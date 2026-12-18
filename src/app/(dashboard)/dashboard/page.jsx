import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

const page = async() => {

    const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/signin");
  }

  if (session.user.role === "admin") {
    redirect("/dashboard/admin");
  }else{
    redirect("/dashboard/customer");
  }

    return (
        <div>
            
        </div>
    );
};

export default page;