import { LogVer } from "../_components/LogVer";

export default async function LogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <LogVer id={Number(id)} />;
}
