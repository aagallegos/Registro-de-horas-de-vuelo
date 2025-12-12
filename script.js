
const API_URL = "https://script.google.com/macros/s/AKfycbx1RmogJC9gufqHCmEWMVTzFY7NSxgRMjQRpWtE-0VRoZO5Vm694YqHJuBPbzGwvTd3qA/exec";
async function inicializarAutorizacion() {
  // Abrir el WebApp de Google para que el usuario se autentique
  window.open(API_URL, "_blank");
}

const tabla = document.getElementById("tabla28").querySelector("tbody");
const infoFilas = document.getElementById("infoFilas");
const btnAgregarFila = document.getElementById("btnAgregarFila");

const modalFondo = document.getElementById("modalFondo");
const modalEditor = document.getElementById("modalEditor");

let celdaActiva = null;
let longPressTimer = null;
let contadorFilas = 0;

function actualizarTextoFilas() {
  infoFilas.textContent = contadorFilas + " filas";
}

function crearFilaBase() {
  contadorFilas++;
  const tr = document.createElement("tr");

  for (let col = 1; col <= 28; col++) {
    const td = document.createElement("td");
    td.setAttribute("contenteditable", "true");
    td.textContent = ``;
    tr.appendChild(td);
  }

  tabla.appendChild(tr);
  actualizarTextoFilas();
}

function ajustarAlineacionCol56(cell) {
  const col = cell.cellIndex + 1;
  if (col !== 5 && col !== 6) return;
  cell.classList.remove("col56-izq");
  if (cell.scrollWidth > cell.clientWidth + 1) {
    cell.classList.add("col56-izq");
  }
}

const textosFinales = ["", "PILOTO COMERCIAL", "HABILITACIÓN INSTRUMENTAL", "HABILITACIÓN MULTIMOTOR", "INSTRUCTOR DE VUELO"];

function insertarFilasFinales() {

  const existentes = document.querySelectorAll(".fila-final");
  if (existentes.length > 0) {
    recalcularTodosLosTotales();
    return;
  }

  textosFinales.forEach((txt, index) => {
    const tr = document.createElement("tr");
    tr.classList.add("fila-final");
    tr.classList.add("fila-final-" + index);

    const td1 = document.createElement("td");
    td1.colSpan = 4;
    td1.textContent = txt;
    td1.style.fontWeight = "bold";
    td1.style.background = "#f0f0f0";
    td1.style.height = "40px";
    td1.style.fontSize = "1.2em";
    td1.style.textAlign = "center";
    tr.appendChild(td1);

    if (index === 0) {

      const tdTotal = document.createElement("td");
      tdTotal.rowSpan = 5;
      tdTotal.colSpan = 2;
      tdTotal.textContent = "TOTAL DE HORAS";
      tdTotal.style.fontWeight = "bold";
      tdTotal.style.fontSize = "1.2em";
      tdTotal.style.background = "#f0f0f0";
      tdTotal.style.textAlign = "center";
      tdTotal.style.verticalAlign = "middle";
      tr.appendChild(tdTotal);

      for (let col = 7; col <= 28; col++) {
        const td = document.createElement("td");
        td.textContent = "";
        if (col % 2 === 1) td.classList.add("total-horas-" + col);
        else td.classList.add("total-minutos-" + col);
        td.style.fontWeight = "normal";
        td.style.fontSize = "1.2em";
        td.style.textAlign = "center";
        tr.appendChild(td);
      }

    } else {
      for (let col = 7; col <= 28; col++) {
        const td = document.createElement("td");
        td.textContent = "";
        td.style.fontSize = "1.2em";
        tr.appendChild(td);
      }
    }

    tabla.appendChild(tr);
  });

  recalcularTodosLosTotales();
}

function sumarPar(cH, cM) {
  let totalH = 0;
  let totalM = 0;

  tabla.querySelectorAll("tr:not(.fila-final)").forEach(tr => {
    const hCell = tr.children[cH - 1];
    const mCell = tr.children[cM - 1];
    let h = parseInt(hCell.textContent);
    let m = parseInt(mCell.textContent);
    if (!isNaN(h)) totalH += h;
    if (!isNaN(m)) totalM += m;
  });

  totalH += Math.floor(totalM / 60);
  totalM = totalM % 60;

  return {
    horas: String(totalH).padStart(2, "0"),
    minutos: String(totalM).padStart(2, "0")
  };
}

