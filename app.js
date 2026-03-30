const $ = id => document.getElementById(id);

function showLoading(visible) {
  $('loadingCard').classList.toggle('visible', visible);
}

function showError(msg) {
  const el = $('errorCard');
  el.textContent = msg;
  el.classList.toggle('visible', !!msg);
}

function showStaleWarning(fetchedAt) {
  $('staleText').textContent =
    `Données du ${formatCacheDate(fetchedAt)} — mise à jour en arrière-plan…`;
  $('staleWarning').classList.add('visible');
}

function hideStaleWarning() {
  $('staleWarning').classList.remove('visible');
}

let currentProduct = null;

function renderProduct(product) {
  currentProduct = product;

  $('productName').textContent = product.name;
  $('productBrand').textContent = product.brand;
  $('productBarcode').textContent = product.barcode;

  renderProductImage(product);
  renderNutriscore(product);
  initSlider(product);

  $('productCard').classList.add('visible');
}

function renderProductImage(product) {
  const imgWrap = $('productImageWrap');
  imgWrap.innerHTML = '';
  if (product.imageUrl) {
    const img = document.createElement('img');
    img.src = product.imageUrl;
    img.alt = product.name;
    img.className = 'product-image';
    imgWrap.appendChild(img);
  }
}

function renderNutriscore(product) {
  const wrap = $('nutriscoreWrap');
  wrap.innerHTML = '';
  if (!product.nutriscore) return;

  const grade = product.nutriscore.toLowerCase();
  const badge = document.createElement('div');
  badge.className = `nutriscore nutriscore-${grade}`;
  badge.textContent = grade.toUpperCase();
  wrap.appendChild(badge);
}

function initSlider(product) {
  const slider = $('quantitySlider');
  slider.min = SLIDER_MIN;
  slider.max = product.maxSliderValue;
  slider.value = product.defaultSliderValue;
  updateSliderDisplay(parseFloat(slider.value));
}

function updateSliderDisplay(quantity) {
  $('sliderDisplay').textContent = `${Math.round(quantity)} g`;
  renderNutritionRows(quantity);
}

// function renderNutritionRows(quantity) {
//   const factor = quantity / 100;
//   const container = $('nutritionRows');
//   container.innerHTML = '';

//   if (!currentProduct) return;

//   for (const field of NUTRITION_FIELDS) {
//     const per100 = currentProduct.nutriments[field.key];
//     if (per100 == null) continue;


//     const row = document.createElement('div');
//     row.className = `nutrition-row${field.sub ? ' sub-row' : ''}`;

//     const nameEl = document.createElement('span');
//     nameEl.className = 'nut-name';
//     nameEl.textContent = field.label;

//     const valueEl = document.createElement('span');
//     valueEl.className = 'nut-value';
//     const computed = per100 * factor;
//     valueEl.textContent = `${computed < 0.1 ? computed.toFixed(2) : computed.toFixed(1)} ${field.unit}`;

//     row.appendChild(nameEl);
//     row.appendChild(valueEl);
//     container.appendChild(row);
//   }
// }

function renderNutritionRows(quantity) {
  const factor = quantity / 100;
  const container = $('nutritionRows');
  container.innerHTML = '';

  if (!currentProduct) return;

  for (const field of NUTRITION_FIELDS) {
    const per100 = currentProduct.nutriments[field.key];

    const row = document.createElement('div');
    row.className = `nutrition-row${field.sub ? ' sub-row' : ''}`;

    const nameEl = document.createElement('span');
    nameEl.className = 'nut-name';
    nameEl.textContent = field.label;

    const valueEl = document.createElement('span');
    valueEl.className = 'nut-value';

    if (per100 == null) {
      valueEl.textContent = 'N/A';
    } else {
      const computed = per100 * factor;
      valueEl.textContent = `${
        computed < 0.1 ? computed.toFixed(2) : computed.toFixed(1)
      } ${field.unit}`;
    }

    row.appendChild(nameEl);
    row.appendChild(valueEl);
    container.appendChild(row);
  }
}

// let codeReader = null;
// let selectedDeviceId = null;
// let scannerActive = false;

// function initScanner() {

//   codeReader = new ZXing.BrowserMultiFormatReader();

//   codeReader.listVideoInputDevices()
//     .then(devices => {
//       if (!devices.length) return;
//       selectedDeviceId = devices[0].deviceId;

//       if (devices.length > 1) {
//         const select = $('sourceSelect');
//         devices.forEach(d => {
//           const opt = document.createElement('option');
//           opt.value = d.deviceId;
//           opt.text = d.label || `Caméra ${d.deviceId.slice(0, 6)}`;
//           select.appendChild(opt);
//         });
//         $('sourceSelectPanel').style.display = 'block';
//         select.onchange = () => { selectedDeviceId = select.value; };
//       }
//     })
//     .catch(err => console.warn('Scanner init error:', err));
// }

// function startScanner() {
//   if (scannerActive) return;
//   if (typeof ZXing === 'undefined') {
//     showError('La librairie ZXing n\'est pas encore chargée. Réessayez dans un instant.');
//     return;
//   }

//   navigator.mediaDevices.getUserMedia({ video: true })
//     .then(() => {
//       scannerActive = true;
//       $('statusDot').classList.add('active');
//       $('scanFrame').classList.add('visible');

//       codeReader.decodeFromVideoDevice(selectedDeviceId, 'video', (result, err) => {
//         if (result) {
//           const barcode = result.text;
//           stopScanner();
//           $('manualBarcode').value = barcode;
//           loadProduct(barcode);
//         }
//         if (err && !(err instanceof ZXing.NotFoundException)) {
//           console.warn('ZXing error:', err);
//         }
//       });
//     })
//     .catch(() => showError('Accès caméra refusé ou indisponible.'));
// }

// function stopScanner() {
//   if (codeReader) codeReader.reset();
//   scannerActive = false;
//   $('statusDot').classList.remove('active');
//   $('scanFrame').classList.remove('visible');
// }

// $('startButton').addEventListener('click', startScanner);

// $('resetButton').addEventListener('click', () => {
//   stopScanner();
//   $('manualBarcode').value = '';
//   showError('');
//   $('productCard').classList.remove('visible');
//   hideStaleWarning();
// });

// $('searchButton').addEventListener('click', () => {
//   const barcode = $('manualBarcode').value.trim();
//   if (barcode) loadProduct(barcode);
// });

// $('manualBarcode').addEventListener('keydown', e => {
//   if (e.key === 'Enter') {
//     const barcode = $('manualBarcode').value.trim();
//     if (barcode) loadProduct(barcode);
//   }
// });

// $('quantitySlider').addEventListener('input', e => {
//   updateSliderDisplay(parseFloat(e.target.value));
// });

// function loadZXing() {
//   const script = document.createElement('script');
//   script.src = 'https://unpkg.com/@zxing/library@latest/umd/index.min.js';
//   script.onload = () => initScanner();
//   script.onerror = () => {
//     $('startButton').disabled = true;
//     $('startButton').textContent = '✗ ZXing indisponible';
//     console.error('Impossible de charger ZXing depuis unpkg.com');
//   };
//   document.head.appendChild(script);
// }

// loadZXing();
