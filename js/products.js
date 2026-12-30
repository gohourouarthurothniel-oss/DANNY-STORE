/* =========================================================
   Danny Store : catalogue fictif (démonstration)
   Noms, descriptions et prix inventés pour la maquette.
   ========================================================= */

const DANNY_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'vestes', label: 'Vestes' }),
  Object.freeze({ id: 'hauts', label: 'Hauts' }),
  Object.freeze({ id: 'bas', label: 'Bas' }),
  Object.freeze({ id: 'accessoires', label: 'Accessoires' })
]);

const APPAREL_SIZES = Object.freeze(['XS', 'S', 'M', 'L', 'XL']);

const DANNY_PRODUCTS = Object.freeze([
  Object.freeze({
    id: 'veste-moto',
    name: 'Veste Moto en cuir',
    category: 'vestes',
    price: 45000,
    description: 'Cuir pleine fleur, zip métal, coupe droite.',
    image: 'assets/images/hero/veste-moto.webp',
    sizes: APPAREL_SIZES,
    defaultSize: 'M',
    tag: 'Pièce phare'
  }),
  Object.freeze({
    id: 'hoodie-moutarde',
    name: 'Hoodie Moutarde',
    category: 'hauts',
    price: 22000,
    description: 'Molleton gratté, capuche doublée, poche kangourou.',
    image: 'assets/images/products/hoodie-moutarde.webp',
    sizes: APPAREL_SIZES,
    defaultSize: 'M',
    tag: 'Nouveau'
  }),
  Object.freeze({
    id: 'sweat-gris',
    name: 'Sweat Col Rond',
    category: 'hauts',
    price: 18000,
    description: 'Coton lourd, bordures côtelées, tombé net.',
    image: 'assets/images/products/sweat-gris.webp',
    sizes: APPAREL_SIZES,
    defaultSize: 'M'
  }),
  Object.freeze({
    id: 'pull-col-v',
    name: 'Pull Col V',
    category: 'hauts',
    price: 20000,
    description: 'Maille fine, col V ouvert, épaules raglan.',
    image: 'assets/images/products/pull-col-v.webp',
    sizes: APPAREL_SIZES,
    defaultSize: 'M'
  }),
  Object.freeze({
    id: 'tshirt-ocean',
    name: 'T-shirt Océan',
    category: 'hauts',
    price: 12000,
    description: 'Jersey de coton, col rond renforcé.',
    image: 'assets/images/products/tshirt-ocean.webp',
    sizes: APPAREL_SIZES,
    defaultSize: 'M'
  }),
  Object.freeze({
    id: 'jean-delave',
    name: 'Jean Délavé',
    category: 'bas',
    price: 24000,
    description: 'Denim 13 oz, coupe slim, délavage stone.',
    image: 'assets/images/products/jean-delave.webp',
    sizes: Object.freeze(['30', '32', '34', '36']),
    defaultSize: '32'
  }),
  Object.freeze({
    id: 'jean-straight',
    name: 'Jean Straight',
    category: 'bas',
    price: 26000,
    description: 'Coupe droite, denim délavé, finitions brute.',
    image: 'assets/images/products/jean-straight.webp',
    sizes: Object.freeze(['30', '32', '34', '36']),
    defaultSize: '32',
    tag: 'Nouveau'
  }),
  Object.freeze({
    id: 'costume-structure',
    name: 'Costume Structuré',
    category: 'vestes',
    price: 58000,
    description: 'Laine froide, épaules nettes, deux boutons.',
    image: 'assets/images/products/costume.webp',
    sizes: Object.freeze(['46', '48', '50', '52']),
    defaultSize: '48'
  }),
  Object.freeze({
    id: 'casquette-marine',
    name: 'Casquette Marine',
    category: 'accessoires',
    price: 9000,
    description: 'Sergé de coton, visière courbée, bride réglable.',
    image: 'assets/images/products/casquette-marine.webp',
    sizes: Object.freeze(['Unique']),
    defaultSize: 'Unique'
  })
]);