function recalcularTodosLosTotales() {
  for (let col = 7; col <= 27; col += 2) {
    const hCol = col;
    const mCol = col + 1;
    const resultado = sumarPar(hCol, mCol);
    const cH = document.querySelector(".total-horas-" + hCol);
    const cM = document.querySelector(".total-minutos-" + mCol);
    if (cH) cH.textContent = resultado.horas;
    if (cM) cM.textContent = resultado.minutos;
  }

  const filasFinales = document.querySelectorAll(".fila-final");
  const primeraFila = filasFinales[0];

  filasFinales.forEach((fila, index) => {
    if (index === 0) return;

    for (let col = 1; col < fila.children.length; col += 2) {
      const celdaHoras = fila.children[col];
      const celdaMin = fila.children[col + 1];

      if (!celdaHoras.dataset.inputHoras) continue;

      let hUser = parseInt(celdaHoras.dataset.inputHoras);
      if (isNaN(hUser)) continue;

      const baseHourIdx = col + 1;
      const baseMinIdx = col + 2;

      let hBase = parseInt(primeraFila.children[baseHourIdx].textContent) || 0;
      let mBase = parseInt(primeraFila.children[baseMinIdx].textContent) || 0;

      let totalUserMin = hUser * 60;
      let totalBaseMin = hBase * 60 + mBase;

      let resultMin = totalUserMin - totalBaseMin;
      if (resultMin < 0) resultMin = 0;

      const rH = Math.floor(resultMin / 60);
      const rM = resultMin % 60;

      celdaHoras.textContent = rH;
      celdaMin.textContent = String(rM).padStart(2, "0");

      celdaHoras.classList.add("celda-editada");
      let existente = celdaHoras.querySelector(".triangulo");
      if (!existente) {
        const tri = document.createElement("div");
        tri.classList.add("triangulo");
        celdaHoras.appendChild(tri);
      }
    }
  });
}

function crearFila() {

  contadorFilas++;

  const tr = document.createElement("tr");

  for (let col = 1; col <= 28; col++) {
    const td = document.createElement("td");
    td.setAttribute("contenteditable", "true");
    td.textContent = "";
    tr.appendChild(td);
  }

  const primeraFinal = document.querySelector(".fila-final");
  tabla.insertBefore(tr, primeraFinal);

  actualizarTextoFilas();
  recalcularTodosLosTotales();
}

for (let i = 0; i < 100; i++) crearFilaBase();
insertarFilasFinales();

btnAgregarFila.addEventListener("click", crearFila);

tabla.addEventListener("dblclick", function (e) {
  const cell = e.target;
  if (cell.tagName !== "TD" || cell.closest(".fila-final") || cell.cellIndex !== 0) return;

  const hoy = new Date();
  const dd = String(hoy.getDate()).padStart(2, "0");
  const mm = String(hoy.getMonth() + 1).padStart(2, "0");
  const yyyy = hoy.getFullYear();
  cell.textContent = `${dd}/${mm}/${yyyy}`;
  recalcularTodosLosTotales();
});

tabla.addEventListener("input", function (e) {
  const cell = e.target;
  if (cell.closest(".fila-final")) return;
  const col = cell.cellIndex + 1;

  if (col === 2) {
    let limpio = cell.textContent.replace(/\s+/g, "");
    if (/^\d+$/.test(limpio)) cell.textContent = "OB-" + limpio;
    colocarCursorAlFinal(cell);
    return;
  }

  if (col === 4 || col >= 7) {
    let digits = cell.textContent.replace(/\D/g, "");
    if (digits.length === 0) {
      cell.textContent = "";
      recalcularTodosLosTotales();
      return;
    }
    if (digits.length > 2) digits = digits.slice(0, 2);
    cell.textContent = digits;
    colocarCursorAlFinal(cell);
    recalcularTodosLosTotales();
  }

  ajustarAlineacionCol56(cell);
});

