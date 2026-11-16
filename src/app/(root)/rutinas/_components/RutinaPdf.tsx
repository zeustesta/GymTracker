// PDF de la rutina para el alumno. Se genera en el navegador con @react-pdf/renderer.
// La libreria es pesada: este modulo se carga recien al exportar (ver useExportarRutinaPdf).

import { formatFecha } from "@/lib/formato";
import { BLOQUES_RUTINA, DIAS_SEMANA, type BloqueRutina, type RutinaBloqueDTO, type RutinaDiaDTO, type RutinaSemanaDTO } from "@/types/Rutina";
import { Document, Image, Link, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { etiquetarSuperseries } from "./rutinaFormValues";

export interface RutinaPdfDatos {
  nombre: string;
  /** "Apellido, Nombre". */
  alumno: string;
  objetivo: string | null;
  /** "YYYY-MM-DD". */
  fechaInicio: string;
  semanas: RutinaSemanaDTO[];
}

// JPEG y no PNG: el PDF incrusta el JPEG tal cual, mientras que el PNG lo decodifica en un
// worker `blob:` que la CSP bloquea (ver next.config.ts).
const LOGO = '/logo-aptitud-total.jpg';

// Celeste del logo.
const MARCA = '#14B8CC';
const MARCA_OSCURO = '#0E7F8E';
const TEXTO = '#1F2937';
const TEXTO_SUAVE = '#6B7280';
const BORDE = '#E5E7EB';
const FONDO_SUAVE = '#F3F4F6';

/** Los mismos colores que los bloques en pantalla (yellow, blue y grape de Mantine). */
const COLOR_BLOQUE_PDF: Record<BloqueRutina, { fuerte: string; suave: string }> = {
  ACTIVACION: { fuerte: '#F08C00', suave: '#FFF9DB' },
  TRACCION: { fuerte: '#1C7ED6', suave: '#E7F5FF' },
  EMPUJE: { fuerte: '#AE3EC9', suave: '#F8F0FC' },
};

const ANCHO = { codigo: 30, series: 42, reps: 70, carga: 70, video: 44 };

const s = StyleSheet.create({
  pagina: { paddingTop: 32, paddingBottom: 48, paddingHorizontal: 32, fontFamily: 'Helvetica', fontSize: 9, color: TEXTO },

  encabezado: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: MARCA, marginBottom: 14 },
  logo: { width: 64, height: 64 },
  titulo: { fontFamily: 'Helvetica-Bold', fontSize: 18, color: TEXTO },
  alumno: { fontSize: 11, color: MARCA_OSCURO, fontFamily: 'Helvetica-Bold', marginTop: 2 },
  datos: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 6 },
  dato: { fontSize: 9, color: TEXTO_SUAVE },
  datoValor: { color: TEXTO },

  semana: { backgroundColor: MARCA, color: '#FFFFFF', fontFamily: 'Helvetica-Bold', fontSize: 12, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 4, marginBottom: 10 },
  semanaVacia: { color: TEXTO_SUAVE, marginBottom: 10 },

  dia: { marginBottom: 12 },
  diaTitulo: { fontFamily: 'Helvetica-Bold', fontSize: 11, color: MARCA_OSCURO, borderBottomWidth: 1, borderBottomColor: BORDE, paddingBottom: 3, marginBottom: 6 },
  diaNotas: { backgroundColor: FONDO_SUAVE, padding: 6, borderRadius: 3, marginTop: 2 },
  diaNotasEtiqueta: { fontFamily: 'Helvetica-Bold', fontSize: 8, color: TEXTO_SUAVE, marginBottom: 2 },

  bloque: { marginBottom: 8, borderWidth: 1, borderColor: BORDE, borderRadius: 3 },
  bloqueTitulo: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: BORDE },
  bloqueNombre: { fontFamily: 'Helvetica-Bold', fontSize: 9 },
  bloqueDetalle: { fontSize: 8, color: TEXTO_SUAVE },

  fila: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 4, paddingHorizontal: 6, borderTopWidth: 1, borderTopColor: BORDE },
  cabecera: { flexDirection: 'row', paddingVertical: 3, paddingHorizontal: 6, backgroundColor: FONDO_SUAVE },
  cabeceraTexto: { fontFamily: 'Helvetica-Bold', fontSize: 7, color: TEXTO_SUAVE },
  codigo: { width: ANCHO.codigo, fontFamily: 'Helvetica-Bold' },
  ejercicio: { flex: 1, paddingRight: 6 },
  ejercicioNombre: { fontFamily: 'Helvetica-Bold' },
  ejercicioNotas: { fontSize: 8, color: TEXTO_SUAVE, marginTop: 1 },
  serieTipo: { fontSize: 7, color: TEXTO_SUAVE, marginTop: 1 },
  series: { width: ANCHO.series, textAlign: 'center' },
  reps: { width: ANCHO.reps, textAlign: 'center' },
  carga: { width: ANCHO.carga, textAlign: 'center' },
  video: { width: ANCHO.video, textAlign: 'center', color: MARCA_OSCURO, textDecoration: 'underline' },

  pie: { position: 'absolute', bottom: 20, left: 32, right: 32, flexDirection: 'row', justifyContent: 'space-between', fontSize: 8, color: TEXTO_SUAVE },
});

