import { TrainerEditor } from "@/components/admin/Editors";
import { PageHeader } from "@/components/dashboard/ui";
import { getTrainer } from "@/lib/data";

export default async function AdminTrainer() {
  const trainer = await getTrainer();
  return (
    <>
      <PageHeader title="Trainer profile" subtitle="Shown on the homepage and About page. List only real, verifiable credentials." />
      <div className="border border-white/10 bg-coal p-6"><TrainerEditor trainer={trainer} /></div>
    </>
  );
}
