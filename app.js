 // ===============================
//   SISTEMA DE INVENTARIO + REPARACIONES i Fix Tech
// ===============================

// --- Variables principales ---
const productsTable = document.getElementById("productsTable").querySelector("tbody");
const modal = document.getElementById("modal");
const saleModal = document.getElementById("saleModal");
const modalRepair = document.getElementById("modalRepair");
const productForm = document.getElementById("productForm");
const saleForm = document.getElementById("saleForm");
const repairForm = document.getElementById("repairForm");
const btnAdd = document.getElementById("btnAdd");
const btnCancel = document.getElementById("btnCancel");
const btnSell = document.getElementById("btnSell");
const btnSaleCancel = document.getElementById("btnSaleCancel");
const btnExport = document.getElementById("btnExport");
const btnRepair = document.getElementById("btnRepair");
const cancelRepair = document.getElementById("cancelRepair");
const lowList = document.getElementById("lowList");
const summary = document.getElementById("summary");
const searchInput = document.getElementById("search");
const saleProductSelect = document.getElementById("saleProduct");

// --- Nueva sección de ventas ---
let sidePanel = document.querySelector(".side");
sidePanel.appendChild(document.createElement("hr"));
let salesTitle = document.createElement("h4");
salesTitle.textContent = "📅 Ventas del día";
sidePanel.appendChild(salesTitle);

let salesListEl = document.createElement("div");
salesListEl.id = "salesList";
sidePanel.appendChild(salesListEl);

// Nuevo botón exportar ventas
let btnExportSales = document.createElement("button");
btnExportSales.textContent = "📤 Exportar ventas";
btnExportSales.id = "btnExportSales";
btnExportSales.className = "secondary";
sidePanel.appendChild(btnExportSales);

// --- Datos guardados ---
let products = JSON.parse(localStorage.getItem("products")) || [];
let sales = JSON.parse(localStorage.getItem("sales")) || [];
let repairs = JSON.parse(localStorage.getItem("repairs")) || [];

// --- Reinicio de ventas diario ---
function resetSalesDaily() {
  const lastReset = localStorage.getItem("lastResetDate");
  const today = new Date().toDateString();

  if (lastReset !== today) {
    sales = [];
    localStorage.setItem("sales", JSON.stringify(sales));
    localStorage.setItem("lastResetDate", today);
    console.log("Ventas reiniciadas automáticamente (nuevo día).");
  }
}
resetSalesDaily();

// ===============================
//   FUNCIONES PRINCIPALES
// ===============================

function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}
function saveSales() {
  localStorage.setItem("sales", JSON.stringify(sales));
}
function saveRepairs() {
  localStorage.setItem("repairs", JSON.stringify(repairs));
}

