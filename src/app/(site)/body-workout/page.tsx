import type { Metadata } from "next";
import { BodyWorkoutExplorer } from "@/components/workout/BodyWorkoutExplorer";
import { partCards } from "@/components/workout/data";

export const metadata: Metadata = {
  title: "Body Workout — 3D Exercise Library",
  description: "Train every muscle and master every movement: 14 muscle groups plus Yoga and Marathon, 10 exercises each, with interactive 3D demonstrations, step-by-step technique and common mistakes.",
  alternates: { canonical: "/body-workout" },
};

export default function BodyWorkoutPage() {
  return <BodyWorkoutExplorer parts={partCards()} initial="chest" />;
}
