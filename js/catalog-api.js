const DATA_URL = "data/products.json";
const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let produk = [];
let activeCategory = "semua";

function formatRupiah(nilai) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function statusStok(stock) {
  if (stock === 0) {
    return { label: "Habis", className: "empty" };
  }
  if (stock <= 10) {
    return { label: "Stok terbatas", className: "warning" };
  }
  return { label: "Tersedia", className: "" };
}

function buatKartuProduk(produk) {
  const status = statusStok(produk.stock);
  
  return `
    <article class="js-product-card">
      <h3>${produk.name}</h3>
      <p class="category-note">${produk.category}</p>
      <p class="price">${formatRupiah(produk.price)}</p>
      <p class="produk-description">${produk.description}</p>
      <span class="stock-badge ${status.className}">${status.label}</span>
    </article>
  `;
}

function renderRingkasan() {
  const dataUnggulan = produk.find((item) => item.featured === true);

  if (!produkUnggulan) {
    return;
  }

  produkUnggulan.textContent = dataUnggulan
    ? `Produk unggulan hari ini: ${dataUnggulan.name}`
    : "Belum ada produk unggulan.";
}

const grid = document.querySelector("#produk-dinamis");
const ringkasan = document.querySelector("#produk-ringkasan");
const unggulan = document.querySelector("#produk-unggulan");
const produkStatus = document.querySelector("#produk-status");

function renderProduk(kategoriAktif = "semua") {
  if (!produkGrid || !produkStatus) {
    console.warn("Target render produk tidak ditemukan.");
    return;
  }

  const produkTampil = kategoriAktif === "semua"
    ? produk
    : produk.filter((produk) => produk.category === kategoriAktif);

  produkGrid.replaceChildren();

  if (produkTampil.length === 0) {
    produkGrid.append(buatEmptyState(kategoriAktif));
    produkStatus.textContent = "0 produk ditemukan.";
    return;
  }

  produkTampil.forEach((produk) => {
    produkGrid.append(buatElemenProduk(produk));
  });

  produkStatus.textContent = `${produkTampil.length} produk ditampilkan.`;
}

function buatElemenProduk(produk) {
  const card = document.createElement("article");
  card.classList.add("product-card");

  const image = document.createElement("img");
  image.src = produk.image;
  image.alt = produk.name;
  image.loading = "lazy";

  const title = document.createElement("h3");
  title.textContent = produk.name;

  const category = document.createElement("p");
  category.classList.add("category-note");
  category.textContent = produk.category;

  const description = document.createElement("p");
  description.classList.add("produk-description");
  description.textContent = produk.description;

  const price = document.createElement("p");
  price.classList.add("price");
  price.textContent = formatRupiah(produk.price);

  const stock = document.createElement("span");
  const status = statusStok(produk.stock);
  stock.classList.add("stock-badge");

  if (status.className) {
    stock.classList.add(status.className);
  }

  stock.textContent = status.label;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "Sembunyikan";
  removeButton.classList.add("ghost-button");

  removeButton.addEventListener("click", () => {
    card.remove();
    produkStatus.textContent = "Satu kartu disembunyikan dari tampilan sementara.";
  });

  card.append(image, title, description, price, stock, removeButton);
  return card;
}

function buatEmptyState(category) {
  const empty = document.createElement("p");
  empty.classList.add("empty-state");
  empty.textContent = `Belum ada produk pada kategori ${category}.`;
  return empty;
}

function setStatus(state, message) {
  catalogStatus.className = "catalog-status";
  if (state) {
    catalogStatus.classList.add(state);
  }
  catalogStatus.textContent = message;
}

function renderProducts(items) {
    produkGrid.replaceChildren();

    if (items.length === 0) {
        produkGrid.append(buatEmptyState(activeCategory));
        produkRingkasan.textContent = "0 produk ditemukan.";
        setStatus("success", `Tidak ada produk pada kategori ${activeCategory}.`);
        return;
    }

    items.forEach((produk) => {
        produkGrid.append(buatElemenProduk(produk));
    });

    produkRingkasan.textContent =`${items.length} produk ditampilkan.`;
}

function applyFilter(category) {
    activeCategory = category;
    const filtered = category === "semua"
        ? produk
        : produk.filter((produk) => produk.category === category);

    renderProducts(filtered);
}

tombolFilter.forEach((button) => {
    button.addEventListener("click", (event) => {
        tombolFilter.forEach((item) => item.classList.remove("is-active"));
        event.currentTarget.classList.add("is-active");
        applyFilter(event.currentTarget.dataset.filter ?? "semua");
    });
});

async function loadProducts() {
    try {
        setStatus("loading", "Memuat data produk...");
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const response = await fetch(DATA_URL);
        if (!response.ok) {
            throw new Error(`HTTP status ${response.status}`);
        }
        produk = await response.json();
        renderRingkasan();
        renderProducts(produk);
        setStatus("success", `${produk.length} produk berhasil dimuat.`);
    } 
    catch (error) {
        setStatus("error", `Gagal memuat produk: ${error.message}`);
    }
}

loadProducts();