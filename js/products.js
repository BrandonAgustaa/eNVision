var productData = [
    {
        id: 1,
        name: "Classic Square Metal",
        category: "Aviator",
        price: "Rp 850.000",
        image: "../assets/img/frame1.jpg",
        description: "Elegant metal frame with a refined pilot-inspired silhouette. Designed for a polished everyday look with premium comfort."
    },
    {
        id: 2,
        name: "Round Tortoise",
        category: "Wayfarer",
        price: "Rp 650.000",
        image: "../assets/img/frame2.jpg",
        description: "A bold acetate frame with warm tortoise details and a classic shape for timeless daily styling."
    },
    {
        id: 3,
        name: "Gold Aviator",
        category: "Transparent",
        price: "Rp 780.000",
        image: "../assets/img/frame3.jpg",
        description: "Clear acetate frame with a soft transparent finish, suitable for modern and effortless styling."
    },
    {
        id: 4,
        name: "Dark Wayfarer",
        category: "Round",
        price: "Rp 590.000",
        image: "../assets/img/frame4.jpg",
        description: "A rounded tortoise frame with a warm vintage-inspired character and comfortable daily fit."
    },
    {
        id: 5,
        name: "Crystal Clear",
        category: "Metal",
        price: "Rp 680.000",
        image: "../assets/img/frame5.jpg",
        description: "Slim metal frame with a clean rectangular profile and lightweight construction."
    },
    {
        id: 6,
        name: "Cat Eye Scarlet",
        category: "Metal",
        price: "Rp 720.000",
        image: "../assets/img/frame6.jpg",
        description: "Premium metal frame with a soft square shape and polished finish for refined styling."
    },
    {
        id: 7,
        name: "Slim Square",
        category: "Cat Eye",
        price: "Rp 920.000",
        image: "../assets/img/frame7.jpg",
        description: "A bold red cat-eye frame with a refined statement shape and confident visual character."
    },
    {
        id: 8,
        name: "Browline Black",
        category: "Wayfarer",
        price: "Rp 690.000",
        image: "../assets/img/frame8.png",
        description: "A classic browline frame with black upper rims and gold metal accents."
    },
    {
        id: 9,
        name: "Round Metal",
        category: "Round",
        price: "Rp 740.000",
        image: "../assets/img/frame9.png",
        description: "Clean round metal frame with subtle retro character and minimalist structure."
    },
    {
        id: 10,
        name: "Transparent Grey",
        category: "Transparent",
        price: "Rp 680.000",
        image: "../assets/img/frame10.png",
        description: "A soft translucent grey frame for daily effortless styling with a modern profile."
    },
    {
        id: 11,
        name: "Hexagon Metal",
        category: "Metal",
        price: "Rp 890.000",
        image: "../assets/img/frame11.png",
        description: "Geometric gold frame with a refined premium metal finish and distinctive shape."
    },
    {
        id: 12,
        name: "Tortoise Wayfarer",
        category: "Wayfarer",
        price: "Rp 600.000",
        image: "../assets/img/frame12.png",
        description: "A dependable everyday frame with warm tortoise texture and classic proportion."
    },
    {
        id: 13,
        name: "Amber Transparent",
        category: "Transparent",
        price: "Rp 950.000",
        image: "../assets/img/frame13.png",
        description: "Transparent amber frame with elegant gold metal accents and luxury minimal character."
    },
    {
        id: 14,
        name: "Black Rounded",
        category: "Round",
        price: "Rp 760.000",
        image: "../assets/img/frame14.png",
        description: "Rounded black acetate frame with a clean timeless silhouette for versatile styling."
    },
    {
        id: 15,
        name: "Gunmetal Square",
        category: "Metal",
        price: "Rp 990.000",
        image: "../assets/img/frame15.png",
        description: "Sleek gunmetal frame crafted for sharp contemporary styling and professional looks."
    }
];

