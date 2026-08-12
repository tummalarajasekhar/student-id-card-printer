import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Role } from "@/lib/types";

export default async function HomePage() {
  const session = await auth();
  if (!session) redirect("/auth/login");
  
  if (session.user.role === Role.ADMIN) {
    redirect("/admin");
  } else {
    redirect("/staff");
  }
}