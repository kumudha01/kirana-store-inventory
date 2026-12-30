
let products = JSON.parse(localStorage.getItem("kiranaProducts")) || [];

const productForm = document.getElementById("productForm");
const productTable = document.getElementById("productTable");
const searchInput = document.getElementById("search");

// Save products
function saveProducts() {
    localStorage.setItem("kiranaProducts", JSON.stringify(products));
}

// Add Product
productForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("category").value.trim();
    const price = Number(document.getElementById("price").value);
    const quantity = Number(document.getElementById("quantity").value);

    if (!name || !category || price <= 0 || quantity < 0 ||
        !Number.isFinite(price) || !Number.isInteger(quantity)) {
        alert("Please enter valid product details!");
        return;
    }

    const product = {
        id: Date.now(),
        name,
        category,
        price,
        quantity
    };

    products.push(product);

    saveProducts();
    displayProducts();
    updateDashboard();

    productForm.reset();

    alert("Product added successfully!");
});

// Display Products
function displayProducts(searchText = "") {

    productTable.innerHTML = "";

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchText.toLowerCase()) ||
        product.category.toLowerCase().includes(searchText.toLowerCase())
    );

    if (filteredProducts.length === 0) {
        productTable.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    No products found
                </td>
            </tr>
        `;
        return;
    }

    filteredProducts.forEach(product => {

        let status = "";
        let statusClass = "";

        if (product.quantity === 0) {
            status = "Out of Stock";
            statusClass = "out-stock";
        } else if (product.quantity <= 5) {
            status = "Low Stock";
            statusClass = "low-stock";
        } else {
            status = "In Stock";
            statusClass = "in-stock";
        }

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(product.name)}</td>
            <td>${escapeHTML(product.category)}</td>
            <td>₹${product.price.toFixed(2)}</td>
            <td>
                <button class="stock-btn"
                    data-id="${product.id}" data-action="decrease">−</button>
                ${product.quantity}
                <button class="stock-btn"
                    data-id="${product.id}" data-action="increase">+</button>
            </td>
            <td>
                <span class="status ${statusClass}">
                    ${status}
                </span>
            </td>
            <td>
                <button class="delete-btn"
                    data-id="${product.id}" data-action="delete">
                    Delete
                </button>
            </td>
        `;

        productTable.appendChild(row);
    });
}

// Prevent HTML injection in product text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Update Dashboard
function updateDashboard() {

    const totalProducts = products.length;

    const totalStock = products.reduce(
        (sum, product) => sum + product.quantity, 0
    );

    const lowStock = products.filter(
        product => product.quantity <= 5
    ).length;

    document.getElementById("totalProducts").textContent = totalProducts;
    document.getElementById("totalStock").textContent = totalStock;
    document.getElementById("lowStock").textContent = lowStock;
}

// Search Products
searchInput.addEventListener("input", function() {
    displayProducts(this.value);
});

// Update Stock and Delete Product
productTable.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const product = products.find(item => item.id === id);

    if (!product) return;

    if (action === "increase") {
        product.quantity++;
    }

    if (action === "decrease") {
        if (product.quantity > 0) {
            product.quantity--;
        } else {
            alert("Stock cannot be negative!");
            return;
        }
    }

    if (action === "delete") {
        if (!confirm("Are you sure you want to delete this product?")) {
            return;
        }

        products = products.filter(item => item.id !== id);
    }

    saveProducts();
    displayProducts(searchInput.value);
    updateDashboard();
});

// Initial Load
displayProducts();
updateDashboard();
