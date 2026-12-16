import { AuthCard } from "@/components/ui/AuthCard";
import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Register" };
export const dynamic = "force-dynamic";

export default function RegisterPage() {
  if (process.env.ALLOW_REGISTRATION === "false") {
    return (
      <AuthCard title="Registration closed" subtitle="Accounts are created by Lexicon staff.">
        <p className="text-sm text-slate-600">Please contact Lexicon to get your login details.</p>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Create your account" subtitle="Free access to Lexicon IELTS mock tests.">
      <RegisterForm />
    </AuthCard>
  );
}
