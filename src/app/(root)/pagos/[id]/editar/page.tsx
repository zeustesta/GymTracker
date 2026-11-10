import { PagoForm } from "../../_components/PagoForm";

export default async function PagoEditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <PagoForm id={Number(id)} />;
}
