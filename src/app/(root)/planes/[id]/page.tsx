import { PlanVer } from "../_components/PlanVer";

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <PlanVer id={Number(id)} />;
}
