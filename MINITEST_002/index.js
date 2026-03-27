const nameInput = document.getElementById("iName");
const priceInput = document.getElementById("iPrice");
const stockInput = document.getElementById("iStock");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const pageSizeSelect = document.getElementById("pageSz");

const tbody = document.getElementById("tbody");
const emptyState = document.getElementById("emptyState");

const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("btnSubmit");

const totalBadge = document.getElementById("totalBadge");

const pagInfo = document.getElementById("pagInfo");
const pagCtrl = document.getElementById("pagCtrl");


let products = JSON.parse(localStorage.getItem("products"))

if (!Array.isArray(products)) {
  products = []
}

let editId = null;

let currentPage = 1;
let pageSize = Number(pageSizeSelect.value);


function saveProducts() {
  localStorage.setItem("products", JSON.stringify(products));
}


function generateId() {
  if (products.length === 0) return 1
  const maxId = Math.max(...products.map(p => p.id));
  return maxId + 1;
}


function formatPrice(price) {
  return Number(price).toLocaleString("vi-VN") + " ₫";
}


function validateProduct(name, price, stock) {

  if (name.trim() == "") {
    alert("Vui lòng nhập tên sản phẩm.");
    return false;
  }

  const existed = products.find(p => p.name.toLowerCase() === name.toLowerCase() && p.id !== editId);

  if (existed) {
    alert("Tên sản phẩm đã tồn tại.");
    return false;
  }

  if (price == "") {
    alert("Vui lòng nhập giá sản phẩm.");
    return false;
  }

  if (price <= 0 || isNaN(price)) {
    alert("Giá phải là số dương lớn hơn 0.");
    return false;
  }

  if (!Number.isInteger(stock) || stock < 0) {
    alert("Tồn kho phải là số nguyên lớn hơn hoặc bằng 0.");
    return false;
  }

  return true;
}


function submitForm() {

  const name = nameInput.value.trim();
  const price = Number(priceInput.value);
  const stock = Number(stockInput.value);

  if (!validateProduct(name, price, stock)) return;


  // CREATE
  if (editId === null) {

    const newProduct = {
      id: generateId(),
      name: name,
      price: price,
      stock: stock
    }

    products.push(newProduct);

    alert("Thêm sản phẩm thành công!");

  } 
  // UPDATE
  else {

    const index = products.findIndex(p => p.id === editId);

    products[index].name = name;
    products[index].price = price;
    products[index].stock = stock;

    alert("Cập nhật sản phẩm thành công!");
  }

  saveProducts();
  resetForm();

  currentPage = 1;
  renderTable();
}


function editProduct(id) {

  const product = products.find(p => p.id === id);

  nameInput.value = product.name;
  priceInput.value = product.price;
  stockInput.value = product.stock;

  editId = id

  formTitle.innerText = "Chỉnh sửa sản phẩm"
  submitBtn.innerText = "Lưu thay đổi"
}


function deleteProduct(id) {

  const confirmDelete = confirm("Bạn có chắc muốn xóa sản phẩm không?")

  if (!confirmDelete) return

  products = products.filter(p => p.id !== id)

  alert("Xóa sản phẩm thành công!")

  saveProducts()

  currentPage = 1

  renderTable()
}


function getFilteredProducts() {

  const keyword = searchInput.value.toLowerCase()

  const filtered = products.filter(product =>
    product.name.toLowerCase().includes(keyword)
  )

  const sortValue = sortSelect.value

  switch (sortValue) {

    case "name_asc":
      filtered.sort((a, b) => a.name.localeCompare(b.name))
      break

    case "name_desc":
      filtered.sort((a, b) => b.name.localeCompare(a.name))
      break

    case "price_asc":
      filtered.sort((a, b) => a.price - b.price)
      break

    case "price_desc":
      filtered.sort((a, b) => b.price - a.price)
      break
  }

  return filtered
}


function renderTable() {

  const data = getFilteredProducts()

  totalBadge.innerText = data.length + " sản phẩm"

  if (data.length === 0) {

    tbody.innerHTML = ""
    emptyState.style.display = "block"
    return
  }

  emptyState.style.display = "none"

  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize

  const pageData = data.slice(startIndex, endIndex)

  tbody.innerHTML = ""

  pageData.forEach((product, index) => {

    const tr = document.createElement("tr")

    tr.innerHTML = `
      <td>${startIndex + index + 1}</td>
      <td class="td-name">${product.name}</td>
      <td class="td-price">${formatPrice(product.price)}</td>
      <td class="center">${product.stock}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-sm btn-edit" onclick="editProduct(${product.id})">✏ Sửa</button>
          <button class="btn btn-sm btn-del" onclick="deleteProduct(${product.id})">✕ Xóa</button>
        </div>
      </td>
    `

    tbody.appendChild(tr);

  })

  renderPagination(data.length);
}


function resetForm() {

  nameInput.value = "";
  priceInput.value = "";
  stockInput.value = "";

  editId = null;

  formTitle.innerText = "Thêm sản phẩm mới";
  submitBtn.innerText = "Thêm sản phẩm";
}


searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderTable();
})

sortSelect.addEventListener("change", () => {
  currentPage = 1;
  renderTable();
})



function init() {

  saveProducts();
  renderTable();
}

init();
