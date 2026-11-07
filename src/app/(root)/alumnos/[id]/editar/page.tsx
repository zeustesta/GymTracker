import { AlumnoForm } from "../../_components/AlumnoForm";

export default async function AlumnoEditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <AlumnoForm id={Number(id)} />;
}