tabla.addEventListener("blur", function (e) {
  const cell = e.target;
  if (!cell || cell.tagName !== "TD") return;

  const esFilaFinal = cell.closest(".fila-final");
  const col = cell.cellIndex + 1;

  // FORMATO FECHA (columna 1)
  if (!esFilaFinal && col === 1) {
    let raw = cell.textContent.trim();
    if (!raw) return;

    let nums = raw.replace(/\D+/g, " ").trim().split(" ").filter(n => n.length > 0);

    if (nums.length === 0) return;

    let day = 1, month = 1, year = 2000;

    if (nums.length === 3) {
      day = parseInt(nums[0]);
      month = parseInt(nums[1]);
      let y = parseInt(nums[2]);
      year = y < 100 ? 2000 + y : y;
    }
    else if (nums.length === 1 && nums[0].length === 6) {
      const n = nums[0];
      day = parseInt(n.slice(0, 2));
      month = parseInt(n.slice(2, 4));
      year = parseInt("20" + n.slice(4, 6));
    }
    else if (nums.length === 1 && nums[0].length === 8) {
      const n = nums[0];
      day = parseInt(n.slice(0, 2));
      month = parseInt(n.slice(2, 4));
      year = parseInt(n.slice(4, 8));
    } else {
      if (nums.length >= 1) day = parseInt(nums[0]);
      if (nums.length >= 2) month = parseInt(nums[1]);
      if (nums.length >= 3) {
        let y = parseInt(nums[2]);
        year = y < 100 ? 2000 + y : y;
      }
    }

    if (isNaN(day) || day < 1 || day > 31) day = 1;
    if (isNaN(month) || month < 1 || month > 12) month = 1;

    const dd = String(day).padStart(2, "0");
    const mm = String(month).padStart(2, "0");

    cell.textContent = `${dd}/${mm}/${year}`;
    return;
  }

  if (esFilaFinal) return;

  // COLUMNAS 5 y 6 → formato SPCL - SPCL mayúsculas
  if (col === 5 || col === 6) {
    let txt = cell.textContent.toUpperCase().replace(/-/g, " ");
    txt = txt.replace(/\s+/g, " ").trim();
    cell.textContent = txt.split(" ").join(" - ");
    ajustarAlineacionCol56(cell);
    return;
  }

  // Columnas numéricas → 2 dígitos
  if (col === 4 || col >= 7) {
    let digits = cell.textContent.replace(/\D/g, "");
    if (digits.length === 0) {
      cell.textContent = "";
      recalcularTodosLosTotales();
      return;
    }
    if (digits.length > 2) digits = digits.slice(0, 2);
    if (digits.length === 1) digits = "0" + digits;
    cell.textContent = digits;
  }

  recalcularTodosLosTotales();
}, true);


/*  
==========================================================
🚨 CORREGIDO: AHORA EL MODAL SIEMPRE MUESTRA EL INPUT ORIGINAL
SI EXISTE dataset.inputHoras
==========================================================
*/
tabla.addEventListener("mousedown", function (e) {
  const cell = e.target;
  if (!cell || cell.tagName !== "TD") return;

  const colIndex = cell.cellIndex;
  const esFilaFinal = cell.closest(".fila-final");

  clearTimeout(longPressTimer);

  longPressTimer = setTimeout(() => {

    // LONG PRESS en columna 1 → copiar fila anterior
    if (colIndex === 0 && !esFilaFinal) {
      const filaActual = cell.parentElement;
      const filaAnterior = filaActual.previousElementSibling;
      if (!filaAnterior || filaAnterior.classList.contains("fila-final")) return;

      const hoy = new Date();
      const dd = String(hoy.getDate()).padStart(2, "0");
      const mm = String(hoy.getMonth() + 1).padStart(2, "0");
      const yyyy = hoy.getFullYear();
      filaActual.children[0].textContent = `${dd}/${mm}/${yyyy}`;

      for (let c = 1; c <= 5; c++) {
        filaActual.children[c].textContent = filaAnterior.children[c].textContent;
        if (c === 4 || c === 5) ajustarAlineacionCol56(filaActual.children[c]);
      }

      recalcularTodosLosTotales();
      return;
    }

    // LONG PRESS en col 5/6 o fila final → abrir modal
    const col = colIndex + 1;
    if (col === 5 || col === 6 || esFilaFinal) {
      celdaActiva = cell;

      if (esFilaFinal && cell.dataset.inputHoras) {
        modalEditor.textContent = cell.dataset.inputHoras;
      } else {
        modalEditor.textContent = cell.textContent;
      }

      modalFondo.style.display = "flex";
      setTimeout(() => colocarCursorAlFinal(modalEditor), 30);
    }

  }, 550);
});