function renderProducts() {
  productsTable.innerHTML = "";
  lowList.innerHTML = "";

  const search = searchInput.value.toLowerCase();

  products
    .filter(p => p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search))
    .forEach((p, index) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.code}</td>
        <td>${p.name}</td>
        <td>${p.category || "-"}</td>
        <td>$${parseFloat(p.price).toFixed(2)}</td>
        <td>${p.stock}</td>
        <td>${p.ingreso || "-"}</td>
        <td>${p.salida || "-"}</td>
        <td>
          <button class="edit" data-index="${index}">✏️</button>
          <button class="delete" data-index="${index}">🗑️</button>
        </td>
      `;
      productsTable.appendChild(tr);

      if (p.stock <= p.minStock) {
        const li = document.createElement("li");
        li.textContent = `${p.name} (Stock: ${p.stock})`;
        lowList.appendChild(li);
      }
    });

  updateSummary();
  updateSaleOptions();
  renderSales();
}

// --- Resumen general ---
function updateSummary() {
  const today = new Date().toLocaleDateString();
  const todaySales = sales.filter(s => s.date === today || !s.date);
  const todayRepairs = repairs.filter(r => r.date === today);

  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + parseInt(p.stock || 0), 0);
  const totalValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);

  const totalSales = todaySales.reduce((sum, s) => sum + parseFloat(s.total), 0);
  const totalRepairs = todayRepairs.reduce((sum, r) => sum + parseFloat(r.price), 0);
  const totalDia = totalSales + totalRepairs;

  summary.innerHTML = `
    <p>🛠 Reparaciones: <strong>${todayRepairs.length}</strong></p>
    <p>🛒 Ventas de productos: <strong>${todaySales.length}</strong></p>
    <p>💰 Total del día: <strong>$${totalDia.toFixed(2)}</strong></p>
    <hr>
    <p>Total productos: <strong>${totalProducts}</strong></p>
    <p>Total unidades: <strong>${totalStock}</strong></p>
    <p>Valor total inventario: <strong>$${totalValue.toFixed(2)}</strong></p>
  `;
}

function updateSaleOptions() {
  saleProductSelect.innerHTML = "";
  products.forEach((p, index) => {
    const opt = document.createElement("option");
    opt.value = index;
    opt.textContent = `${p.name} (Stock: ${p.stock})`;
    saleProductSelect.appendChild(opt);
  });
}

// ===============================
//   MODAL PRODUCTOS
// ===============================

btnAdd.onclick = () => {
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("modalTitle").textContent = "Nuevo producto";
  productForm.reset();
  document.getElementById("pid").value = "";
};

btnCancel.onclick = () => modal.setAttribute("aria-hidden", "true");

productForm.onsubmit = e => {
  e.preventDefault();
  const pid = document.getElementById("pid").value;
  const code = document.getElementById("code").value.trim();
  const name = document.getElementById("name").value.trim();
  const category = document.getElementById("category").value.trim();
  const price = parseFloat(document.getElementById("price").value) || 0;
  const stock = parseInt(document.getElementById("stock").value) || 0;
  const minStock = parseInt(document.getElementById("minStock").value) || 0;
  const fechaIngreso = new Date().toLocaleDateString();

  if (pid) {
    products[pid] = { ...products[pid], code, name, category, price, stock, minStock };
  } else {
    products.push({
      code,
      name,
      category,
      price,
      stock,
      minStock,
      ingreso: fechaIngreso,
      salida: "-"
    });
  }

  saveProducts();
  renderProducts();
  modal.setAttribute("aria-hidden", "true");
};

productsTable.addEventListener("click", e => {
  if (e.target.classList.contains("edit")) {
    const index = e.target.dataset.index;
    const p = products[index];
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("modalTitle").textContent = "Editar producto";

    document.getElementById("pid").value = index;
    document.getElementById("code").value = p.code;
    document.getElementById("name").value = p.name;
    document.getElementById("category").value = p.category;
    document.getElementById("price").value = p.price;
    document.getElementById("stock").value = p.stock;
    document.getElementById("minStock").value = p.minStock;
  }

  if (e.target.classList.contains("delete")) {
    const index = e.target.dataset.index;
    if (confirm("¿Eliminar este producto?")) {
      products.splice(index, 1);
      saveProducts();
      renderProducts();
    }
  }
});

// ===============================
//   MODAL DE VENTAS
// ===============================

btnSell.onclick = () => saleModal.setAttribute("aria-hidden", "false");
btnSaleCancel.onclick = () => saleModal.setAttribute("aria-hidden", "true");

saleForm.onsubmit = e => {
  e.preventDefault();

  const productIndex = saleProductSelect.value;
  const qty = parseInt(document.getElementById("saleQty").value);

  if (productIndex === "" || isNaN(qty) || qty <= 0) return alert("Datos inválidos");

  const product = products[productIndex];
  if (product.stock < qty) return alert("Stock insuficiente");

  product.stock -= qty;
  product.salida = new Date().toLocaleDateString();

  const total = (product.price * qty).toFixed(2);
  const fechaVenta = new Date().toLocaleDateString();

  sales.push({
    id: Date.now(),
    type: "producto",
    name: product.name,
    qty,
    price: product.price,
    total,
    date: fechaVenta
  });

  saveProducts();
  saveSales();
  renderProducts();

  saleModal.setAttribute("aria-hidden", "true");
};

// ===============================
//   MODAL DE REPARACIONES
// ===============================

btnRepair.onclick = () => {
  modalRepair.setAttribute("aria-hidden", "false");
  modalRepair.style.display = "flex";
};

cancelRepair.onclick = () => {
  modalRepair.setAttribute("aria-hidden", "true");
  modalRepair.style.display = "none";
  repairForm.reset();
};

repairForm.onsubmit = e => {
  e.preventDefault();

  const client = document.getElementById("rClient").value.trim();
  const desc = document.getElementById("rDesc").value.trim();
  const price = parseFloat(document.getElementById("rPrice").value);

  if (!client || !desc || isNaN(price) || price <= 0) {
    alert("Por favor completa todos los campos correctamente.");
    return;
  }

  const repair = {
    id: Date.now(),
    client,
    desc,
    price,
    date: new Date().toLocaleDateString(),
  };

  repairs.push(repair);
  saveRepairs();

  // Agregar al registro de ventas
  const sale = {
    id: Date.now(),
    type: "reparacion",
    name: `${desc} (${client})`,
    qty: 1,
    price: price,
    total: price,
    date: repair.date,
  };

  sales.push(sale);
  saveSales();

  alert(`Reparación registrada para ${client} — $${price.toFixed(2)}`);

  repairForm.reset();
  modalRepair.style.display = "none";
  modalRepair.setAttribute("aria-hidden", "true");

  renderProducts();
};

// ===============================
//   HISTORIAL DE VENTAS DEL DÍA
// ===============================

function renderSales() {
  salesListEl.innerHTML = "";

  if (sales.length === 0) {
    salesListEl.innerHTML = "<p class='no-sales'>No hay ventas hoy.</p>";
    return;
  }

  const today = new Date().toLocaleDateString();
  const todaySales = sales.filter(s => s.date === today);

  const list = document.createElement("ul");
  list.className = "sales-list";

  todaySales.forEach(s => {
    const li = document.createElement("li");
    li.textContent = `${s.type === "reparacion" ? "🛠" : "🛒"} ${s.name} = $${s.total}`;
    list.appendChild(li);
  });

  const totalDia = todaySales.reduce((sum, s) => sum + parseFloat(s.total), 0);
  const totalEl = document.createElement("p");
  totalEl.innerHTML = `<strong>Total vendido hoy: $${totalDia.toFixed(2)}</strong>`;

  salesListEl.appendChild(list);
  salesListEl.appendChild(totalEl);
}

// ===============================
//   EXPORTAR CSV (Inventario)
// ===============================

btnExport.onclick = () => {
  if (!products.length) return alert("No hay productos para exportar.");

  const csvContent = [
    ["Código", "Nombre", "Categoría", "Precio", "Cantidad", "Ingreso", "Salida"],
    ...products.map(p => [
      p.code,
      p.name,
      p.category,
      p.price,
      p.stock,
      p.ingreso,
      p.salida
    ])
  ]
    .map(e => e.join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "inventario_iFixTech.csv";
  link.click();
};

// ===============================
//   EXPORTAR CSV (Ventas del día)
// ===============================

btnExportSales.onclick = () => {
  if (!sales.length) return alert("No hay ventas registradas hoy.");

  const csvContent = [
    ["Fecha", "Tipo", "Producto/Reparación", "Cantidad", "Precio Unitario", "Total"],
    ...sales.map(s => [s.date, s.type, s.name, s.qty, s.price, s.total])
  ]
    .map(e => e.join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `ventas_${new Date().toLocaleDateString().replace(/\//g, "-")}.csv`;
  link.click();
};

// ===============================
//   BÚSQUEDA Y RENDER
// ===============================
searchInput.oninput = renderProducts;
renderProducts();


