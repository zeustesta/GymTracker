import { RutinaForm } from "../../_components/RutinaForm";

export default async function RutinaEditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <RutinaForm id={Number(id)} />;
}
