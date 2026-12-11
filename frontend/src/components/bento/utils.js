// Junta clases: ignora lo vacío. (Manteca usa clsx + tailwind-merge; acá alcanza con esto,
// y las piezas evitan pasar dos clases que choquen.)
export function cn(...clases) {
  return clases.flat(Infinity).filter(Boolean).join(' ');
}
