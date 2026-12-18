import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BodyWorkoutExplorer } from "@/components/workout/BodyWorkoutExplorer";
import { isPart, partCards } from "@/components/workout/data";
import { BODY_PARTS, getBodyPart } from "@/content/exercises";

export const dynamicParams = false;
export function generateStaticParams() {
  return BODY_PARTS.map((p) => ({ group: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ group: string }> }): Promise<Metadata> {
  const p = getBodyPart((await params).group);
  if (!p) return {};
  return {
    title: `${p.name} Exercises — 3D Workout Guide`,
    description: `10 ${p.name.toLowerCase()} exercises with interactive 3D demonstrations, correct technique, sets, reps and common mistakes. ${p.summary}`,
    alternates: { canonical: `/body-workout/${p.id}` },
  };
}

export default async function GroupPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  if (!isPart(group)) notFound();
  return <BodyWorkoutExplorer parts={partCards()} initial={group} />;
}
