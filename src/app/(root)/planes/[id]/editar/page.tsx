import { PlanForm } from "../../_components/PlanForm";

export default async function PlanEditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <PlanForm id={Number(id)} />;
}
