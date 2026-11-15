import { EjercicioVer } from "../_components/EjercicioVer";

export default async function EjercicioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <EjercicioVer id={Number(id)} />;
}