const nombreDia = (dia: RutinaDiaDTO['dia']) => DIAS_SEMANA.find((d) => d.value === dia)?.label ?? dia;

const tieneContenido = (dia: RutinaDiaDTO) => !!dia.notas || dia.bloques.some((bloque) => bloque.ejercicios.length > 0);

function tipoSerie(cantidad: number): string {
  if (cantidad === 2) return 'Superserie';
  if (cantidad === 3) return 'Triserie';
  return 'Circuito';
}

function Bloque({ bloque }: { bloque: RutinaBloqueDTO }) {
  const config = BLOQUES_RUTINA.find((b) => b.value === bloque.bloque);
  const color = COLOR_BLOQUE_PDF[bloque.bloque];
  const etiquetas = etiquetarSuperseries(bloque.ejercicios);

  const fila = (ejercicio: RutinaBloqueDTO['ejercicios'][number], indice: number) => {
    const etiqueta = etiquetas[indice];
    return (
      <View
        key={indice}
        wrap={false}
        style={[s.fila, etiqueta ? { borderLeftWidth: 3, borderLeftColor: color.fuerte, backgroundColor: color.suave } : {}]}
      >
        <Text style={[s.codigo, { color: etiqueta ? color.fuerte : TEXTO_SUAVE }]}>
          {etiqueta ? `${etiqueta.letra}${etiqueta.posicion}` : indice + 1}
        </Text>
        <View style={s.ejercicio}>
          <Text style={s.ejercicioNombre}>{ejercicio.ejercicioNombre}</Text>
          {etiqueta?.posicion === 1 ? (
            <Text style={s.serieTipo}>{tipoSerie(etiqueta.cantidad)} {etiqueta.letra}: sin descanso entre ejercicios</Text>
          ) : null}
          {ejercicio.notas ? <Text style={s.ejercicioNotas}>{ejercicio.notas}</Text> : null}
        </View>
        <Text style={s.series}>{ejercicio.series ?? '—'}</Text>
        <Text style={s.reps}>{ejercicio.repeticiones || '—'}</Text>
        <Text style={s.carga}>{ejercicio.carga || '—'}</Text>
        {ejercicio.videoUrl ? (
          <Link src={ejercicio.videoUrl} style={s.video}>Ver</Link>
        ) : (
          <Text style={[s.video, { color: TEXTO_SUAVE, textDecoration: 'none' }]}>—</Text>
        )}
      </View>
    );
  };

  return (
    <View style={s.bloque}>
      {/* Titulo, encabezados y primer ejercicio no se separan: asi el titulo nunca queda
          solo al final de una pagina. */}
      <View wrap={false}>
        <View style={[s.bloqueTitulo, { backgroundColor: color.suave }]}>
          <Text style={[s.bloqueNombre, { color: color.fuerte }]}>{config?.label ?? bloque.bloque}</Text>
          {config?.detalle ? <Text style={s.bloqueDetalle}>· {config.detalle}</Text> : null}
        </View>

        <View style={s.cabecera}>
          <Text style={[s.cabeceraTexto, { width: ANCHO.codigo }]}>#</Text>
          <Text style={[s.cabeceraTexto, { flex: 1 }]}>EJERCICIO</Text>
          <Text style={[s.cabeceraTexto, s.series]}>SERIES</Text>
          <Text style={[s.cabeceraTexto, s.reps]}>REPETICIONES</Text>
          <Text style={[s.cabeceraTexto, s.carga]}>CARGA</Text>
          <Text style={[s.cabeceraTexto, { width: ANCHO.video, textAlign: 'center' }]}>VIDEO</Text>
        </View>

        {fila(bloque.ejercicios[0], 0)}
      </View>

      {bloque.ejercicios.slice(1).map((ejercicio, i) => fila(ejercicio, i + 1))}
    </View>
  );
}

