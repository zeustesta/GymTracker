import { PagoVer } from "../_components/PagoVer";

export default async function PagoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <PagoVer id={Number(id)} />;
}
