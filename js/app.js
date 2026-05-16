/* =====================================================================
   Castillos El Lobito — Formulario de reserva
   Lógica de validación, mensaje de WhatsApp y enlace de Google Calendar.
   JavaScript ES6+ vanilla. Sin dependencias externas.
   ===================================================================== */

'use strict';

/* ------------------------------------------------------------------ */
/* 0. Configuración — editar aquí si cambian los datos de la empresa  */
/* ------------------------------------------------------------------ */
const CONFIG = {
  // Número de WhatsApp de la empresa, en formato internacional SIN "+".
  // 34 = España. Para cambiar el destinatario, modificar solo esta línea.
  whatsappNumero: '34692963695',
  // Hora máxima de recogida del material (formato HH:MM).
  horaMaximaFin: '20:00'
};

/* ------------------------------------------------------------------ */
/* 1. Referencias al DOM                                              */
/* ------------------------------------------------------------------ */
const form          = document.getElementById('reserva-form');
const successScreen = document.getElementById('success-screen');
const submitBtn     = document.getElementById('submit-btn');
const resetBtn      = document.getElementById('reset-btn');
const waFallback    = document.getElementById('whatsapp-fallback');

/* Lista de campos de texto/select/textarea con su validador.           */
/* El orden importa: define el orden de scroll al primer error.          */
const CAMPOS = [
  { id: 'nombre',        validar: validarNombre },
  { id: 'telefono',      validar: validarTelefono },
  { id: 'dni',           validar: validarDni },
  { id: 'fecha',         validar: validarFecha },
  { id: 'horaInicio',    validar: validarHoraInicio },
  { id: 'horaFin',       validar: validarHoraFin },
  { id: 'tipoEvento',    validar: validarRequerido },
  { id: 'direccion',     validar: validarRequerido },
  { id: 'suelo',         validar: validarRequerido },
  { id: 'castillo',      validar: validarRequerido },
  { id: 'responsable',   validar: validarNombre }
];

/* Grupos de radio obligatorios.                                         */
const RADIOS = ['ubicacionTipo', 'enchufe', 'acceso'];

/* ------------------------------------------------------------------ */
/* 2. Funciones de validación                                         */
/*    Cada una devuelve "" si es válido, o el mensaje de error.        */
/* ------------------------------------------------------------------ */

function validarRequerido(valor) {
  return valor.trim() === '' ? 'Este campo es obligatorio.' : '';
}

function validarNombre(valor) {
  const v = valor.trim();
  if (v === '') return 'Este campo es obligatorio.';
  if (v.length < 3) return 'Debe tener al menos 3 caracteres.';
  return '';
}

function validarTelefono(valor) {
  const v = valor.trim();
  if (v === '') return 'Este campo es obligatorio.';
  // Se eliminan espacios, guiones y puntos para validar solo los dígitos.
  const limpio = v.replace(/[\s.\-]/g, '');
  // Acepta prefijo opcional +34 o 0034, seguido de 9 dígitos.
  if (!/^(\+34|0034)?\d{9}$/.test(limpio)) {
    return 'Introduce un teléfono español válido (9 dígitos).';
  }
  return '';
}

function validarDni(valor) {
  const v = valor.trim().toUpperCase();
  if (v === '') return 'Este campo es obligatorio.';

  const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const dniRegex = /^(\d{8})([A-Z])$/;          // DNI: 8 dígitos + letra
  const nieRegex = /^([XYZ])(\d{7})([A-Z])$/;   // NIE: X/Y/Z + 7 dígitos + letra

  let numero;
  let letra;

  if (dniRegex.test(v)) {
    const m = v.match(dniRegex);
    numero = parseInt(m[1], 10);
    letra = m[2];
  } else if (nieRegex.test(v)) {
    const m = v.match(nieRegex);
    // En el NIE la letra inicial se sustituye: X=0, Y=1, Z=2.
    const prefijo = { X: '0', Y: '1', Z: '2' }[m[1]];
    numero = parseInt(prefijo + m[2], 10);
    letra = m[3];
  } else {
    return 'Formato no válido. Debe ser un DNI (12345678A) o NIE (X1234567A).';
  }

  // La letra de control se calcula con el resto de dividir entre 23.
  if (letras[numero % 23] !== letra) {
    return 'La letra del DNI/NIE no es correcta. Revísalo.';
  }
  return '';
}

