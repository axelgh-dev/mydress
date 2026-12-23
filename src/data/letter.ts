// ✉️ Carta secreta para Rachi.
// Cambia el texto como quieras: cada elemento de `paragraphs` es un párrafo.
// Se abre una sola vez como sorpresa cuando ella cumple CUALQUIERA de las metas de `unlock`,
// y después queda guardada en el menú (botón 💌) para leerla cuando quiera.

export const LETTER = {
  title: 'Para ti, mi Rachi',
  paragraphs: [
    'Si estás leyendo esto, es porque llegaste lejos en tu armario. ¡Muy bien hecho!',
    'Hice este jueguito pensando en ti: en tus colores favoritos, en lo bonita que te ves con cualquier cosa que te pongas y en lo mucho que me gusta verte sonreír.',
    'Cada prenda, cada clienta y cada notita escondida tiene un poquito de lo que siento por ti.',
    'Gracias por ser como eres. Te quiero muchísimo.',
  ],
  signature: 'Con todo mi amor',
  /** metas: basta con cumplir una */
  unlock: {
    /** estrellas sumadas en los desafíos de moda (máximo 36) */
    stars: 18,
    /** clientas de la boutique que quedaron "¡Excelente!" */
    happyClients: 5,
  },
}
