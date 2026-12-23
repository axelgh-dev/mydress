// Catálogo de prendas. Cada prenda apunta a una capa 800x1200 en /public/layers.
// tags: estilos que usan los desafíos para puntuar.

export type Tag =
  | 'tierno' | 'elegante' | 'gotico' | 'fantasia' | 'casual' | 'bohemio'
  | 'rockero' | 'natural' | 'romantico' | 'playa' | 'cozy' | 'magico'

export const TAG_LABEL: Record<Tag, string> = {
  tierno: 'Tierno', elegante: 'Elegante', gotico: 'Gótico', fantasia: 'Fantasía',
  casual: 'Casual', bohemio: 'Bohemio', rockero: 'Rockero', natural: 'Natural',
  romantico: 'Romántico', playa: 'Playa', cozy: 'Cozy', magico: 'Mágico',
}

export type SlotId =
  | 'underwear' | 'top' | 'bottom' | 'dress' | 'jacket' | 'socks' | 'shoes'
  | 'accessories' | 'faceitems' | 'wings' | 'tail' | 'ears' | 'horns'
  | 'bodydecor' | 'aura' | 'effects' | 'brief'

export interface Item {
  id: string          // "top/3"
  slot: SlotId
  src: string         // capa principal
  back?: string       // capa trasera (detrás del cuerpo)
  name: string
  tags: Tag[]
  price: number       // 0 = gratis desde el inicio
  thumb: string
}

type Row = [file: string, name: string, tags: Tag[], price: number, back?: string]

const L = (cat: string, f: string) => `layers/${cat}/${f}.webp`
const T = (cat: string, f: string) => `thumbs/${cat}/${f}.webp`

function build(slot: SlotId, cat: string, rows: Row[]): Item[] {
  return rows.map(([f, name, tags, price, back]) => ({
    id: `${cat}/${f}`,
    slot,
    src: L(cat, f),
    back: back ? L(cat, back) : undefined,
    name,
    tags,
    price,
    thumb: T(cat, f),
  }))
}