function validarFecha(valor) {
  if (valor.trim() === '') return 'Selecciona la fecha del evento.';
  // valor llega como "YYYY-MM-DD" desde el input date.
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(valor + 'T00:00:00');
  if (isNaN(fecha.getTime())) return 'Fecha no válida.';
  if (fecha < hoy) return 'La fecha no puede ser anterior a hoy.';
  return '';
}

function validarHoraInicio(valor) {
  return valor.trim() === '' ? 'Indica la hora de inicio.' : '';
}

function validarHoraFin(valor) {
  if (valor.trim() === '') return 'Indica la hora de fin.';
  const inicio = document.getElementById('horaInicio').value;
  if (valor > CONFIG.horaMaximaFin) {
    return 'La recogida es como máximo a las ' + CONFIG.horaMaximaFin + ' h.';
  }
  if (inicio && valor <= inicio) {
    return 'La hora de fin debe ser posterior a la de inicio.';
  }
  return '';
}

/* ------------------------------------------------------------------ */
/* 3. Pintar el estado de validación en pantalla                      */
/* ------------------------------------------------------------------ */

/* Aplica/quita el estado de error a un campo de texto, select o área. */
function marcarCampo(id, mensajeError) {
  const input  = document.getElementById(id);
  const wrapper = input.closest('.field');
  const errorEl = document.getElementById('error-' + id);

  if (mensajeError) {
    wrapper.classList.add('field--invalid');
    wrapper.classList.remove('field--valid');
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = mensajeError;
  } else {
    wrapper.classList.remove('field--invalid');
    wrapper.classList.add('field--valid');
    input.setAttribute('aria-invalid', 'false');
    errorEl.textContent = '';
  }
}

/* Valida un grupo de radio (sin selección = error). */
function marcarRadio(name, mostrar) {
  const wrapper = document.querySelector('[data-field="' + name + '"]');
  const errorEl = document.getElementById('error-' + name);
  const seleccionado = !!form.querySelector('input[name="' + name + '"]:checked');

  if (!seleccionado && mostrar) {
    wrapper.classList.add('field--invalid');
    errorEl.textContent = 'Selecciona una opción.';
    return false;
  }
  if (seleccionado) {
    wrapper.classList.remove('field--invalid');
    wrapper.classList.add('field--valid');
    errorEl.textContent = '';
  }
  return seleccionado;
}

/* Valida la casilla obligatoria de Términos y Condiciones. */
function marcarTerminos(mostrar) {
  const aceptado = document.getElementById('terminos').checked;
  const wrapper  = document.getElementById('field-terminos');
  const errorEl  = document.getElementById('error-terminos');

  if (!aceptado && mostrar) {
    wrapper.classList.add('checkbox-field--invalid');
    errorEl.textContent = 'Debes aceptar los Términos y Condiciones para reservar.';
    errorEl.classList.add('is-visible');
    return false;
  }
  if (aceptado) {
    wrapper.classList.remove('checkbox-field--invalid');
    errorEl.textContent = '';
    errorEl.classList.remove('is-visible');
  }
  return aceptado;
}

/* ------------------------------------------------------------------ */
/* 4. Validación en tiempo real (al perder el foco)                   */
/* ------------------------------------------------------------------ */
CAMPOS.forEach(function (campo) {
  const input = document.getElementById(campo.id);
  input.addEventListener('blur', function () {
    marcarCampo(campo.id, campo.validar(input.value));
  });
});

/* Revalida la hora de fin cuando cambia la de inicio. */
document.getElementById('horaInicio').addEventListener('change', function () {
  const horaFin = document.getElementById('horaFin');
  if (horaFin.value) {
    marcarCampo('horaFin', validarHoraFin(horaFin.value));
  }
});

/* Los grupos de radio se validan al cambiar la selección. */
RADIOS.forEach(function (name) {
  form.querySelectorAll('input[name="' + name + '"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      marcarRadio(name, false);
    });
  });
});

/* La casilla de términos se revalida al marcarla. */
document.getElementById('terminos').addEventListener('change', function () {
  marcarTerminos(false);
});

/* ------------------------------------------------------------------ */
/* 5. Validación completa del formulario                              */
/* ------------------------------------------------------------------ */
function validarFormulario() {
  let primerError = null;

  // Campos de texto / select / textarea.
  CAMPOS.forEach(function (campo) {
    const input   = document.getElementById(campo.id);
    const mensaje = campo.validar(input.value);
    marcarCampo(campo.id, mensaje);
    if (mensaje && !primerError) {
      primerError = input.closest('.field');
    }
  });

  // Grupos de radio.
  RADIOS.forEach(function (name) {
    const ok = marcarRadio(name, true);
    if (!ok && !primerError) {
      primerError = document.querySelector('[data-field="' + name + '"]');
    }
  });

  // Casilla de Términos y Condiciones.
  const terminosOk = marcarTerminos(true);
  if (!terminosOk && !primerError) {
    primerError = document.getElementById('field-terminos');
  }

  return primerError;
}

