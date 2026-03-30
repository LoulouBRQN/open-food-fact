const cacheKey = barcode => `${CACHE_KEY_PREFIX}${barcode}`;

function saveToCache(product) {
  const entry = { product: product.toJSON(), fetchedAt: Date.now() };
  localStorage.setItem(cacheKey(product.barcode), JSON.stringify(entry));
}

function loadFromCache(barcode) {
  const raw = localStorage.getItem(cacheKey(barcode));
  if (!raw) return null;
  try {
    const entry = JSON.parse(raw);
    return { product: Product.fromJSON(entry.product), fetchedAt: entry.fetchedAt };
  } catch {
    return null;
  }
}

function isCacheStale(fetchedAt) {
  return Date.now() - fetchedAt > ONE_MONTH_MS;
}

function formatCacheDate(fetchedAt) {
  return new Date(fetchedAt).toLocaleDateString('fr-CH', {
    day: '2-digit', month: 'long', year: 'numeric'
  });
}

async function fetchProductFromApi(barcode) {
  const response = await fetch(OPENFOODFACTS_API(barcode));
  if (!response.ok) throw new Error(`Erreur réseau: ${response.status}`);
  const data = await response.json();
  if (data.status !== 'success' && data.status !== 1) {
    throw new Error('Produit introuvable dans OpenFoodFacts.');
  }
  return Product.fromApiResponse(barcode, data);
}

async function loadProduct(barcode) {
  showError('');
  document.getElementById('productCard').classList.remove('visible');
  hideStaleWarning();

  const cached = loadFromCache(barcode);

  if (cached && !isCacheStale(cached.fetchedAt)) {
    renderProduct(cached.product);
    return;
  }

  if (cached && isCacheStale(cached.fetchedAt)) {
    renderProduct(cached.product);
    showStaleWarning(cached.fetchedAt);
    refreshInBackground(barcode, cached.product);
    return;
  }

  showLoading(true);
  try {
    const product = await fetchProductFromApi(barcode);
    saveToCache(product);
    renderProduct(product);
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

async function refreshInBackground(barcode, existingProduct) {
  try {
    const freshProduct = await fetchProductFromApi(barcode);
    const hasChanged = JSON.stringify(freshProduct.toJSON()) !== JSON.stringify(existingProduct.toJSON());
    saveToCache(freshProduct);
    if (hasChanged) renderProduct(freshProduct);
    hideStaleWarning();
  } catch {
    hideStaleWarning();
  }
}
