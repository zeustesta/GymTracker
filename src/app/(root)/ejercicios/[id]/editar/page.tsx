import { EjercicioForm } from "../../_components/EjercicioForm";

export default async function EjercicioEditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <EjercicioForm id={Number(id)} />;
}
