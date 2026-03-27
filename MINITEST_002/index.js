const nameInput = document.getElementById("iName");
const priceInput = document.getElementById("iPrice");
const stockInput = document.getElementById("iStock");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const tbody = document.getElementById("tbody");
const emptyState = document.getElementById("emptyState");

const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("btnSubmit");

const totalBadge = document.getElementById("totalBadge");

let products = JSON.parse(localStorage.getItem("products"));
if (!Array.isArray(products)) products = [];

let editId = null;

function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}

function generateId() {
  if (products.length === 0) return 1;
  return Math.max(...products.map(p => p.id)) + 1;
}

function formatPrice(price) {
  return Number(price).toLocaleString("vi-VN") + " ₫";
}

function validateProduct(name, price, stock) {
  if (name.trim() === "") {
    alert("Vui lòng nhập tên sản phẩm.");
    return false;
  }

  const existed = products.find(
    p => p.name.toLowerCase() === name.toLowerCase() && p.id !== editId
  );

  if (existed) {
    alert("Tên sản phẩm đã tồn tại.");
    return false;
  }

  if (price === "" || price <= 0 || isNaN(price)) {
    alert("Giá phải là số dương lớn hơn 0.");
    return false;
  }

  if (stock === "" || isNaN(stock) || !Number.isInteger(stock) || stock < 0) {
    alert("Tồn kho phải là số nguyên ≥ 0.");
    return false;
  }

  return true;
}

function submitForm() {
  const name = nameInput.value.trim();
  const price = Number(priceInput.value);
  const stock = Number(stockInput.value);

  if (!validateProduct(name, price, stock)) return;

  if (editId === null) {
    products.push({
      id: generateId(),
      name,
      price,
      stock
    });
    alert("Thêm sản phẩm thành công!");
  } else {
    const index = products.findIndex(p => p.id === editId);
    if (index === -1) return;

    products[index] = { id: editId, name, price, stock };
    alert("Cập nhật sản phẩm thành công!");
  }

  saveProducts();
  resetForm();
  renderTable();
}

function editProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  nameInput.value = product.name;
  priceInput.value = product.price;
  stockInput.value = product.stock;

  editId = id;

  formTitle.innerText = "Chỉnh sửa sản phẩm";
  submitBtn.innerText = "Lưu thay đổi";
}

function deleteProduct(id) {
  if (!confirm("Bạn có chắc muốn xóa không?")) return;

  products = products.filter(p => p.id !== id);

  alert("Xóa thành công!");
  saveProducts();
  renderTable();
}

function getFilteredProducts() {
  const keyword = searchInput.value.toLowerCase();

  let filtered = products.filter(p =>
    p.name.toLowerCase().includes(keyword)
  );

  switch (sortSelect.value) {
    case "name_asc":
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name_desc":
      filtered.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "price_asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
  }

  return filtered;
}

function renderTable() {
  const data = getFilteredProducts();

  totalBadge.innerText = data.length + " sản phẩm";

  if (data.length === 0) {
    tbody.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  tbody.innerHTML = "";

  data.forEach((product, index) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${product.name}</td>
      <td>${formatPrice(product.price)}</td>
      <td>${product.stock}</td>
      <td>
        <button onclick="editProduct(${product.id})">Sửa</button>
        <button onclick="deleteProduct(${product.id})">Xóa</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

function resetForm() {
  nameInput.value = "";
  priceInput.value = "";
  stockInput.value = "";

  editId = null;

  formTitle.innerText = "Thêm sản phẩm";
  submitBtn.innerText = "Thêm";
}

searchInput.addEventListener("input", renderTable);
sortSelect.addEventListener("change", renderTable);

function init() {
  renderTable();
}

init();
