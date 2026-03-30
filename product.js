const OPENFOODFACTS_API = barcode =>
  `https://world.openfoodfacts.org/api/v3/product/${barcode}.json`;

const CACHE_KEY_PREFIX = 'food_scanner_';
const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
const DEFAULT_QUANTITY = 100;
const SLIDER_MIN = 1;

const NUTRITION_FIELDS = [
  { key: 'energy-kcal', label: 'Énergie', unit: 'kcal', sub: false },
  { key: 'energy-kj', label: 'Énergie', unit: 'kJ', sub: true },
  { key: 'fat', label: 'Matières grasses', unit: 'g', sub: false },
  { key: 'saturated-fat', label: 'dont acides gras saturés', unit: 'g', sub: true },
  { key: 'carbohydrates', label: 'Glucides', unit: 'g', sub: false },
  { key: 'sugars', label: 'dont sucres', unit: 'g', sub: true },
  { key: 'fiber', label: 'Fibres alimentaires', unit: 'g', sub: false },
  { key: 'proteins', label: 'Protéines', unit: 'g', sub: false },
  { key: 'salt', label: 'Sel', unit: 'g', sub: false },
  { key: 'sodium', label: 'Sodium', unit: 'g', sub: true },
];

class Product {
  constructor({ barcode, name, brand, imageUrl, nutriments, nutriscore, quantity, servingSize }) {
    this.barcode = barcode;
    this.name = name || 'Produit inconnu';
    this.brand = brand || '';
    this.imageUrl = imageUrl || null;
    this.nutriments = nutriments || {};
    this.nutriscore = nutriscore || null;
    this.quantity = quantity || null;
    this.servingSize = servingSize || null; 
  }

  static fromApiResponse(barcode, data) {
    const p = data.product || {};
    const n = p.nutriments || {};

    const parseGrams = raw => {
      if (raw == null) return null;
      const num = parseFloat(String(raw).replace(',', '.'));
      return isNaN(num) ? null : num;
    };

    const nutriments = {};
    for (const field of NUTRITION_FIELDS) {
      const val = parseGrams(n[`${field.key}_100g`]);
      if (val !== null) nutriments[field.key] = val;
    }

    return new Product({
      barcode,
      name: p.product_name || p.product_name_fr || p.product_name_en,
      brand: p.brands,
      imageUrl: p.image_front_small_url || p.image_url,
      nutriments,
      nutriscore: p.nutriscore_grade || p.nutrition_grade_fr,
      quantity: parseGrams(p.product_quantity),
      servingSize: parseGrams(p.serving_quantity),
    });
  }

  toJSON() { return { ...this }; }

  static fromJSON(obj) { return new Product(obj); }

  get defaultSliderValue() {
    if (this.servingSize && this.servingSize >= SLIDER_MIN) return this.servingSize;
    if (this.quantity) return Math.min(DEFAULT_QUANTITY, this.quantity);
    return DEFAULT_QUANTITY;
  }

  get maxSliderValue() {
    return this.quantity || DEFAULT_QUANTITY;
  }
}