tabla.addEventListener("mouseup", () => clearTimeout(longPressTimer));
tabla.addEventListener("mouseleave", () => clearTimeout(longPressTimer));


modalFondo.addEventListener("click", function (e) {
  if (!celdaActiva) return;
  if (modalEditor.contains(e.target)) return;

  const esFilaFinal = celdaActiva.closest(".fila-final");
  const colIndex = celdaActiva.cellIndex;

  if (esFilaFinal) {
    const filasFinales = document.querySelectorAll(".fila-final");
    const primeraFila = filasFinales[0];
    const filaActual = celdaActiva.parentElement;

    let hourIdx = colIndex % 2 === 1 ? colIndex : colIndex - 1;

    if (filaActual !== primeraFila && hourIdx >= 1) {

      const minutesIdx = hourIdx + 1;

      let hUser = parseInt(modalEditor.textContent.trim());
      if (isNaN(hUser)) hUser = 0;

      const celdaHoras = filaActual.children[hourIdx];
      const celdaMinutos = filaActual.children[minutesIdx];

      celdaHoras.dataset.inputHoras = hUser;

      const baseHourIdx = hourIdx + 1;
      const baseMinIdx = minutesIdx + 1;

      const hBaseCell = primeraFila.children[baseHourIdx];
      const mBaseCell = primeraFila.children[baseMinIdx];

      const hBase = hBaseCell ? (parseInt(hBaseCell.textContent) || 0) : 0;
      const mBase = mBaseCell ? (parseInt(mBaseCell.textContent) || 0) : 0;

      let totalUserMin = hUser * 60;
      let totalBaseMin = hBase * 60 + mBase;

      let resultMin = totalUserMin - totalBaseMin;
      if (resultMin < 0) resultMin = 0;

      let rH = Math.floor(resultMin / 60);
      let rM = resultMin % 60;

      celdaHoras.textContent = rH;
      celdaMinutos.textContent = String(rM).padStart(2, "0");

      celdaHoras.classList.add("celda-editada");
      const existente = celdaHoras.querySelector(".triangulo");
      if (!existente) {
        const tri = document.createElement("div");
        tri.classList.add("triangulo");
        celdaHoras.appendChild(tri);
      }

      recalcularTodosLosTotales();

    } else {
      let txt = modalEditor.textContent;
      celdaActiva.textContent = txt;
      ajustarAlineacionCol56(celdaActiva);
    }
} else {
    let txt = modalEditor.textContent.trim();

    // 🟢 Formateo especial para columnas 5 y 6
    const col = celdaActiva.cellIndex + 1;
    if (col === 5 || col === 6) {
        txt = txt.toUpperCase();            // ← convertir a MAYÚSCULAS
        txt = txt.replace(/-/g, " ");       // quitar guiones previos
        txt = txt.replace(/\s+/g, " ").trim();

        const partes = txt.split(" ").filter(p => p.length > 0);
        txt = partes.join(" - ");           // insertar guiones correctamente
    }

    celdaActiva.textContent = txt;
    ajustarAlineacionCol56(celdaActiva);
}


  modalFondo.style.display = "none";
  celdaActiva = null;
});

function colocarCursorAlFinal(cell) {
  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(cell);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}

