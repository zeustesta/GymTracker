import { UsuarioForm } from "../../_components/UsuarioForm";

export default async function UsuarioEditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UsuarioForm id={id} />;
}
