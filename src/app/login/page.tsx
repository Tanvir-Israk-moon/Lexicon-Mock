import { AuthCard } from "@/components/ui/AuthCard";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthCard title="Welcome back" subtitle="Log in to continue your IELTS practice.">
      <LoginForm next={next} />
    </AuthCard>
  );
}
