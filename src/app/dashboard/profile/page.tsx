import { PasswordForm, ProfileForm } from "@/components/dashboard/MemberForms";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export default async function ProfilePage() {
  const user = await requireUser("/dashboard/profile");
  return (
    <>
      <PageHeader title="Profile" subtitle={`${user.email} · member since ${formatDate(user.createdAt)}`} />
      <div className="space-y-6">
        <Card title="Your details"><ProfileForm initial={{ name: user.name, phone: user.phone, age: user.age, goals: user.goals }} /></Card>
        <Card title="Password"><PasswordForm /></Card>
      </div>
    </>
  );
}