function openProduct(id) {
    var product = productData.find(function (item) {
        return item.id === id;
    });

    if (!product) {
        return;
    }

    document.getElementById("overlayImage").src = product.image;
    document.getElementById("overlayImage").alt = product.name;
    document.getElementById("overlayCategory").textContent = product.category;
    document.getElementById("overlayName").textContent = product.name;
    document.getElementById("overlayDescription").textContent = product.description;
    document.getElementById("overlayPrice").textContent = product.price;
    document.getElementById("overlayQuantity").value = 1;
    document.getElementById("overlayMessage").textContent = "";

    document.getElementById("overlayAddCart").setAttribute("data-id", id);

    document.getElementById("productOverlay").classList.add("active");
    document.body.classList.add("no-scroll");
}

document.addEventListener("DOMContentLoaded", function () {
    var filterButtons = document.querySelectorAll(".filter-btn");
    var sortSelect = document.getElementById("sortSelect");
    var catalogGrid = document.querySelector(".catalog-grid");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".catalog-card"));

    var productOverlay = document.getElementById("productOverlay");
    var overlayClose = document.getElementById("overlayClose");
    var overlayBg = document.getElementById("overlayBg");
    var overlayMinus = document.getElementById("overlayMinus");
    var overlayPlus = document.getElementById("overlayPlus");
    var overlayQuantity = document.getElementById("overlayQuantity");
    var overlayAddCart = document.getElementById("overlayAddCart");
    var overlayMessage = document.getElementById("overlayMessage");

    var activeFilter = "all";

    function closeOverlay() {
        productOverlay.classList.remove("active");
        document.body.classList.remove("no-scroll");
    }

    overlayClose.addEventListener("click", closeOverlay);
    overlayBg.addEventListener("click", closeOverlay);

    overlayMinus.addEventListener("click", function () {
        var value = Number(overlayQuantity.value);

        if (value > 1) {
            overlayQuantity.value = value - 1;
        }
    });

    overlayPlus.addEventListener("click", function () {
        overlayQuantity.value = Number(overlayQuantity.value) + 1;
    });

    overlayAddCart.addEventListener("click", function () {
        var id = Number(overlayAddCart.getAttribute("data-id"));

        var product = productData.find(function (item) {
            return item.id === id;
        });

        var cartItem = {
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            image: product.image,
            quantity: Number(overlayQuantity.value)
        };

        var cart = localStorage.getItem("envisionCart");

        if (cart) {
            cart = JSON.parse(cart);

            if (!Array.isArray(cart)) {
                cart = [cart];
            }
        } else {
            cart = [];
        }

        var existingItem = cart.find(function (item) {
            return item.id === cartItem.id;
        });

        if (existingItem) {
            existingItem.quantity += cartItem.quantity;
        } else {
            cart.push(cartItem);
        }

        localStorage.setItem("envisionCart", JSON.stringify(cart));

        overlayMessage.textContent = product.name + " has been added to your cart.";
    });

    function renderProducts() {
        var visibleCards = [];

        cards.forEach(function (card) {
            var style = card.getAttribute("data-style");

            if (activeFilter === "all" || style === activeFilter) {
                card.style.display = "block";
                visibleCards.push(card);
            } else {
                card.style.display = "none";
            }
        });

        var sortValue = sortSelect ? sortSelect.value : "latest";

        if (sortValue === "low-high") {
            visibleCards.sort(function (a, b) {
                return Number(a.getAttribute("data-price")) - Number(b.getAttribute("data-price"));
            });
        }

        if (sortValue === "high-low") {
            visibleCards.sort(function (a, b) {
                return Number(b.getAttribute("data-price")) - Number(a.getAttribute("data-price"));
            });
        }

        if (sortValue === "latest") {
            visibleCards.sort(function (a, b) {
                return Number(a.getAttribute("data-index")) - Number(b.getAttribute("data-index"));
            });
        }

        visibleCards.forEach(function (card) {
            catalogGrid.appendChild(card);
        });
    }

    cards.forEach(function (card, index) {
        card.setAttribute("data-index", index);
    });

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeFilter = button.getAttribute("data-filter");

            filterButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            renderProducts();
        });
    });

    if (sortSelect) {
        sortSelect.addEventListener("change", function () {
            renderProducts();
        });
    }

    renderProducts();
});