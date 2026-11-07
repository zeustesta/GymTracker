import AlumnoVer from "../_components/AlumnoVer";

export default async function AlumnoPage({params} : {params: Promise<{id: string}>}) {
  const { id } = await params;
  
  return (
    <AlumnoVer id={Number(id)} />
  )
}