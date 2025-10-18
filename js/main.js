const API = 'https://api.bluelytics.com.ar/v2/latest';
const INTERVALO_MS = 2000;

const txtPesos = document.getElementById('pesos');
const txtCotizacion = document.getElementById('cotizacion');
const divConversion = document.getElementById('conversion');
const chkActualizacion = document.getElementById('actualizacion');
const spanFechaHora = document.getElementById('fechaHora');

let intervalo = 0;

function inicializarEventos() {
  txtPesos.addEventListener('input', manejarEvento);
  txtCotizacion.addEventListener('input', manejarEvento);
  txtPesos.addEventListener('blur', manejarEvento);
  txtCotizacion.addEventListener('blur', manejarEvento);
  chkActualizacion.addEventListener('change', manejarEvento);
}

function manejarEvento(event) {
  const { type, target } = event;

  if (type === 'input') {
    convertirValor();
  }

  if (type === 'blur') {
    const valor = convertirNumero(target.value);
    if (!isNaN(valor)) {
      target.value = formatearNumero(valor);
    }
  }

  if (type === 'change' && target === chkActualizacion) {
    clearInterval(intervalo);
    if (target.checked) {
      actualizarCotizacion();
      intervalo = setInterval(actualizarCotizacion, INTERVALO_MS);
      txtCotizacion.disabled = true;
    } else {
      spanFechaHora.textContent = '';
      txtCotizacion.disabled = false;
    }
  }
}

function convertirValor() {
  const pesos = convertirNumero(txtPesos.value);
  const cotizacion = convertirNumero(txtCotizacion.value);

  if (!isNaN(pesos) && !isNaN(cotizacion) && cotizacion > 0) {
    const dolares = pesos / cotizacion;
    divConversion.textContent = `Valor Convertido a USD ${formatearNumero(dolares)}`;
  } else {
    divConversion.textContent = 'Valor Convertido a USD 0,00';
  }
}

function actualizarCotizacion() {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', API);

  xhr.addEventListener('load', () => {
    if (xhr.status === 200) {
      try {
        const data = JSON.parse(xhr.responseText);
        const valor = data.blue.value_sell;

        txtCotizacion.value = formatearNumero(valor);

        convertirValor();

        const fecha = new Date();
        spanFechaHora.textContent = `(${fecha.toLocaleString('es-AR')})`;
      } catch (e) {
        console.error('Error response:', e);
      }
    } else {
      console.warn('Error status HTTP:', xhr.status);
    }
  });

  xhr.addEventListener('error', e => {
    console.error('Error xhr (url o CORS):', e);
  });

  xhr.send();
}

function convertirNumero(str) {
  if (!str) return NaN;
  return str.includes(',')
    ? parseFloat(str.replace(/\./g, '').replace(',', '.'))
    : parseFloat(str);
}

function formatearNumero(nro) {
  return nro.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

inicializarEventos();
convertirValor();