/* ------------------------------------------------------------------ */
/* 6. Recogida de datos del formulario                                */
/* ------------------------------------------------------------------ */
function obtenerDatos() {
  const valor = function (id) {
    return document.getElementById(id).value.trim();
  };
  const radio = function (name) {
    const sel = form.querySelector('input[name="' + name + '"]:checked');
    return sel ? sel.value : '';
  };

  return {
    nombre:        valor('nombre'),
    telefono:      valor('telefono'),
    dni:           valor('dni').toUpperCase(),
    fecha:         valor('fecha'),          // "YYYY-MM-DD"
    horaInicio:    valor('horaInicio'),     // "HH:MM"
    horaFin:       valor('horaFin'),        // "HH:MM"
    tipoEvento:    valor('tipoEvento'),
    direccion:     valor('direccion'),
    ubicacionTipo: radio('ubicacionTipo'),
    suelo:         valor('suelo'),
    enchufe:       radio('enchufe'),
    acceso:        radio('acceso'),
    castillo:      valor('castillo'),
    responsable:   valor('responsable'),
    observaciones: valor('observaciones'),
    marketing:     document.getElementById('marketing').checked
  };
}

/* ------------------------------------------------------------------ */
/* 7. Utilidades de fecha y texto                                     */
/* ------------------------------------------------------------------ */

/* Convierte "YYYY-MM-DD" a "DD/MM/YYYY". */
function fechaLegible(fechaISO) {
  const p = fechaISO.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}

/* Marca de tiempo de la aceptación legal: "DD/MM/YYYY a las HH:MM". */
function timestampAceptacion() {
  const ahora = new Date();
  const dd = String(ahora.getDate()).padStart(2, '0');
  const mm = String(ahora.getMonth() + 1).padStart(2, '0');
  const yyyy = ahora.getFullYear();
  const hh = String(ahora.getHours()).padStart(2, '0');
  const min = String(ahora.getMinutes()).padStart(2, '0');
  return { fecha: dd + '/' + mm + '/' + yyyy, hora: hh + ':' + min };
}

/* Formato exigido por Google Calendar: "YYYYMMDDTHHMMSS" (sin separadores). */
function formatearFechaCalendar(fechaISO, hora) {
  const fecha = fechaISO.replace(/-/g, '');
  const horaSinSep = hora.replace(':', '') + '00';
  return fecha + 'T' + horaSinSep;
}

/* Acorta un texto largo añadiendo "…" (para el título del evento). */
function truncar(texto, max) {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  return limpio.length > max ? limpio.slice(0, max - 1) + '…' : limpio;
}

/* ------------------------------------------------------------------ */
/* 8. Enlace de Google Calendar                                       */
/* ------------------------------------------------------------------ */
function generarEnlaceCalendar(data) {
  const fechaInicio = formatearFechaCalendar(data.fecha, data.horaInicio);
  const fechaFin    = formatearFechaCalendar(data.fecha, data.horaFin);

  const detalles = [
    'RESERVA — Castillos El Lobito',
    '',
    'Cliente: ' + data.nombre,
    'Teléfono: ' + data.telefono,
    'DNI/NIF: ' + data.dni,
    'Tipo de evento: ' + data.tipoEvento,
    '',
    'Material solicitado:',
    data.castillo,
    '',
    'Interior/Exterior: ' + data.ubicacionTipo,
    'Tipo de suelo: ' + data.suelo,
    'Enchufe cerca (≤20m): ' + data.enchufe,
    'Acceso para montaje: ' + data.acceso,
    'Responsable en el evento: ' + data.responsable,
    'Observaciones: ' + (data.observaciones || 'Ninguna')
  ].join('\n');

  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text',
    'Reserva — ' + data.nombre + ' (' + truncar(data.castillo, 40) + ')');
  url.searchParams.set('dates', fechaInicio + '/' + fechaFin);
  url.searchParams.set('details', detalles);
  url.searchParams.set('location', data.direccion);
  url.searchParams.set('ctz', 'Europe/Madrid');

  return url.toString();
}