export const ITEMS: Item[] = [
  ...build('underwear', 'underwear', [
    ['3', 'Bralette lavanda', ['tierno', 'casual'], 0],
    ['2', 'Bandeau crema', ['casual', 'bohemio'], 0],
    ['1', 'Vendas de aventurera', ['fantasia', 'rockero'], 40],
  ]),
  ...build('top', 'top', [
    ['1', 'Blusa crema con cuello', ['casual', 'romantico', 'tierno'], 0],
    ['17', 'Top blanco de hombros', ['casual', 'tierno'], 0],
    ['4', 'Top cuello alto oliva', ['casual', 'natural'], 0],
    ['16', 'Blusa caramelo', ['casual', 'bohemio', 'cozy'], 0],
    ['14', 'Suéter turquesa', ['cozy', 'casual'], 60],
    ['8', 'Blusa campesina', ['bohemio', 'romantico', 'tierno'], 50],
    ['19', 'Top floral durazno', ['tierno', 'romantico', 'bohemio'], 80],
    ['18', 'Top vaporoso blanco', ['tierno', 'playa', 'romantico'], 70],
    ['15', 'Top cruzado lila', ['tierno', 'playa'], 60],
    ['12', 'Halter de verano', ['playa', 'bohemio', 'tierno'], 70],
    ['6', 'Blusa anudada', ['bohemio', 'casual', 'playa'], 60],
    ['5', 'Blusa ciruela', ['romantico', 'elegante'], 90],
    ['3', 'Top halter carmesí', ['elegante', 'casual'], 70],
    ['7', 'Top asimétrico azul noche', ['elegante', 'rockero'], 90],
    ['20', 'Top bardot negro', ['elegante', 'gotico'], 100],
    ['2', 'Corset mora', ['gotico', 'elegante', 'fantasia'], 140],
    ['11', 'Halter enrejado', ['gotico', 'rockero'], 110],
    ['10', 'Bralette gris', ['rockero', 'casual'], 50],
    ['13', 'Crop de una manga', ['rockero', 'casual'], 80],
    ['9', 'Top bikini selva', ['playa', 'natural'], 60],
  ]),
  ...build('bottom', 'bottom', [
    ['13', 'Minifalda de mezclilla', ['casual', 'tierno'], 0],
    ['5', 'Jeans clásicos', ['casual'], 0],
    ['8', 'Pantalón chocolate', ['casual', 'cozy'], 0],
    ['3', 'Falda nube', ['tierno', 'romantico'], 70],
    ['6', 'Shorts verde musgo', ['natural', 'playa', 'casual'], 50],
    ['7', 'Pantalón acampanado salvia', ['bohemio', 'natural'], 80],
    ['9', 'Pantalón harem bosque', ['bohemio', 'natural'], 80],
    ['10', 'Leggings de exploradora', ['fantasia', 'natural', 'bohemio'], 100],
    ['11', 'Capri blanco', ['elegante', 'casual'], 70],
    ['4', 'Falda drapeada vino', ['elegante', 'gotico', 'romantico'], 120],
    ['1', 'Shorts negros', ['rockero', 'casual'], 50],
    ['12', 'Jeans rotos', ['rockero'], 90],
  ]),
  ...build('dress', 'dress', [
    ['1', 'Vestido lila de domingo', ['tierno', 'romantico', 'cozy'], 0],
    ['2', 'Vestidito negro', ['elegante', 'gotico'], 120],
    ['3', 'Vestido de diosa', ['elegante', 'fantasia', 'magico', 'romantico'], 200, '3b'],
    ['5', 'Body gris perla', ['elegante', 'rockero'], 90],
  ]),
  ...build('jacket', 'jacket', [
    ['12', 'Mini top blanco', ['casual', 'tierno'], 0],
    ['4', 'Chaleco con cordones', ['fantasia', 'romantico', 'bohemio'], 90],
    ['10', 'Peto de cuero', ['fantasia', 'natural', 'bohemio'], 80],
    ['8', 'Capucha de zorrito', ['tierno', 'fantasia', 'cozy', 'natural'], 160, '8b'],
    ['7', 'Estola de peluche', ['elegante', 'cozy'], 140],
    ['9', 'Bolero de hada', ['fantasia', 'natural', 'romantico'], 130, '9b'],
    ['2', 'Blusa de doncella', ['romantico', 'fantasia', 'elegante'], 150, '2b'],
    ['3', 'Túnica de fuego', ['fantasia', 'elegante', 'magico'], 180],
    ['13', 'Kimono de un hombro', ['fantasia', 'elegante'], 170, '13b'],
    ['5', 'Chaqueta corta dorada', ['rockero', 'elegante'], 120],
    ['11', 'Bolero de cuero', ['rockero', 'gotico'], 110],
    ['6', 'Crop negro', ['rockero', 'casual'], 60],
    ['1', 'Top deportivo plata', ['rockero', 'casual'], 60],
  ]),
  ...build('socks', 'socks', [
    ['3', 'Calcetines blancos', ['tierno', 'casual'], 0],
    ['1', 'Tobilleras vendadas', ['fantasia', 'rockero'], 30],
    ['2', 'Medias negras a la rodilla', ['gotico', 'casual'], 40],
    ['5', 'Medias rosa pastel', ['tierno', 'romantico'], 50],
    ['10', 'Medias de nube', ['tierno', 'magico'], 70],
    ['4', 'Medias de liga', ['elegante', 'gotico'], 60],
    ['8', 'Pantimedias azul noche', ['elegante', 'casual', 'cozy'], 50],
    ['9', 'Pantimedias cacao', ['elegante', 'cozy'], 50],
    ['6', 'Pantimedias en contraste', ['rockero', 'gotico'], 80],
    ['7', 'Red de pescar', ['rockero', 'gotico'], 70],
  ]),
  ...build('shoes', 'shoes', [
    ['2', 'Tenis blancos', ['casual', 'tierno'], 0],
    ['6', 'Bailarinas rosadas', ['tierno', 'romantico', 'elegante'], 0],
    ['4', 'Zapatillas de cristal', ['elegante', 'magico', 'romantico'], 120],
    ['1', 'Sandalias con lazos', ['playa', 'bohemio'], 50],
    ['3', 'Sandalias de tiras', ['playa', 'casual'], 50],
    ['5', 'Botines de cordones', ['casual', 'rockero', 'cozy'], 80],
    ['9', 'Botines negros', ['gotico', 'rockero'], 70],
    ['8', 'Botas de exploradora', ['fantasia', 'natural', 'bohemio'], 120],
    ['7', 'Botas altas de cuero', ['gotico', 'elegante', 'rockero'], 150],
  ]),
  ...build('accessories', 'accessories', [
    ['39', 'Collar de gota azul', ['elegante', 'romantico'], 0],
    ['40', 'Collar de ámbar', ['bohemio', 'natural'], 0],
    ['49', 'Collar de cuentas doradas', ['bohemio', 'playa'], 40],
    ['41', 'Collar de corazón plata', ['romantico', 'tierno'], 50],
    ['42', 'Choker con lazo', ['gotico', 'tierno'], 40],
    ['43', 'Choker negro', ['gotico', 'rockero'], 30],
    ['44', 'Choker de picos', ['gotico', 'rockero'], 50],
    ['45', 'Gargantilla de encaje', ['gotico', 'elegante'], 50],
    ['46', 'Gargantilla fina', ['elegante', 'casual'], 30],
    ['47', 'Gargantilla de cuero', ['rockero', 'casual'], 30],
    ['48', 'Choker de murciélago', ['gotico', 'fantasia'], 60],
    ['38', 'Lazo de cuello', ['cozy', 'tierno'], 40],
    ['33', 'Cadena corporal dorada', ['elegante', 'bohemio', 'playa'], 90],
    ['34', 'Faja escarlata', ['fantasia', 'bohemio'], 90],
    ['35', 'Cinturón de cuero', ['casual', 'bohemio', 'natural'], 40],
    ['36', 'Cinturón con bolsita', ['fantasia', 'natural'], 60],
    ['37', 'Cinturón de calavera', ['gotico', 'rockero'], 80],
    ['32', 'Cinturón de pistolera', ['rockero', 'fantasia'], 60],
    ['31', 'Faja de corset', ['fantasia', 'gotico', 'elegante'], 70],
    ['30', 'Arnés de correas', ['rockero', 'gotico'], 80],
    ['9', 'Guantes de ópera ciruela', ['elegante', 'gotico'], 90],
    ['10', 'Mitones de red', ['rockero', 'gotico'], 50],
    ['11', 'Guantes con lazos', ['romantico', 'fantasia'], 70],
    ['16', 'Mangas de seda', ['romantico', 'magico', 'fantasia'], 110, '16b'],
    ['13', 'Brazaletes de hoja', ['natural', 'fantasia'], 60],
    ['15', 'Brazaletes de encaje', ['romantico', 'tierno'], 60],
    ['14', 'Guantes grises', ['casual', 'cozy'], 40],
    ['17', 'Guantes de piel', ['cozy', 'natural'], 50],
    ['22', 'Brazaletes de zafiro', ['elegante', 'magico'], 80],
    ['18', 'Puños de cuero', ['fantasia', 'bohemio'], 40],
    ['27', 'Muñequeras negras', ['rockero', 'casual'], 30],
    ['28', 'Pulseras de cadena', ['rockero', 'gotico'], 30],
    ['19', 'Pulseras naranjas', ['casual', 'playa'], 20],
    ['29', 'Brazaletes dorados', ['elegante', 'bohemio'], 50],
    ['6', 'Brazalete en espiral', ['bohemio', 'playa'], 30],
    ['20', 'Anillo de plata', ['elegante'], 20],
    ['21', 'Pulsera de cuero', ['casual', 'bohemio'], 20],
    ['23', 'Vendas en el brazo', ['fantasia', 'rockero'], 20],
    ['24', 'Vendas izquierdas', ['fantasia', 'rockero'], 20],
    ['25', 'Vendaje del antebrazo', ['fantasia'], 20],
    ['26', 'Vendaje de muñeca', ['fantasia'], 20],
    ['1', 'Vendas de brazo', ['fantasia', 'rockero'], 30],
    ['2', 'Vendas de pierna', ['fantasia', 'rockero'], 30],
    ['3', 'Polainas de cuero', ['fantasia', 'natural', 'bohemio'], 90],
    ['4', 'Calentadores blancos', ['cozy', 'tierno'], 50],
    ['5', 'Calentadores cruzados', ['fantasia', 'tierno'], 50],
    ['7', 'Uñas rojo cereza', ['elegante', 'romantico'], 0],
    ['8', 'Uñas coral', ['tierno', 'playa'], 20],
  ]),
  ...build('faceitems', 'faceitems', [
    ['1', 'Rubor suave', ['tierno', 'romantico'], 0],
    ['2', 'Rubor intenso', ['tierno', 'romantico'], 0],
    ['15', 'Lentes redondos', ['casual', 'cozy'], 0],
    ['16', 'Lentes pequeñitos', ['casual', 'elegante'], 30],
    ['17', 'Pompones de nube', ['tierno', 'cozy'], 60],
    ['3', 'Pecas de sol', ['tierno', 'natural'], 0],
    ['18', 'Tiara de bronce', ['elegante', 'fantasia'], 120],
    ['19', 'Corona dorada', ['elegante', 'magico', 'fantasia'], 180],
    ['7', 'Pendientes de rubí', ['elegante', 'gotico'], 50],
    ['8', 'Pendientes de ámbar', ['bohemio', 'natural'], 50],
    ['9', 'Pendientes largos', ['gotico', 'elegante'], 50],
    ['10', 'Aretes de gota carmesí', ['gotico', 'elegante'], 40],
    ['11', 'Curita en la nariz', ['tierno', 'rockero'], 20],
    ['12', 'Máscara negra', ['rockero', 'gotico'], 70],
    ['13', 'Velo de encaje', ['elegante', 'romantico', 'magico'], 120],
    ['14', 'Velo de cuentas', ['bohemio', 'fantasia', 'magico'], 120],
    ['5', 'Lágrimas brillantes', ['magico', 'romantico'], 40],
    ['6', 'Brillo de porcelana', ['elegante', 'magico'], 30],
    ['4', 'Grietas de muñeca', ['gotico', 'magico'], 60],
  ]),
  ...build('wings', 'bodyparts', [
    ['1', 'Alas de hada', ['fantasia', 'magico', 'tierno'], 150],
    ['2', 'Alas de mariposa', ['fantasia', 'natural', 'magico'], 180],
    ['3', 'Alas de ángel', ['fantasia', 'magico', 'romantico', 'elegante'], 220],
  ]),
  ...build('tail', 'bodyparts', [
    ['4', 'Cola de leopardo nival', ['fantasia', 'tierno'], 90],
    ['5', 'Cola de leoncita', ['fantasia', 'natural'], 80],
    ['6', 'Cola de diablilla', ['fantasia', 'gotico'], 90],
    ['7', 'Cola de ratoncito', ['tierno', 'fantasia'], 60],
    ['8', 'Cola de mapache', ['tierno', 'fantasia', 'cozy'], 80],
    ['9', 'Cola de caballo', ['fantasia', 'natural'], 80],
    ['10', 'Cola de dragón de hoja', ['fantasia', 'natural', 'magico'], 120],
    ['11', 'Cola de zorrito', ['tierno', 'fantasia', 'cozy'], 110],
    ['12', 'Humo carmesí', ['magico', 'gotico'], 120],
  ]),
  ...build('ears', 'bodyparts', [
    ['18', 'Orejas élficas', ['fantasia', 'magico'], 0],
    ['19', 'Orejitas de duende', ['fantasia', 'tierno'], 50],
    ['20', 'Orejas élficas largas', ['fantasia', 'elegante'], 60],
    ['21', 'Orejas de elfa noble', ['fantasia', 'elegante'], 70],
    ['22', 'Orejas puntiagudas', ['fantasia'], 50],
    ['23', 'Orejas de hada', ['fantasia', 'tierno'], 50],
    ['24', 'Orejitas finas', ['fantasia', 'tierno'], 50],
    ['17', 'Orejas de fauno', ['fantasia', 'natural'], 70],
    ['13', 'Orejas de cervatilla', ['tierno', 'natural', 'fantasia'], 70],
    ['14', 'Aletas de dragón marino', ['fantasia', 'playa', 'magico'], 90],
    ['15', 'Aletas doradas', ['fantasia', 'playa'], 80],
    ['16', 'Alitas en las orejas', ['magico', 'tierno', 'fantasia'], 90],
    ['25', 'Orejas de conejita', ['tierno', 'fantasia'], 90],
    ['26', 'Orejas de lince', ['fantasia', 'natural', 'cozy'], 90],
    ['27', 'Orejitas de zorro', ['tierno', 'cozy'], 80],
  ]),
  ...build('horns', 'bodyparts', [
    ['28', 'Cuernos de luna', ['gotico', 'fantasia'], 100],
    ['29', 'Cuernitos', ['fantasia', 'tierno', 'gotico'], 70],
    ['30', 'Colmillitos', ['tierno', 'gotico'], 40],
    ['31', 'Colmillos de vampira', ['gotico', 'fantasia'], 60],
  ]),
  ...build('bodydecor', 'bodydecor', [
    ['27', 'Brillo de piel', ['elegante', 'magico'], 0],
    ['26', 'Rubor corporal', ['tierno', 'romantico'], 30],
    ['2', 'Manchitas de cervatilla', ['tierno', 'natural', 'fantasia'], 60],
    ['1', 'Escamas de sirena', ['fantasia', 'playa', 'magico'], 120],
    ['4', 'Tatuaje ornamental', ['bohemio', 'fantasia'], 90],
    ['10', 'Tatuaje estrella', ['magico', 'bohemio'], 40],
    ['5', 'Marca de frente', ['magico', 'fantasia'], 30],
    ['6', 'Antifaz pintado', ['bohemio', 'magico'], 30],
    ['7', 'Marcas de mejilla', ['fantasia'], 30],
    ['8', 'Marca de barbilla', ['fantasia'], 20],
    ['9', 'Líneas de frente', ['fantasia', 'bohemio'], 30],
    ['17', 'Tatuaje de collar', ['bohemio', 'gotico'], 50],
    ['11', 'Tatuaje de llama', ['rockero', 'gotico'], 50],
    ['12', 'Tatuaje tribal', ['rockero'], 50],
    ['13', 'Tatuaje de muslo', ['rockero', 'gotico'], 50],
    ['14', 'Tatuaje de hombro', ['rockero'], 50],
    ['15', 'Tatuaje de brazo', ['rockero', 'gotico'], 50],
    ['16', 'Marcas de tigresa', ['fantasia', 'rockero'], 60],
    ['18', 'Grietas de sombra', ['gotico', 'magico'], 80],
    ['19', 'Contorno de rostro', ['elegante'], 20],
    ['3', 'Sombra de tinta', ['gotico', 'magico'], 100],
    ['20', 'Herida en la mejilla', ['rockero', 'fantasia'], 20],
    ['21', 'Raspón', ['rockero'], 20],
    ['22', 'Arañazos', ['rockero', 'gotico'], 20],
    ['23', 'Zarpazo', ['rockero', 'fantasia'], 20],
    ['24', 'Cicatriz de batalla', ['fantasia', 'rockero'], 20],
    ['25', 'Rasguños de gato', ['tierno', 'fantasia'], 20],
  ]),
  ...build('aura', 'decor', [
    ['13', 'Aureola', ['magico', 'romantico', 'tierno'], 60],
    ['10', 'Media luna de luz', ['magico', 'romantico'], 80],
    ['9', 'Resplandor de luna', ['magico', 'elegante'], 80],
    ['11', 'Sol radiante', ['magico', 'bohemio'], 90],
    ['12', 'Símbolo infinito', ['magico', 'rockero'], 60],
    ['14', 'Corona de sombras', ['gotico', 'magico'], 100],
    ['15', 'Cuernos fantasma', ['gotico', 'magico'], 90],
    ['16', 'Chispas naranjas', ['magico', 'fantasia'], 50],
    ['17', 'Ojo místico', ['gotico', 'magico'], 80],
    ['22', 'Aureola derretida', ['gotico', 'magico'], 90],
    ['30', 'Libro de hechizos', ['magico', 'fantasia', 'cozy'], 110],
  ]),
  ...build('effects', 'decor', [
    ['26', 'Neblina suave', ['romantico', 'cozy'], 0],
    ['28', 'Lluvia de rosas', ['romantico', 'elegante'], 0],
    ['27', 'Hojas al viento', ['natural', 'bohemio'], 40],
    ['25', 'Plumas', ['natural', 'romantico'], 40],
    ['31', 'Rayos de sol', ['natural', 'playa', 'romantico'], 50],
    ['20', 'Polvo de estrellas', ['magico', 'elegante'], 60],
    ['5', 'Remolino dorado', ['magico', 'elegante'], 90],
    ['21', 'Remolino de fuego', ['magico', 'fantasia'], 90],
    ['6', 'Círculo mágico', ['magico', 'fantasia'], 110],
    ['8', 'Portal de agua', ['magico', 'fantasia', 'playa'], 130],
    ['7', 'Portal de sanación', ['magico', 'natural'], 120],
    ['29', 'Libros flotantes', ['cozy', 'magico'], 80],
    ['18', 'Escoba de bruja', ['magico', 'gotico', 'cozy'], 90],
    ['3', 'Niebla de runas', ['gotico', 'magico'], 80],
    ['23', 'Humo oscuro', ['gotico'], 60],
    ['24', 'Fantasmitas', ['gotico', 'tierno'], 90],
    ['33', 'Píxeles', ['rockero'], 50],
    ['32', 'Viñeta de ensueño', ['elegante', 'gotico'], 30],
    ['1', 'Marco barroco', ['elegante'], 150],
    ['2', 'Marco de espinas', ['gotico'], 100],
    ['4', 'Marco de nudos', ['fantasia', 'bohemio'], 100],
  ]),
]

