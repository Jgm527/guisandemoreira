/*
  Generacion de informes PDF compartida por todas las pantallas.

  generarPDF recibe ya los datos preparados (cabeceras y filas) para que cada pantalla
  decida que columnas exporta. Asi la tabla de la pantalla y el PDF no se desincronizan.

  Parametros:
    titulo        texto grande de la cabecera del informe.
    cabeceras     array con los titulos de columna, en orden.
    filas         array de arrays; cada fila debe tener el mismo numero de celdas que cabeceras.
    nombreArchivo nombre con el que el navegador descarga el fichero.
    descripcion   texto opcional bajo la fecha (por ejemplo, los filtros aplicados).
    orientacion   "portrait" o "landscape" para tablas anchas.
*/

// Color de marca del proyecto usado en el titulo y en la cabecera de la tabla.
const COLOR_PRIMARIO = [27, 73, 101];

export async function generarPDF({
  titulo,
  cabeceras,
  filas,
  nombreArchivo,
  descripcion = "",
  orientacion = "portrait",
  diseno = "estandar",
  etiquetaContador = "",
}) {
  // jsPDF y AutoTable pesan mucho: se importan solo cuando se pide un informe, no al
  // arrancar la aplicacion. Promise.all pide las dos librerias en paralelo.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  // Documento en memoria; la orientacion cambia el ancho y el alto de la pagina.
  const doc = new jsPDF(orientacion);
  // Fecha de generacion con el formato local espanol (dd/mm/aaaa).
  const fecha = new Date().toLocaleDateString("es-ES");

  const esDisenoListado = diseno === "citas" || diseno === "listado";
  const esInformeCitas = diseno === "citas";
  const anchoPagina = doc.internal.pageSize.getWidth();
  const altoPagina = doc.internal.pageSize.getHeight();
  let inicioTabla;

  if (esDisenoListado) {
    doc.setFillColor(20, 54, 75);
    doc.rect(0, 0, anchoPagina, 34, "F");
    doc.setFillColor(31, 159, 151);
    doc.rect(0, 33, anchoPagina, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.setTextColor(255, 255, 255);
    doc.text(titulo, 14, 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(220, 232, 236);
    doc.text(`Generado el ${fecha}`, 14, 24);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    const etiqueta = etiquetaContador || (esInformeCitas
      ? (filas.length === 1 ? "CITA" : "CITAS")
      : "REGISTROS");
    doc.text(`${filas.length} ${etiqueta}`, anchoPagina - 14, 15, {
      align: "right",
    });

    inicioTabla = 42;
    if (descripcion) {
      const lineasDescripcion = doc.splitTextToSize(descripcion, anchoPagina - 28);
      doc.setFillColor(241, 247, 248);
      doc.roundedRect(14, 38, anchoPagina - 28, lineasDescripcion.length * 5 + 7, 2, 2, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(55, 75, 84);
      doc.text(lineasDescripcion, 18, 43);
      inicioTabla = 38 + lineasDescripcion.length * 5 + 11;
    }
  } else {
    doc.setFontSize(18);
    doc.setTextColor(...COLOR_PRIMARIO);
    doc.text(titulo, 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.text(`Fecha de generación: ${fecha}`, 14, 28);

    inicioTabla = 35;
    if (descripcion) {
      const lineasDescripcion = doc.splitTextToSize(
        descripcion,
        anchoPagina - 28,
      );
      doc.text(lineasDescripcion, 14, inicioTabla);
      inicioTabla += lineasDescripcion.length * 5 + 2;
    }
  }

  // AutoTable dibuja la tabla desde inicioTabla y salta de pagina solo cuando hace falta.
  autoTable(doc, {
    startY: inicioTabla,
    head: [cabeceras],
    body: filas,
    margin: { left: 14, right: 14, top: esDisenoListado ? 12 : 14, bottom: 18 },
    styles: {
      fontSize: esDisenoListado ? 9 : 9,
      cellPadding: esDisenoListado ? 3 : 3,
      overflow: "linebreak",
      textColor: [36, 48, 56],
      lineColor: esDisenoListado ? [220, 228, 230] : [220, 220, 220],
      lineWidth: 0.15,
    },
    headStyles: {
      fillColor: esDisenoListado ? [20, 54, 75] : COLOR_PRIMARIO,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: esDisenoListado ? 9 : 9,
      cellPadding: esDisenoListado ? 3 : 3,
    },
    alternateRowStyles: {
      fillColor: esDisenoListado ? [244, 249, 250] : [245, 245, 245],
    },
    ...(esDisenoListado
      ? {
          horizontalPageBreak: true,
          horizontalPageBreakRepeat: [0],
          ...(esInformeCitas
            ? {
                didParseCell: ({ section, column, cell }) => {
                  if (section !== "body") {
                    return;
                  }

                  if ([0, 1, 7, 8].includes(column.index)) {
                    cell.styles.halign = "center";
                  }

                  if (column.index === 8) {
                    const estado = String(cell.raw ?? "").toLowerCase();
                    const colores = {
                      pendiente: [255, 243, 205],
                      confirmada: [217, 242, 231],
                      realizada: [221, 235, 247],
                      cancelada: [252, 226, 226],
                    };
                    cell.styles.fillColor = colores[estado] ?? [241, 247, 248];
                    cell.styles.textColor = [20, 54, 75];
                    cell.styles.fontStyle = "bold";
                  }
                },
              }
            : {}),
        }
        : {}),
    didDrawPage: () => {
      doc.setFontSize(esDisenoListado ? 8 : 8);
      doc.setTextColor(esDisenoListado ? 94 : 100);
      doc.text(
        esDisenoListado
          ? "Listado · Información confidencial"
          : "Informe generado desde la aplicación",
        14,
        altoPagina - 8,
      );
      doc.text(
        `Página ${doc.internal.getCurrentPageInfo().pageNumber}`,
        anchoPagina - 14,
        altoPagina - 8,
        { align: "right" },
      );
    },
  });

  doc.save(nombreArchivo);
}


export async function generarTicketCita({
  codigoCita,
  nombrePaciente,
  apellidosDoctor,
  nombreDoctor,
  especialidad,
  dia,
  hora,
  motivo,
  estado,
  precio,
  nombreArchivo,
}) {
  const [{ jsPDF }, QRCode] = await Promise.all([
    import("jspdf"),
    import("qrcode"),
  ]);
  const codigo = String(codigoCita ?? "");
  const qr = await QRCode.toDataURL(`CITA:${codigo}`, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 256,
    color: {
      dark: "#14364b",
      light: "#ffffff",
    },
  });
  const ancho = 80;
  const margen = 7;
  const anchoUtil = ancho - margen * 2;
  const azulOscuro = [20, 54, 75];
  const turquesa = [31, 159, 151];
  const gris = [94, 108, 117];
  const texto = [36, 48, 56];
  const fechaGeneracion = new Date().toLocaleDateString("es-ES");
  const medidor = new jsPDF({ unit: "mm", format: [ancho, 300] });
  const lineasPaciente = medidor.splitTextToSize(nombrePaciente || "Paciente", anchoUtil);
  const lineasDoctor = medidor.splitTextToSize(
    `${nombreDoctor} ${apellidosDoctor}`.trim(),
    anchoUtil
  );
  const lineasEspecialidad = medidor.splitTextToSize(
    especialidad || "Especialidad no indicada",
    anchoUtil
  );
  const lineasMotivo = medidor.splitTextToSize(motivo || "No indicado", anchoUtil);
  let y = 33 + 12 + lineasPaciente.length * 4 + 25;

  y += 5 + lineasDoctor.length * 4 + lineasEspecialidad.length * 3.5 + 3;
  y += 6 + 5 + lineasMotivo.length * 3.5 + 4;
  y += 18 + 28 + 12;

  const alto = Math.ceil(y);
  const doc = new jsPDF({ unit: "mm", format: [ancho, alto] });

  doc.setFillColor(...azulOscuro);
  doc.rect(0, 0, ancho, 27, "F");
  doc.setFillColor(...turquesa);
  doc.rect(0, 26, ancho, 1, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("CENTRO DE SALUD", margen, 9);
  doc.setFontSize(17);
  doc.text("Tu cita", margen, 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(`COMPROBANTE  ·  ${String(estado || "Pendiente").toUpperCase()}`, margen, 24);

  y = 33;
  doc.setTextColor(...gris);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("PACIENTE", margen, y);
  y += 5;
  doc.setTextColor(...texto);
  doc.setFontSize(10);
  doc.text(lineasPaciente, margen, y);
  y += 7 + lineasPaciente.length * 4;

  doc.setFillColor(241, 247, 248);
  doc.roundedRect(margen, y, anchoUtil, 20, 2, 2, "F");
  doc.setTextColor(...gris);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("FECHA", margen + 4, y + 6);
  doc.text("HORA", margen + 39, y + 6);
  doc.setTextColor(...azulOscuro);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(formatearFechaTicket(dia), margen + 4, y + 14);
  doc.setFontSize(16);
  doc.text(String(hora || "--:--"), margen + 39, y + 15);
  doc.setDrawColor(206, 221, 225);
  doc.line(margen + 35, y + 4, margen + 35, y + 17);
  y += 25;

  doc.setTextColor(...gris);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("PROFESIONAL", margen, y);
  y += 5;
  doc.setTextColor(...texto);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(lineasDoctor, margen, y);
  y += lineasDoctor.length * 4;
  doc.setTextColor(...turquesa);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(lineasEspecialidad, margen, y);
  y += lineasEspecialidad.length * 3.5 + 3;

  doc.setDrawColor(220, 228, 230);
  doc.setLineWidth(0.3);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(margen, y, ancho - margen, y);
  doc.setLineDashPattern([], 0);
  y += 6;

  doc.setTextColor(...gris);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("MOTIVO DE LA VISITA", margen, y);
  y += 5;
  doc.setTextColor(...texto);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(lineasMotivo, margen, y);
  y += lineasMotivo.length * 3.5 + 4;

  doc.setFillColor(...azulOscuro);
  doc.roundedRect(margen, y, anchoUtil, 12, 2, 2, "F");
  doc.setTextColor(220, 232, 236);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text("IMPORTE", margen + 4, y + 8);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`${Number(precio ?? 0).toFixed(2)} EUR`, ancho - margen - 4, y + 8, { align: "right" });
  y += 18;

  doc.setTextColor(...gris);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text("Código de cita", ancho / 2, y, { align: "center" });
  const tamanoQR = 22;
  const qrX = (ancho - tamanoQR) / 2;
  doc.addImage(qr, "PNG", qrX, y + 2, tamanoQR, tamanoQR);
  y += 28;
  doc.setTextColor(...gris);
  doc.setFontSize(7);
  doc.text(`Generado el ${fechaGeneracion}`, ancho / 2, y, { align: "center" });
  doc.text("Conserva este comprobante para tu visita", ancho / 2, y + 4, { align: "center" });

  doc.save(nombreArchivo);
}

function formatearFechaTicket(fecha) {
  const [ano, mes, dia] = String(fecha ?? "").slice(0, 10).split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : String(fecha ?? "");
}
