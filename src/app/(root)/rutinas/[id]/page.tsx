import { RutinaVer } from "../_components/RutinaVer";

export default async function RutinaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <RutinaVer id={Number(id)} />;
}
