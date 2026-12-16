import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { ProfileForms } from "./ProfileForms";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="max-w-2xl">
      <PageHeader title="Profile" subtitle="Your details and password." />
      <ProfileForms name={user.name} email={user.email} phone={user.phone ?? ""} />
    </div>
  );
}
