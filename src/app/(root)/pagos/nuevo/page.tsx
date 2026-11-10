import { PagoForm } from "../_components/PagoForm";

export default async function PagoNuevoPage({ searchParams }: { searchParams: Promise<{ alumnoId?: string }> }) {
  const { alumnoId } = await searchParams;
  const id = Number(alumnoId);

  return <PagoForm alumnoId={Number.isInteger(id) && id > 0 ? id : undefined} />;
}
