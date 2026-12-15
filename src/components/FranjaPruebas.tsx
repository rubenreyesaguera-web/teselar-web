// La franja de pruebas bajo el titular de la portada (ADR-126, W6; los idiomas, traducidos solo en ingles: Ruben, 15/12).
// Cuatro datos que ya se cumplen hoy, sin iconos ni etiquetas (Impeccable): dos filas de dos en todos los tamanos (en una
// linea no cabia y la segunda empezaba con un «·» suelto, 15/12). Mas pequena que el boton y sin color de accion, para no competir con el.
export function FranjaPruebas({ datos }: { datos: readonly string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-2 max-w-2xl text-sm md:text-base font-medium text-claridad/85 leading-snug [text-wrap:pretty]">
      {datos.map((d) => (
        <li key={d}>{d}</li>
      ))}
    </ul>
  );
}
