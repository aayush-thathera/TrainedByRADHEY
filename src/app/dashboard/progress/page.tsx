import { DeleteButton, ProgressForm } from "@/components/dashboard/MemberForms";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { Card, PageHeader, Table } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getProgress } from "@/lib/member";

export default async function ProgressPage() {
  const user = await requireUser("/dashboard/progress");
  const entries = await getProgress(user._id);
  const series = (k: "weightKg" | "bodyFatPct" | "waistCm") => entries.filter((e) => e[k] !== null).map((e) => ({ date: e.date, value: e[k] as number }));
  return (
    <>
      <PageHeader title="Progress tracking" subtitle="Measurements are private to you and your coach." />
      <Card title="Log measurements" className="mb-6"><ProgressForm /></Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><ProgressChart points={series("weightKg")} unit="kg" label="Body weight" /></Card>
        <Card><ProgressChart points={series("waistCm")} unit="cm" label="Waist" /></Card>
      </div>
      <h2 className="mt-10 mb-4 font-display text-2xl font-extrabold uppercase">All entries</h2>
      <Table head={["Date", "Weight", "Body fat", "Waist", "Notes", ""]} empty={!entries.length}>
        {[...entries].reverse().map((e) => (
          <tr key={e._id}>
            <td className="whitespace-nowrap">{formatDate(e.date)}</td>
            <td>{e.weightKg ?? "—"}{e.weightKg !== null && " kg"}</td>
            <td>{e.bodyFatPct ?? "—"}{e.bodyFatPct !== null && " %"}</td>
            <td>{e.waistCm ?? "—"}{e.waistCm !== null && " cm"}</td>
            <td className="text-mute">{e.notes || "—"}</td>
            <td className="text-right"><DeleteButton url={`/api/me/progress/${e._id}`} /></td>
          </tr>
        ))}
      </Table>
      <p className="mt-4 text-xs text-mute">Progress varies between individuals. Measurements are for tracking only and are not medical assessments.</p>
    </>
  );
}