// ---------- Colección "casual femenina" (extra-assets) ----------
ITEMS.push(
  ...build('brief', 'bottom', [
    ['2', 'Culotte negro', ['casual'], 0],
  ]),
  ...build('brief', 'x-under', [
    ['bottom1', 'Calzón blanco', ['tierno', 'casual'], 0],
    ['bottom2', 'Bóxer gris', ['casual', 'cozy'], 0],
    ['bottom3', 'Culotte nude', ['casual'], 0],
    ['bottom4', 'Bikini rojo (abajo)', ['playa'], 50],
  ]),
  ...build('underwear', 'x-under', [
    ['top1', 'Sostén blanco', ['tierno', 'casual'], 0],
    ['top2', 'Top deportivo gris', ['casual', 'cozy'], 0],
    ['top3', 'Bandeau nude', ['casual'], 0],
    ['top5', 'Bandeau negro', ['casual', 'elegante'], 30],
    ['top4', 'Bikini rojo (arriba)', ['playa'], 50],
  ]),
  ...build('top', 'x-top', [
    ['5', 'Sudadera gris', ['cozy', 'casual'], 0],
    ['8', 'Camiseta negra', ['casual', 'rockero'], 0],
    ['9', 'Tank blanco', ['casual', 'playa'], 40],
    ['7', 'Suéter cuello alto mostaza', ['cozy', 'casual'], 60],
    ['12', 'Bandeau vainilla', ['playa', 'tierno'], 50],
    ['13', 'Crop vino', ['casual', 'rockero'], 60],
    ['3', 'Blusa campesina marfil', ['romantico', 'bohemio', 'tierno'], 70],
    ['4', 'Top de hombros caídos', ['romantico', 'elegante'], 70],
    ['2', 'Blusa cruzada salvia', ['natural', 'bohemio', 'romantico'], 80],
    ['10', 'Top lavanda de hombros', ['romantico', 'tierno'], 80],
    ['1', 'Corset celeste', ['tierno', 'romantico', 'elegante'], 90],
    ['6', 'Suéter con cuello de camisa', ['cozy', 'elegante', 'casual'], 90],
    ['11', 'Blusa cruzada chocolate', ['elegante', 'romantico'], 90],
  ]),
  ...build('bottom', 'x-bottom', [
    ['5', 'Mom jeans', ['casual'], 0],
    ['7', 'Falda cruzada crema', ['tierno', 'casual'], 45],
    ['4', 'Minifalda chocolate', ['casual', 'cozy'], 50],
    ['2', 'Falda de vuelo gris', ['tierno', 'casual'], 60],
    ['3', 'Pantalón de vestir negro', ['elegante', 'casual'], 80],
    ['6', 'Falda midi vino', ['elegante', 'romantico', 'cozy'], 90],
    ['1', 'Falda larga plisada', ['bohemio', 'romantico', 'elegante'], 100],
  ]),
  ...build('dress', 'x-dress', [
    ['4', 'Vestido strapless oliva', ['natural', 'casual'], 90],
    ['2', 'Vestido tejido gris', ['cozy', 'elegante'], 110],
    ['7', 'Vestido campana chocolate', ['bohemio', 'cozy', 'romantico'], 120],
    ['9', 'Vestido vino', ['elegante', 'romantico', 'cozy'], 120],
    ['8', 'Vestido negro con tul', ['gotico', 'elegante'], 130],
    ['3', 'Vestido fruncido marfil', ['elegante', 'romantico'], 140],
    ['10', 'Vestido celeste de muñeca', ['tierno', 'romantico'], 140],
    ['5', 'Vestido rosa con corset', ['tierno', 'romantico'], 150],
    ['6', 'Vestido largo azul noche', ['elegante', 'romantico'], 170],
    ['1', 'Vestido menta de princesa', ['romantico', 'elegante', 'magico'], 180],
  ]),
  ...build('jacket', 'x-jacket', [
    ['3', 'Cárdigan largo gris', ['cozy', 'casual'], 80],
    ['8', 'Camisa blanca abierta', ['casual', 'playa'], 70],
    ['2', 'Chaleco gris', ['elegante', 'casual'], 80],
    ['4', 'Sudadera azul', ['cozy', 'casual'], 90],
    ['1', 'Sudadera abierta verde', ['casual', 'cozy', 'natural'], 100],
    ['5', 'Cárdigan chocolate', ['cozy', 'bohemio'], 100],
    ['7', 'Cárdigan de hombros caídos', ['cozy', 'romantico'], 110],
    ['9', 'Chaqueta de mezclilla', ['casual', 'rockero'], 130],
    ['10', 'Chaqueta de cuero caramelo', ['rockero', 'casual'], 160],
    ['6', 'Blazer de cuadros', ['elegante'], 170],
  ]),
  ...build('shoes', 'x-shoes', [
    ['1', 'Tenis menta', ['casual', 'tierno'], 0],
    ['7', 'Tenis grises', ['casual'], 40],
    ['5', 'Chanclas', ['playa', 'casual'], 30],
    ['4', 'Sandalias blancas', ['playa', 'casual'], 60],
    ['6', 'Sandalias rojas', ['elegante', 'playa'], 75],
    ['2', 'Merceditas negras', ['tierno', 'gotico', 'elegante'], 85],
    ['9', 'Tenis de bota azules', ['casual', 'rockero', 'tierno'], 85],
    ['3', 'Botines de cordones café', ['cozy', 'natural', 'casual'], 95],
    ['10', 'Zapatillas carmín', ['elegante', 'romantico'], 110],
    ['8', 'Botas altas camel', ['cozy', 'bohemio', 'elegante'], 160],
  ]),
  ...build('accessories', 'x-jewel', [
    ['small-necklace', 'Collar fino dorado', ['elegante', 'tierno'], 30],
    ['long-necklace', 'Collar largo dorado', ['elegante', 'bohemio'], 50],
    ['pearls-necklace', 'Gargantilla de perlas', ['elegante', 'romantico'], 80],
    ['bracelet', 'Pulsera dorada', ['elegante'], 35],
    ['bracelets', 'Pulseras doradas', ['bohemio', 'elegante'], 50],
    ['watch', 'Reloj de pulsera', ['casual', 'elegante'], 55],
    ['ring', 'Anillos dorados', ['elegante'], 40],
    ['ankle-bracelet', 'Tobillera dorada', ['playa', 'bohemio'], 40],
  ]),
  ...build('faceitems', 'x-jewel', [
    ['ear-rings', 'Aretes dorados', ['elegante', 'bohemio'], 45],
    ['pearls-ears', 'Aretes de perla', ['elegante', 'romantico'], 70],
  ]),
)

export const ITEM_BY_ID: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]))

// Slots donde se permiten varias prendas a la vez
export const MULTI_SLOTS: SlotId[] = ['accessories', 'faceitems', 'bodydecor', 'aura', 'effects']
export const MAX_MULTI: Partial<Record<SlotId, number>> = { accessories: 8, faceitems: 4, bodydecor: 6, aura: 2, effects: 3 }

// Orden de dibujo (de atrás hacia adelante). "back" se dibuja en la fase 'back'.
export const DRAW_ORDER: SlotId[] = [
  'bodydecor', 'brief', 'underwear', 'socks', 'bottom', 'top', 'dress', 'shoes', 'jacket',
  'accessories', 'faceitems',
]

export const BEHIND_BODY: SlotId[] = ['effects', 'wings', 'tail']

// Efectos/auras que van detrás de la muñeca (el resto va al frente)
export const BEHIND_DOLL = new Set<string>([
  'decor/9', 'decor/11', 'decor/5', 'decor/21', 'decor/6', 'decor/7', 'decor/8', 'decor/3',
  'decor/23', 'decor/29', 'decor/20', 'decor/15',
])