/* === FORMATEO AUTOMÁTICO DE FECHA EN COLUMNA 1 === */
tabla.addEventListener("blur", function (e) {
    const cell = e.target;

    if (cell.tagName !== "TD") return;
    if (cell.closest(".fila-final")) return;
    if (cell.cellIndex !== 0) return; // SOLO columna 1

    let raw = cell.textContent.trim();
    if (!raw) return;

    // Convertir cualquier símbolo en espacios
    let nums = raw.replace(/\D+/g, " ")
                  .trim()
                  .split(" ")
                  .filter(n => n.length > 0);

    if (nums.length === 0) return;

    let day = 1, month = 1, year = 2000;

    /* === CASOS PRINCIPALES === */

    // Caso: "12 5 25"
    if (nums.length === 3) {
        day = parseInt(nums[0]);
        month = parseInt(nums[1]);
        let y = parseInt(nums[2]);
        year = y < 100 ? 2000 + y : y;
    }

    // Caso: "311220" (6 dígitos)
    else if (nums.length === 1 && nums[0].length === 6) {
        let n = nums[0];
        day = parseInt(n.slice(0, 2));
        month = parseInt(n.slice(2, 4));
        year = parseInt("20" + n.slice(4, 6));
    }

    // Caso: "31122025" (8 dígitos)
    else if (nums.length === 1 && nums[0].length === 8) {
        let n = nums[0];
        day = parseInt(n.slice(0, 2));
        month = parseInt(n.slice(2, 4));
        year = parseInt(n.slice(4, 8));
    }

    // Caso: "1 1", "1/12/23", etc.
    else {
        if (nums.length >= 1) day = parseInt(nums[0]);
        if (nums.length >= 2) month = parseInt(nums[1]);
        if (nums.length >= 3) {
            let y = parseInt(nums[2]);
            year = y < 100 ? 2000 + y : y;
        }
    }

    /* === CORRECCIONES DE SEGURIDAD === */
    if (isNaN(day) || day < 1 || day > 31) day = 1;
    if (isNaN(month) || month < 1 || month > 12) month = 1;
    if (isNaN(year)) year = 2000;

    /* === FORMATEO FINAL === */
    const dd = String(day).padStart(2, "0");
    const mm = String(month).padStart(2, "0");
    const yyyy = year;

    cell.textContent = `${dd}/${mm}/${yyyy}`;
}, true);  // <— IMPORTANTÍSIMO: captura TRUE evita ser bloqueado por otros blur




// --- CAMBIO DE PANTALLAS ---
const pantallaMenu = document.getElementById("pantallaMenu");
const pantallaTabla = document.getElementById("pantallaTabla");

document.getElementById("btnLibreta").addEventListener("click", () => {
  pantallaMenu.style.display = "none";
  pantallaTabla.style.display = "block";
});

document.getElementById("btnHoras").addEventListener("click", () => {
  alert("Sección en desarrollo");
});

document.getElementById("btnExperiencia").addEventListener("click", () => {
  alert("Sección en desarrollo");
});

const btnTema = document.getElementById("btnTema");
btnTema.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

const btnBack = document.getElementById("btnBack");

btnBack.addEventListener("click", () => {
  pantallaMenu.style.display = "flex";
  pantallaTabla.style.display = "none";
});

// --- MODAL DE BORRADO ---
const btnBorrarTabla = document.getElementById("btnBorrarTabla");
const modalConfirmacionFondo = document.getElementById("modalConfirmacionFondo");
const btnConfirmarBorrado = document.getElementById("btnConfirmarBorrado");
const btnCancelarBorrado = document.getElementById("btnCancelarBorrado");

btnBorrarTabla.addEventListener("click", () => {
  document.getElementById("modalConfirmacionFondo").classList.add("mostrar");
});

document.getElementById("btnCancelarBorrado").addEventListener("click", () => {
  document.getElementById("modalConfirmacionFondo").classList.remove("mostrar");
});

document.getElementById("btnConfirmarBorrado").addEventListener("click", () => {

  const filas = tabla.querySelectorAll("tr:not(.fila-final)");

  filas.forEach(tr => {
    for (let td of tr.children) {
      td.textContent = "";
    }
  });

  recalcularTodosLosTotales();

  document.getElementById("modalConfirmacionFondo").classList.remove("mostrar");
});

const btnIrAbajo = document.getElementById("btnIrAbajo");
const tablaWrapper = document.querySelector(".table-wrapper");
let ultimaFilaEditada = null;

// Detectar última fila editada
document.addEventListener("input", (e) => {
  if (e.target.tagName === "TD") {
    ultimaFilaEditada = e.target.parentElement;
  }
});

tablaWrapper.lastScrollPos = 0;

