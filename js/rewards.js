document.addEventListener("DOMContentLoaded", function(){
    const buttons = document.querySelectorAll(".claim-btn");
    let claimed =
        JSON.parse(localStorage.getItem("claimedVouchers")) || [];

    buttons.forEach(function(button){
        const voucher = button.dataset.voucher;
        const discount = button.dataset.discount;
        const alreadyClaimed =
            claimed.find(v => v.code === voucher);
        if(alreadyClaimed){
            button.textContent = "Claimed";
            button.classList.add("claimed");
        }
        button.addEventListener("click", function(){
            if(button.classList.contains("claimed")){
                return;
            }
            claimed.push({
                code: voucher,
                type: button.dataset.type,
                discount: Number(button.dataset.discount)
            });
            localStorage.setItem(
                "claimedVouchers",
                JSON.stringify(claimed)
            );
            button.textContent = "Claimed";
            button.classList.add("claimed");
        });
    });
});