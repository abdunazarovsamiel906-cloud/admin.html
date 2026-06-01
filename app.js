document.addEventListener("DOMContentLoaded", function() {
    const loginForm = document.getElementById("login-form");
    const loginBlock = document.getElementById("login-block");
    const adminContent = document.getElementById("admin-content");
    
    const addProductForm = document.getElementById("add-product-form");
    const adminProductsContainer = document.getElementById("admin-products-container");
    
    const baseUrl = "https://trendshop-db-default-rtdb.europe-west1.firebasedatabase.app/products";

    // АЛГАЧ ЛОГИН ТЕКШЕРҮҮ
    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const loginInput = document.getElementById("admin-login").value.trim();
            const passwordInput = document.getElementById("admin-password").value.trim();

            // Логин: admin | Пароль: 777
            if (loginInput === "admin" && passwordInput === "777") {
                loginBlock.style.display = "none";     // Кирүү формасын жашыруу
                adminContent.style.display = "block";  // Админ панелди көрсөтүү
                loadAdminProducts();                   // Базадан товарларды жүктөө
            } else {
                alert("Логин же пароль ката! ❌");
            }
        });
    }

    // FIREBASE'ДЕН ТОВАРЛАРДЫ АЛУУ ЖАНА КӨРСӨТҮҮ
    function loadAdminProducts() {
        if (!adminProductsContainer) return;
        adminProductsContainer.innerHTML = "<p style='color:#64748b; grid-column:1/-1; text-align:center;'>Товарлар жүктөлүүдө... 📥</p>";

        fetch(`${baseUrl}.json`)
        .then(response => response.json())
        .then(data => {
            adminProductsContainer.innerHTML = "";
            if (!data) {
                adminProductsContainer.innerHTML = "<p style='color:#64748b; grid-column:1/-1; text-align:center;'>Базада азырынча товар жок.</p>";
                return;
            }

            Object.keys(data).forEach(firebaseId => {
                const product = data[firebaseId];
                const productCard = document.createElement("div");
                productCard.classList.add("product-card");
                productCard.innerHTML = `
                    <img src="${product.image}" alt="${product.title}">
                    <div class="product-info">
                        <h3>${product.title}</h3>
                        <p class="price">${product.price} сом</p>
                        <p class="desc">Категория: ${product.category}</p>
                        <button class="delete-btn" data-id="${firebaseId}" style="width: 100%; padding: 10px; background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 10px; font-weight: bold; cursor: pointer; margin-top: auto;">Өчүрүү 🗑️</button>
                    </div>
                `;
                adminProductsContainer.insertBefore(productCard, adminProductsContainer.firstChild);

                productCard.querySelector(".delete-btn").addEventListener("click", function() {
                    deleteProductFromFirebase(this.getAttribute("data-id"));
                });
            });
        })
        .catch(error => console.error("Ката:", error));
    }

    // ТОВАРДЫ ӨЧҮРҮҮ
    function deleteProductFromFirebase(id) {
        if (confirm("Бул товарды базадан биротоло өчүргүңүз келеби?")) {
            fetch(`${baseUrl}/${id}.json`, { method: "DELETE" })
            .then(() => {
                alert("Товар өчүрүлдү! 🗑️");
                loadAdminProducts();
            })
            .catch(error => alert("Ката кетти!"));
        }
    }

    // ТОВАР КОШУУ
    if (addProductForm) {
        addProductForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const title = document.getElementById("new-prod-title").value;
            const price = document.getElementById("new-prod-price").value;
            const category = document.getElementById("new-prod-category").value;
            const imageFile = document.getElementById("new-prod-image").files[0];

            if (imageFile) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const newProduct = { title, price, category, image: event.target.result };
                    fetch(`${baseUrl}.json`, {
                        method: "POST",
                        body: JSON.stringify(newProduct),
                        headers: { "Content-Type": "application/json" }
                    })
                    .then(() => {
                        alert("Товар кошулду! ☁️");
                        addProductForm.reset();
                        loadAdminProducts();
                    });
                };
                reader.readAsDataURL(imageFile);
            }
        });
    }
});