function Dia({ dia }: { dia: RutinaDiaDTO }) {
  return (
    <View style={s.dia}>
      <Text style={s.diaTitulo} minPresenceAhead={60}>{nombreDia(dia.dia).toUpperCase()}</Text>
      {dia.bloques
        .filter((bloque) => bloque.ejercicios.length > 0)
        .map((bloque) => <Bloque key={bloque.bloque} bloque={bloque} />)}
      {dia.notas ? (
        <View style={s.diaNotas} wrap={false}>
          <Text style={s.diaNotasEtiqueta}>NOTAS DEL DÍA</Text>
          <Text>{dia.notas}</Text>
        </View>
      ) : null}
    </View>
  );
}

function Encabezado({ rutina, logo }: { rutina: RutinaPdfDatos; logo: string }) {
  const semanas = rutina.semanas.length;
  return (
    <View style={s.encabezado}>
      {/* eslint-disable-next-line jsx-a11y/alt-text -- Image de react-pdf no tiene alt. */}
      <Image src={logo} style={s.logo} />
      <View style={{ flex: 1 }}>
        <Text style={s.titulo}>{rutina.nombre}</Text>
        {rutina.alumno ? <Text style={s.alumno}>{rutina.alumno}</Text> : null}
        <View style={s.datos}>
          <Text style={s.dato}>Inicio: <Text style={s.datoValor}>{formatFecha(rutina.fechaInicio)}</Text></Text>
          <Text style={s.dato}>Duración: <Text style={s.datoValor}>{semanas === 1 ? '1 semana' : `${semanas} semanas`}</Text></Text>
          {rutina.objetivo ? <Text style={s.dato}>Objetivo: <Text style={s.datoValor}>{rutina.objetivo}</Text></Text> : null}
        </View>
      </View>
    </View>
  );
}

/** Una pagina (o mas, si no entra) por semana. El encabezado va solo en la primera. */
export function RutinaDocumento({ rutina, logo }: { rutina: RutinaPdfDatos; logo: string }) {
  return (
    <Document title={`${rutina.nombre} - ${rutina.alumno}`} author="Aptitud Total" creator="Aptitud Total">
      {rutina.semanas.map((semana, indice) => {
        const dias = semana.dias.filter(tieneContenido);
        return (
          <Page key={semana.numero} size="A4" style={s.pagina}>
            {indice === 0 ? <Encabezado rutina={rutina} logo={logo} /> : null}
            <Text style={s.semana}>SEMANA {semana.numero}</Text>
            {dias.length === 0 ? <Text style={s.semanaVacia}>Esta semana no tiene ejercicios cargados.</Text> : null}
            {dias.map((dia) => <Dia key={dia.dia} dia={dia} />)}

            <View style={s.pie} fixed>
              <Text>Aptitud Total · Entrenamiento para tu salud</Text>
              <Text render={({ pageNumber, totalPages }) => `${rutina.nombre} · Página ${pageNumber} de ${totalPages}`} />
            </View>
          </Page>
        );
      })}
    </Document>
  );
}

/** Quita los caracteres que no van en un nombre de archivo. */
const limpiar = (texto: string) => texto.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim();

/** Genera el PDF y lo descarga. */
export async function descargarRutinaPdf(rutina: RutinaPdfDatos): Promise<void> {
  const logo = `${window.location.origin}${LOGO}`;
  const blob = await pdf(<RutinaDocumento rutina={rutina} logo={logo} />).toBlob();

  const alumno = limpiar(rutina.alumno.replace(',', ''));
  const nombre = ['Rutina', alumno, limpiar(rutina.nombre)].filter(Boolean).join(' - ');

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${nombre}.pdf`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  // Se libera despues de que el navegador empezo la descarga.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