/* ------------------------------------------------------------------ */
/* 9. Mensaje de WhatsApp                                             */
/* ------------------------------------------------------------------ */
function generarMensajeWhatsApp(data, enlaceCalendar) {
  const sello = timestampAceptacion();

  const lineas = [
    '🏰 *NUEVA RESERVA — Castillos El Lobito*',
    '',
    '👤 *CLIENTE*',
    'Nombre: ' + data.nombre,
    'Teléfono: ' + data.telefono,
    'DNI/NIF: ' + data.dni,
    '',
    '📅 *EVENTO*',
    'Fecha: ' + fechaLegible(data.fecha),
    'Horario: ' + data.horaInicio + ' – ' + data.horaFin,
    'Tipo: ' + data.tipoEvento,
    '',
    '📍 *UBICACIÓN*',
    'Dirección: ' + data.direccion,
    'Interior/Exterior: ' + data.ubicacionTipo,
    'Tipo de suelo: ' + data.suelo,
    'Enchufe cerca (≤20m): ' + data.enchufe,
    'Acceso para montaje: ' + data.acceso,
    '',
    '🎪 *SERVICIO SOLICITADO*',
    data.castillo,
    '',
    '👨‍👩‍👧 *RESPONSABLE EN EL EVENTO*',
    data.responsable,
    '',
    '📝 *OBSERVACIONES*',
    data.observaciones || 'Ninguna',
    '',
    '────────────────────',
    '✅ Términos y Condiciones aceptados el ' + sello.fecha +
      ' a las ' + sello.hora
  ];

  // Línea adicional solo si el cliente aceptó comunicaciones comerciales.
  if (data.marketing) {
    lineas.push('✅ Consentimiento de comunicaciones comerciales: Sí');
  }

  lineas.push(
    '',
    '────────────────────',
    '📆 *AÑADIR AL CALENDARIO:*',
    enlaceCalendar
  );

  return lineas.join('\n');
}

/* ------------------------------------------------------------------ */
/* 10. Envío del formulario                                           */
/* ------------------------------------------------------------------ */
form.addEventListener('submit', function (evento) {
  evento.preventDefault();

  const primerError = validarFormulario();

  // Si hay errores: scroll al primero y no abrir WhatsApp.
  if (primerError) {
    primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const foco = primerError.querySelector('input, select, textarea');
    if (foco) {
      foco.focus({ preventScroll: true });
    }
    return;
  }

  // Estado de "procesando" en el botón (feedback visual).
  submitBtn.setAttribute('disabled', 'disabled');
  submitBtn.textContent = 'Preparando WhatsApp…';

  // Construcción del mensaje y del enlace.
  const data           = obtenerDatos();
  const enlaceCalendar = generarEnlaceCalendar(data);
  const mensaje        = generarMensajeWhatsApp(data, enlaceCalendar);
  const urlWhatsApp    = 'https://wa.me/' + CONFIG.whatsappNumero +
                         '?text=' + encodeURIComponent(mensaje);

  // El enlace de reserva manual de la pantalla de éxito apunta a lo mismo.
  waFallback.href = urlWhatsApp;

  // Abrir WhatsApp. Se usa setTimeout para que el cambio de estado del
  // botón se pinte antes de que el navegador cambie de contexto.
  setTimeout(function () {
    window.open(urlWhatsApp, '_blank');
    mostrarExito();
  }, 150);
});

/* ------------------------------------------------------------------ */
/* 11. Pantalla de éxito y reinicio                                   */
/* ------------------------------------------------------------------ */
function mostrarExito() {
  form.classList.add('is-hidden');
  successScreen.classList.remove('is-hidden');
  successScreen.focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Se restaura el botón por si el cliente vuelve a reservar.
  submitBtn.removeAttribute('disabled');
  submitBtn.textContent = 'Confirmar reserva por WhatsApp';
}

resetBtn.addEventListener('click', function () {
  form.reset();

  // Limpia todos los estados de validación.
  document.querySelectorAll('.field').forEach(function (f) {
    f.classList.remove('field--valid', 'field--invalid');
  });
  document.querySelectorAll('.field__error').forEach(function (e) {
    e.textContent = '';
  });
  document.getElementById('field-terminos')
    .classList.remove('checkbox-field--invalid');
  document.getElementById('error-terminos').classList.remove('is-visible');

  successScreen.classList.add('is-hidden');
  form.classList.remove('is-hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ------------------------------------------------------------------ */
/* 12. Inicialización                                                 */
/* ------------------------------------------------------------------ */
(function init() {
  // El campo de fecha no admite días anteriores a hoy.
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  document.getElementById('fecha').setAttribute('min', yyyy + '-' + mm + '-' + dd);
})();
