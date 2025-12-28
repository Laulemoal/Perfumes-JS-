// === 1) Referencias a elementos del DOM ===
const saleForm = document.getElementById("saleForm");
const saleId = document.getElementById("saleId");
const perfume = document.getElementById("perfume");
const customer = document.getElementById("customer");
const qty = document.getElementById("qty");
const price = document.getElementById("price");

const salesTbody = document.getElementById("salesTbody");
const search = document.getElementById("search");
const summary = document.getElementById("summary");

const cancelBtn = document.getElementById("cancelBtn");

// === 2) Persistencia: LocalStorage ===
const STORAGE_KEY = "perfume_sales_v1";

function loadSales() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    } catch {
        return [];
    }
}

function saveSales(sales) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
}

// Estado en memoria
let sales = loadSales();

// === 3) Helpers ===
function money(n) {
    return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(n);
}

function nowISO() {
    return new Date().toISOString();
}

// === 4) Render (Read) ===
function renderSales() {
    const term = search.value.trim().toLowerCase();

    const filtered = sales.filter(s =>
        s.perfume.toLowerCase().includes(term) ||
        s.customer.toLowerCase().includes(term)
    );

    salesTbody.innerHTML = "";

    filtered.forEach(s => {
        const total = s.qty * s.price;

        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${s.perfume}</td>
      <td>${s.customer}</td>
      <td>${s.qty}</td>
      <td>${money(s.price)}</td>
      <td><b>${money(total)}</b></td>
      <td>${new Date(s.createdAt).toLocaleString("es-AR")}</td>
      <td class="actions">
        <button data-action="edit" data-id="${s.id}">Editar</button>
        <button data-action="delete" data-id="${s.id}" class="secondary">Borrar</button>
      </td>
    `;
        salesTbody.appendChild(tr);
    });

    const totalVentas = filtered.reduce((acc, s) => acc + (s.qty * s.price), 0);
    summary.textContent = `Registros: ${filtered.length} | Total (filtrado): ${money(totalVentas)}`;
}

// === 5) Create / Update ===
function resetForm() {
    saleId.value = "";
    saleForm.reset();
    qty.value = 1;
    perfume.focus();
}

saleForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = {
        perfume: perfume.value.trim(),
        customer: customer.value.trim(),
        qty: Number(qty.value),
        price: Number(price.value),
    };

    // Validaciones mínimas
    if (!data.perfume || !data.customer) return;
    if (!Number.isFinite(data.qty) || data.qty < 1) return;
    if (!Number.isFinite(data.price) || data.price < 0) return;

    const id = saleId.value;

    if (id) {
        // UPDATE
        sales = sales.map(s => s.id === id ? { ...s, ...data } : s);
    } else {
        // CREATE
        sales.unshift({
            id: crypto.randomUUID(),
            ...data,
            createdAt: nowISO(),
        });
    }

    saveSales(sales);
    renderSales();
    resetForm();
});

// Cancelar edición
cancelBtn.addEventListener("click", resetForm);

// === 6) Edit / Delete con Event Delegation ===
salesTbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === "delete") {
        const ok = confirm("¿Seguro que querés borrar esta venta?");
        if (!ok) return;

        sales = sales.filter(s => s.id !== id);
        saveSales(sales);
        renderSales();
        // si estabas editando justo ese registro:
        if (saleId.value === id) resetForm();
    }

    if (action === "edit") {
        const s = sales.find(x => x.id === id);
        if (!s) return;

        saleId.value = s.id;
        perfume.value = s.perfume;
        customer.value = s.customer;
        qty.value = s.qty;
        price.value = s.price;
        perfume.focus();
    }
});

// === 7) Búsqueda en vivo ===
search.addEventListener("input", renderSales);

// === 8) Primer render ===
renderSales();
