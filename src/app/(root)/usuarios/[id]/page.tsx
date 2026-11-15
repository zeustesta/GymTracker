import { UsuarioVer } from "../_components/UsuarioVer";

export default async function UsuarioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <UsuarioVer id={id} />;
}