tablaWrapper.addEventListener("scroll", () => {
  const scrollTop = tablaWrapper.scrollTop;
  const maxScroll = tablaWrapper.scrollHeight - tablaWrapper.clientHeight;

  // si está arriba → no mostrar
  if (scrollTop < 40) {
    btnIrAbajo.style.display = "none";
    return;
  }

  // si está abajo → no mostrar
  if (scrollTop > maxScroll - 40) {
    btnIrAbajo.style.display = "none";
    return;
  }

  // mostrar
  btnIrAbajo.style.display = "flex";

  // dirección del scroll → cambiar icono
  if (scrollTop > tablaWrapper.lastScrollPos) {
    btnIrAbajo.classList.remove("ir-arriba");
    btnIrAbajo.classList.add("ir-abajo");
  } else {
    btnIrAbajo.classList.remove("ir-abajo");
    btnIrAbajo.classList.add("ir-arriba");
  }

  tablaWrapper.lastScrollPos = scrollTop;
});

// Acción del botón
btnIrAbajo.addEventListener("click", () => {

  // ↓ ir abajo
  if (btnIrAbajo.classList.contains("ir-abajo")) {
    tablaWrapper.scrollTo({
      top: tablaWrapper.scrollHeight,
      behavior: "smooth"
    });
    return;
  }

  // ↑ ir a última fila editada
  if (ultimaFilaEditada) {
    tablaWrapper.scrollTo({
      top: ultimaFilaEditada.offsetTop - 20,
      behavior: "smooth"
    });
  } else {
    tablaWrapper.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }
});


/* ============================================================
   🔵 2) LEER TODA LA TABLA (solo filas normales)
   ============================================================ */
function leerTabla() {
  const tabla28 = document.getElementById("tabla28");
  const filas = Array.from(tabla28.querySelectorAll("tbody tr:not(.fila-final)"));

  return filas.map(tr => {
    return Array.from(tr.cells).map(td => td.innerText.trim());
  });
}



/* ============================================================
   🔵 3) ESCRIBIR DATOS EN LA TABLA
   ============================================================ */
function escribirTabla(datos) {
  const tabla28 = document.getElementById("tabla28");
  const tbody = tabla28.querySelector("tbody");

  // Asegurar suficientes filas base
  while (tbody.querySelectorAll("tr:not(.fila-final)").length < datos.length) {
    crearFilaBase(); // usa tu propia función existente
  }

  const filas = Array.from(tbody.querySelectorAll("tr:not(.fila-final)"));

  datos.forEach((filaDatos, i) => {
    if (!filas[i]) return;
    filaDatos.forEach((valor, j) => {
      if (filas[i].cells[j]) {
        filas[i].cells[j].innerText = valor;
      }
    });
  });

  recalcularTodosLosTotales();
}



/* ============================================================
   🔵 4) FUNCIONES PARA GUARDAR Y CARGAR EN GOOGLE DRIVE
   ============================================================ */
let guardando = false; 
let ultimoCambio = 0;

async function guardarEnDrive() {
  if (guardando) return;
  guardando = true;

  const datos = leerTabla();
  const payload = { tabla: datos };

  try {
    await fetch(API_URL, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload)
    });
    console.log("✔ Datos guardados automáticamente en Drive");
  } catch (err) {
    console.error("❌ Error guardando en Drive", err);
  }

  guardando = false;
}

async function cargarDesdeDrive() {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();

    if (json.tabla && Array.isArray(json.tabla)) {
      escribirTabla(json.tabla);
      console.log("✔ Datos cargados desde Drive");
    }
  } catch (err) {
    console.error("❌ Error cargando datos del Drive", err);
  }
}



/* ============================================================
   🔵 5) AUTO-GUARDADO AL EDITAR CELDAS (tipo Google Sheets)
   ============================================================ */
let autoSaveTimer = null;

tabla.addEventListener("input", function(e) {
  const cell = e.target;
  if (!cell || cell.closest(".fila-final")) return;

  // esperar 1 segundo desde el último cambio
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    guardarEnDrive();
  }, 1000);
});



/* ============================================================
   🔵 6) CARGAR DATOS AUTOMÁTICAMENTE AL ENTRAR A LA PANTALLA
   ============================================================ */
window.addEventListener("load", () => {
  inicializarAutorizacion();

  // esperar 1 segundo para que el token se establezca
  setTimeout(() => {
    cargarDesdeDrive();
  }, 1000);
});


