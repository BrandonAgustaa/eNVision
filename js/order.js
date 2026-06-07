document.addEventListener("DOMContentLoaded", function () {
    var cartList = document.getElementById("cartList");
    var cartEmpty = document.getElementById("cartEmpty");
    var cartSummary = document.getElementById("cartSummary");
    var selectedCount = document.getElementById("selectedCount");
    var cartTotal = document.getElementById("cartTotal");
    var selectAllBottom = document.getElementById("selectAllBottom");
    var deleteSelected = document.getElementById("deleteSelected");
    var buySelected = document.getElementById("buySelected");
    var checkoutSection = document.getElementById("checkoutSection");
    var orderForm = document.getElementById("orderForm");

    var cart = localStorage.getItem("envisionCart");

    let selectedVoucher = null;

    if (cart) {
        cart = JSON.parse(cart);

        if (!Array.isArray(cart)) {
            cart = [cart];
        }
    } else {
        cart = [];
    }

    function priceToNumber(priceText) {
        var cleanPrice = "";

        for (var i = 0; i < priceText.length; i++) {
            var char = priceText[i];

            if (!isNaN(char) && char !== " ") {
                cleanPrice += char;
            }
        }

        return Number(cleanPrice);
    }

    function formatRupiah(number) {
        return "Rp " + number.toLocaleString("id-ID");
    }

    function getVoucherDetail(code) {
        var voucherData = {
            WELCOME100: {
                type: "fixed",
                discount: 100000
            },
            EYECHECK: {
                type: "fixed",
                discount: 50000
            },
            BLUE25: {
                type: "percent",
                discount: 25
            },
            CASEGIFT: {
                type: "fixed",
                discount: 75000
            },
            POINTS10: {
                type: "percent",
                discount: 10
            },
            BIRTHDAY15: {
                type: "percent",
                discount: 15
            },
            CLEANING: {
                type: "fixed",
                discount: 30000
            }
        };

        if (voucherData[code]) {
            return voucherData[code];
        }

        return {
            type: "fixed",
            discount: 0
        };
    }

    function normalizeVoucher(voucher) {
        var detail = getVoucherDetail(voucher.code);
        var discount = Number(voucher.discount);

        if (isNaN(discount) || discount === 0) {
            discount = detail.discount;
        }

        return {
            code: voucher.code,
            type: voucher.type || detail.type,
            discount: discount
        };
    }

    function getVoucherDiscount(baseAmount) {
        if (!selectedVoucher) {
            return 0;
        }

        selectedVoucher = normalizeVoucher(selectedVoucher);

        if (selectedVoucher.type === "percent") {
            return baseAmount * selectedVoucher.discount / 100;
        }

        return selectedVoucher.discount;
    }

    function getVoucherDescription(voucher) {
        voucher = normalizeVoucher(voucher);

        if (voucher.type === "percent") {
            return voucher.discount + "% discount";
        }

        return formatRupiah(voucher.discount) + " discount";
    }

    function saveCart() {
        localStorage.setItem("envisionCart", JSON.stringify(cart));
    }

    function renderCart() {
        cartList.innerHTML = "";

        if (cart.length === 0) {
            cartEmpty.style.display = "block";
            cartSummary.style.display = "none";
            return;
        }

        cartEmpty.style.display = "none";
        cartSummary.style.display = "flex";

        cart.forEach(function (item, index) {
            var unitPrice = priceToNumber(item.price);
            var itemTotal = unitPrice * item.quantity;

            var cartItem = document.createElement("div");
            cartItem.className = "cart-item";

            cartItem.innerHTML =
                '<div class="cart-product">' +
                    '<input type="checkbox" class="item-check" data-index="' + index + '"' +
                    (item.selected ? ' checked' : '') +
                    '>' +
                    '<img src="' + item.image + '" alt="' + item.name + '">' +
                    '<div>' +
                        '<span>' + item.category + '</span>' +
                        '<h3>' + item.name + '</h3>' +
                        '<p>Premium eyewear frame</p>' +
                    '</div>' +
                '</div>' +

                '<div class="cart-price">' + item.price + '</div>' +

                '<div class="cart-qty">' +
                    '<button class="qty-minus" data-index="' + index + '">-</button>' +
                    '<input type="text" value="' + item.quantity + '" readonly>' +
                    '<button class="qty-plus" data-index="' + index + '">+</button>' +
                '</div>' +

                '<div class="cart-total">' + formatRupiah(itemTotal) + '</div>' +

                '<div class="cart-action">' +
                    '<button class="delete-item" data-index="' + index + '">Delete</button>' +
                '</div>';

            cartList.appendChild(cartItem);
        });

        bindCartEvents();
        updateSummary();
    }

    function bindCartEvents() {
        var itemChecks = document.querySelectorAll(".item-check");
        var minusButtons = document.querySelectorAll(".qty-minus");
        var plusButtons = document.querySelectorAll(".qty-plus");
        var deleteButtons = document.querySelectorAll(".delete-item");

        itemChecks.forEach(function (checkbox) {
            checkbox.addEventListener("change", function () {
                var index = Number(checkbox.getAttribute("data-index"));

                cart[index].selected = checkbox.checked;

                saveCart();
                updateSummary();
                syncSelectAll();
                updateCheckoutTotal();
            });
        });

        minusButtons.forEach(function (button) {
            button.addEventListener("click", function () {
                var index = Number(button.getAttribute("data-index"));

                if (cart[index].quantity > 1) {
                    cart[index].quantity = cart[index].quantity - 1;
                }

                saveCart();
                renderCart();
            });
        });

        plusButtons.forEach(function (button) {
            button.addEventListener("click", function () {
                var index = Number(button.getAttribute("data-index"));

                cart[index].quantity = cart[index].quantity + 1;

                saveCart();
                renderCart();
            });
        });

        deleteButtons.forEach(function (button) {
            button.addEventListener("click", function () {
                var index = Number(button.getAttribute("data-index"));

                cart.splice(index, 1);

                saveCart();
                renderCart();
            });
        });
    }

    function updateSummary() {
        var itemChecks = document.querySelectorAll(".item-check");
        var total = 0;
        var count = 0;

        itemChecks.forEach(function (checkbox) {
            if (checkbox.checked) {
                var index = Number(checkbox.getAttribute("data-index"));
                var item = cart[index];

                total += priceToNumber(item.price) * item.quantity;
                count += item.quantity;
            }
        });

        if (selectedVoucher) {
            total = total - getVoucherDiscount(total);

            if (total < 0) {
                total = 0;
            }
        }

        selectedCount.textContent = count;
        cartTotal.textContent = formatRupiah(total);
        toggleDeleteSelected();
    }

    function syncSelectAll() {
        var itemChecks = document.querySelectorAll(".item-check");
        var checkedCount = 0;

        itemChecks.forEach(function (checkbox) {
            if (checkbox.checked) {
                checkedCount++;
            }
        });

        var allChecked = itemChecks.length > 0 && checkedCount === itemChecks.length;

        selectAllBottom.checked = allChecked;
    }

    function setAllChecked(value) {
        var itemChecks = document.querySelectorAll(".item-check");
        itemChecks.forEach(function (checkbox) {
            var index = Number(checkbox.getAttribute("data-index"));
            checkbox.checked = value;
            cart[index].selected = value;
        });
        selectAllBottom.checked = value;
        saveCart();
        updateSummary();
        toggleDeleteSelected();
        updateCheckoutTotal();
    }

    function toggleDeleteSelected() {
        var itemChecks = document.querySelectorAll(".item-check");
        var hasSelected = false;

        itemChecks.forEach(function (checkbox) {
            if (checkbox.checked) {
                hasSelected = true;
            }
        });

        if (hasSelected) {
            deleteSelected.style.display = "inline-block";
        } else {
            deleteSelected.style.display = "none";
        }
    }

    function renderVouchers() {
        var voucherList = document.getElementById("voucherList");

        if (!voucherList) {
            return;
        }

        var vouchers =
            JSON.parse(localStorage.getItem("claimedVouchers")) || [];

        vouchers = vouchers.map(function (voucher) {
            return normalizeVoucher(voucher);
        });

        localStorage.setItem("claimedVouchers", JSON.stringify(vouchers));

        voucherList.innerHTML = "";

        if (vouchers.length === 0) {
            voucherList.innerHTML =
                '<div class="cart-empty">No claimed voucher yet. Please claim a voucher from the Rewards page.</div>';
            return;
        }

        vouchers.forEach(function (voucher) {
            var item = document.createElement("div");
            item.className = "voucher-item";

            item.innerHTML =
                '<span>Reward Voucher</span>' +
                '<h4>' + voucher.code + '</h4>' +
                '<p>' + getVoucherDescription(voucher) + '</p>';

            item.addEventListener("click", function () {
                if (selectedVoucher && selectedVoucher.code === voucher.code) {
                    selectedVoucher = null;
                    item.classList.remove("active");
                } else {
                    document.querySelectorAll(".voucher-item").forEach(function (v) {
                        v.classList.remove("active");
                    });

                    item.classList.add("active");
                    selectedVoucher = normalizeVoucher(voucher);
                }

                updateSummary();
                updateCheckoutTotal();
                updateVoucherButtonState();
            });

            voucherList.appendChild(item);
        });
    }

    function updateCheckoutTotal(){
        var frameTotal = 0;
        cart.forEach(function(item){
            if(item.selected){
                var unitPrice = priceToNumber(item.price);
                frameTotal += unitPrice * item.quantity;
            }
        });
        var addonTotal = 0;
        var antiReflective =
            document.getElementById("antiReflective");
        var blueLight =
            document.getElementById("blueLight");
        var premiumCase =
            document.getElementById("premiumCase");
        if(antiReflective && antiReflective.checked){
            addonTotal += 150000;
        }
        if(blueLight && blueLight.checked){
            addonTotal += 250000;
        }
        if(premiumCase && premiumCase.checked){
            addonTotal += 100000;
        }
        var voucherDiscount = getVoucherDiscount(frameTotal + addonTotal);
        var grandTotal =
            frameTotal +
            addonTotal -
            voucherDiscount;
        if(grandTotal < 0){
            grandTotal = 0;
        }
        document.getElementById(
            "checkoutFrameTotal"
        ).textContent = formatRupiah(frameTotal);

        document.getElementById(
            "checkoutAddonTotal"
        ).textContent = formatRupiah(addonTotal);

        document.getElementById(
            "checkoutVoucherDiscount"
        ).textContent =
            "- " + formatRupiah(voucherDiscount);

        document.getElementById(
            "checkoutGrandTotal"
        ).textContent =
            formatRupiah(grandTotal);

        var selectedVoucherText = document.getElementById("selectedVoucherName");

        if (selectedVoucherText) {
            if (selectedVoucher) {
                selectedVoucherText.textContent = selectedVoucher.code;
            } else {
                selectedVoucherText.textContent = "No voucher selected";
            }
        }
    }

    function updateVoucherButtonState() {
        if (!selectedVoucherName || !changeVoucherBtn || !removeVoucherBtn) {
            return;
        }

        if (selectedVoucher && selectedVoucher.code) {
            selectedVoucher = normalizeVoucher(selectedVoucher);
            selectedVoucherName.textContent = selectedVoucher.code;
            changeVoucherBtn.textContent = "Change Voucher";
            removeVoucherBtn.classList.remove("hidden");
        } else {
            selectedVoucherName.textContent = "No voucher selected";
            changeVoucherBtn.textContent = "Add Voucher";
            removeVoucherBtn.classList.add("hidden");
        }
    }

    var addonCheckboxes =
        document.querySelectorAll(".addon-check");
    addonCheckboxes.forEach(function(box){
        box.addEventListener("change", function(){
            updateCheckoutTotal();
        });
    });

    selectAllBottom.addEventListener("change", function () {
        setAllChecked(selectAllBottom.checked);
    });

    deleteSelected.addEventListener("click", function () {
        var itemChecks = document.querySelectorAll(".item-check");
        var newCart = [];

        itemChecks.forEach(function (checkbox) {
            var index = Number(checkbox.getAttribute("data-index"));

            if (!checkbox.checked) {
                newCart.push(cart[index]);
            }
        });

        cart = newCart;
        saveCart();
        renderCart();
    });

    buySelected.addEventListener("click", function () {
        var itemChecks = document.querySelectorAll(".item-check");
        var hasSelected = false;

        itemChecks.forEach(function (checkbox) {
            if (checkbox.checked) {
                hasSelected = true;
            }
        });

        if (!hasSelected) {
            alert("Please select at least one product first.");
            return;
        }

        var cartPage = document.getElementById("cartPage");

        cartPage.classList.add("hide-view");

        setTimeout(function () {
            cartPage.classList.add("hidden");
            updateCheckoutTotal();
            updateVoucherButtonState();
            checkoutSection.classList.remove("hidden");

            setTimeout(function () {
                checkoutSection.classList.add("show-view");
            }, 20);
        }, 350);
    });

    var backToCart = document.getElementById("backToCart");

    backToCart.addEventListener("click", function () {
        checkoutSection.classList.remove("show-view");
        checkoutSection.classList.add("hide-view");

        setTimeout(function () {
            checkoutSection.classList.add("hidden");
            checkoutSection.classList.remove("hide-view");

            var cartPage = document.getElementById("cartPage");
            cartPage.classList.remove("hidden");

            setTimeout(function () {
                cartPage.classList.remove("hide-view");
            }, 20);
        }, 350);
    });

    var selectedVoucherName = document.getElementById("selectedVoucherName");
    var changeVoucherBtn = document.getElementById("changeVoucherBtn");
    var removeVoucherBtn = document.getElementById("removeVoucherBtn");

    changeVoucherBtn.addEventListener("click", function () {
        checkoutSection.classList.remove("show-view");
        checkoutSection.classList.add("hide-view");

        setTimeout(function () {
            checkoutSection.classList.add("hidden");
            checkoutSection.classList.remove("hide-view");
            var cartPage = document.getElementById("cartPage");
            cartPage.classList.remove("hidden");
            setTimeout(function () {
                cartPage.classList.remove("hide-view");
            }, 20);
        }, 350);
    });

    removeVoucherBtn.addEventListener("click", function () {
        selectedVoucher = null;

        document.querySelectorAll(".voucher-item").forEach(function (item) {
            item.classList.remove("active");
        });

        updateSummary();
        updateCheckoutTotal();
        updateVoucherButtonState();
    });

    orderForm.addEventListener("submit", function (event) {
        event.preventDefault();

        var customerName = document.getElementById("customerName").value.trim();
        var customerEmail = document.getElementById("customerEmail").value.trim();
        var customerPhone = document.getElementById("customerPhone").value.trim();
        var serviceOption = document.getElementById("serviceOption").value;
        var customerNotes = document.getElementById("customerNotes").value.trim();
        var selectedPayment = document.querySelector("input[name='payment']:checked");

        var nameError = document.getElementById("nameError");
        var emailError = document.getElementById("emailError");
        var phoneError = document.getElementById("phoneError");
        var serviceError = document.getElementById("serviceError");
        var paymentError = document.getElementById("paymentError");
        var notesError = document.getElementById("notesError");
        var orderSuccess = document.getElementById("orderSuccess");

        nameError.textContent = "";
        emailError.textContent = "";
        phoneError.textContent = "";
        serviceError.textContent = "";
        paymentError.textContent = "";
        notesError.textContent = "";
        orderSuccess.textContent = "";

        var isValid = true;

        if (customerName.length < 3) {
            nameError.textContent = "Name must be at least 3 characters.";
            isValid = false;
        }

        if (
            customerEmail.indexOf("@") === -1 ||
            customerEmail.indexOf(".") === -1 ||
            customerEmail.length < 6
        ) {
            emailError.textContent = "Please enter a valid email address.";
            isValid = false;
        }

        if (customerPhone.length < 10 || isNaN(customerPhone)) {
            phoneError.textContent = "Phone number must contain at least 10 digits.";
            isValid = false;
        }

        if (serviceOption === "") {
            serviceError.textContent = "Please choose a service option.";
            isValid = false;
        }

        if (!selectedPayment) {
            paymentError.textContent = "Please choose a payment method.";
            isValid = false;
        }

        if (customerNotes.length > 300) {
            notesError.textContent = "Notes must be less than 300 characters.";
            isValid = false;
        }

        if (isValid) {
            orderSuccess.textContent =
                "Your order has been submitted successfully. Our optician will contact you soon.";

            localStorage.removeItem("envisionCart");
        }
    });
    renderVouchers();
    renderCart();
    updateVoucherButtonState();
});