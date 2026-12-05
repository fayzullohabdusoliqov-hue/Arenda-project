const headerBtn = document.querySelector(".header_btn")
const sidebar = document.querySelector(".site__sidebar")
const footer = document.querySelector(".site__footer")
const infoList = document.querySelector(".info__list")
const infoModal = document.querySelector(".info__form")
const infoFormTitle = document.querySelector(".form_title")
const infoBtn = document.querySelector(".info_btn-content")
const infoCloseBtn = document.querySelector(".form_close")
const infoSubmitBtn = document.querySelector(".info_submit")
const infoHumanName = document.querySelector("#name")
const infoHumanPhone = document.querySelector("#phone")
const infoSomethinkName = document.querySelector("#somethinkName")
const infoBuyDate = document.querySelector("#buyDate")
const infoSellDate = document.querySelector("#sellDate")
const infoBuyPrice = document.querySelector("#buyPrice")
const infoMonthlyPrice = document.querySelector("#monthlyPrice")
const infoImage = document.querySelector("#image")
const infoComment = document.querySelector("#comment")
let isAddOrEdit = true
let editFirebaseKey = ""

let isOpenSidebar = false
headerBtn.addEventListener("click", (evt) => {
    evt.preventDefault()
    isOpenSidebar = !isOpenSidebar
    
    if(isOpenSidebar){
        setTimeout(() => {
            sidebar.style.display = "block"
            sidebar.style.animation = "openSidebar 0.5s ease-out"
        }, 500)
    }else{
        setTimeout(() => {
            sidebar.style.animation = "closeSidebar 0.5s ease-in"
        }, 500)
        setTimeout(() => {
            sidebar.style.display = "none"
        }, 1000)
    }
})
function stringImage(file){
    if(file){
        return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => {
                resolve(reader.result)
            }
            reader.onerror = () => {
                reject(reader.error)
            }
    
            reader.readAsDataURL(file)
        })
    }else{
        return ""
    }
}
function getCurrentMonth() {
    const date = new Date();

    return `${date.getFullYear()}-${String(
        date.getMonth() + 1
    ).padStart(2, "0")}`;
}
async function toggleMonthlyStatus(firebaseKey, currentMonth) {
    try {
        const res = await fetch(
            `https://variant-4d481-default-rtdb.firebaseio.com/products/${firebaseKey}.json`
        );

        const data = await res.json();

        let monthlyStatus = data.monthlyStatus || {};

        const isPaid = monthlyStatus[currentMonth] === true;

        monthlyStatus[currentMonth] = !isPaid;

        await fetch(
            `https://variant-4d481-default-rtdb.firebaseio.com/products/${firebaseKey}.json`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    monthlyStatus: monthlyStatus
                })
            }
        );

        getProducts();

    } catch (err) {
        console.log(err);
    }
}
function createMonthlyStatus(buyDate) {
    const [year, month] = buyDate.split("-").map(Number);

    const monthlyStatus = {};

    let currentYear = year;
    let currentMonth = month;

    while (
        currentYear < new Date().getFullYear() ||
        (currentYear === new Date().getFullYear() &&
         currentMonth <= new Date().getMonth() + 1)
    ) {
        const key = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;

        monthlyStatus[key] = false;

        currentMonth++;

        if (currentMonth > 12) {
            currentMonth = 1;
            currentYear++;
        }
    }

    return monthlyStatus;
}
async function updateMonthlyStatus() {
    try {
        const res = await fetch(
            "https://variant-4d481-default-rtdb.firebaseio.com/products.json"
        );

        const products = await res.json();

        if (!products) return;

        const currentMonth = getCurrentMonth();

        for (const [firebaseKey, product] of Object.entries(products)) {

            // Sotilgan sanani tekshirish
            if (product.sellDate && product.sellDate <= currentMonth) {
                continue;
            }

            const monthlyStatus = product.monthlyStatus || {};

            // Joriy oy mavjud bo'lmasa, qo'shish
            if (!(currentMonth in monthlyStatus)) {
                monthlyStatus[currentMonth] = false;

                await fetch(
                    `https://variant-4d481-default-rtdb.firebaseio.com/products/${firebaseKey}.json`,
                    {
                        method: "PATCH",
                        body: JSON.stringify({
                            monthlyStatus: monthlyStatus
                        })
                    }
                );
            }
        }

    } catch (err) {
        console.log(err);
    }
}
async function checkDate() {
    try {
        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/products.json")
        const json = await res.json()
        if(!json) return
        const data = Object.entries(json).map(([key, value]) => ({firebaseKey: key, ...value}))
        const deleteDates = []
        const nowDate = new Date()
        const today = new Date(
            nowDate.getFullYear(),
            nowDate.getMonth(),
            nowDate.getDate()
        )

        for (let i = 0; i < data.length; i++) {
            const product = data[i];
            if (!product.sellDate) continue;

            const sellDate = new Date(product.sellDate);
            if (isNaN(sellDate.getTime())) continue;

            sellDate.setHours(0, 0, 0, 0);
            const isExpired = sellDate < today;
            if (!isExpired) continue;
            
            const monthlyStatus = product.monthlyStatus;
            if (
                !monthlyStatus ||
                typeof monthlyStatus !== "object"
            ) {
                continue;
            }
            const statuses = Object.values(monthlyStatus);
            const remainingStatuses = statuses.slice(1);
            const isAllPaid = remainingStatuses.every(status => status === true);
            if (isAllPaid) {
                deleteDates.push(product.firebaseKey);
            }
        }
        deleteDatesFunction(deleteDates)
    } catch (err) {
        console.log(err)
    }
}
async function deleteDatesFunction(dates){
    try{
        dates.forEach(async(el) => {
            const productRes = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/products/${el}.json`)
            const productData = await productRes.json()
            const data = {
                buyDate: productData.buyDate,
                buyPrice: productData.buyPrice,
                comment: productData.comment,
                humanName: productData.humanName,
                image: productData.image,
                monthlyPrice: productData.monthlyPrice,
                phone: productData.phone,
                sellDate: productData.sellDate,
                somethinkName: productData.somethinkName
            }

            const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/history.json",{
                method: "POST",
                body: JSON.stringify(data)
            })

            const deleteRes = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/products/${el}.json`,{
                method: "DELETE"
            })
        })
    }catch(err){
        console.log(err)
    }
}

infoBtn.addEventListener("click", (evt) => {
    evt.preventDefault()
    footer.style.display = "flex"
    infoModal.style.display = "block"
    infoFormTitle.textContent = "Mahsulot qo'shish"
    infoSubmitBtn.textContent = "qo'shish"
    isAddOrEdit = false
})
infoCloseBtn.addEventListener("click", (evt) => {
    evt.preventDefault()
    footer.style.display = "none"
    infoModal.style.display = "none"
})
infoSubmitBtn.addEventListener("click", async(evt) => {
    evt.preventDefault()
    const image = await stringImage(infoImage.files[0])

    if(!isAddOrEdit){
        try{
            const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/products.json",{
                method: "POST",
                body: JSON.stringify({
                    humanName: infoHumanName.value,
                    phone: infoHumanPhone.value,
                    image: image,
                    somethinkName: infoSomethinkName.value,
                    buyDate: infoBuyDate.value,
                    sellDate: infoSellDate.value,
                    buyPrice: infoBuyPrice.value,
                    monthlyPrice: infoMonthlyPrice.value,
                    comment: infoComment.value,
                    monthlyStatus: createMonthlyStatus(infoBuyDate.value)
                })
            })
            const data = await res.json()
    
            if(data){
                getProducts()
                footer.style.display = "none"
                infoModal.style.display = "none"
            }
        }catch(err){
            console.log(err)
            alert(err)
        }
    }else{
        try{
            const res = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/products/${editFirebaseKey}.json`,{
                method: "PATCH",
                body: JSON.stringify({
                    humanName: infoHumanName.value,
                    phone: infoHumanPhone.value,
                    image: image,
                    somethinkName: infoSomethinkName.value,
                    buyDate: infoBuyDate.value,
                    sellDate: infoSellDate.value,
                    buyPrice: infoBuyPrice.value,
                    monthlyPrice: infoMonthlyPrice.value,
                    comment: infoComment.value
                })
            })
            const data = await res.json()
    
            if(data){
                getProducts()
                footer.style.display = "none"
                infoModal.style.display = "none"
            }
        }catch(err){
            console.log(err)
            alert(err)
        }
    }
})

async function getProducts(){
    try{
        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/products.json")
        const json = await res.json()

        if(json){
            const data = Object.entries(json).map(([key, value]) => ({firebaseKey: key, ...value}))
            renderProducts(data)
        }else{
            renderProducts(null)
        }
    }catch(err){
        console.log(err)
    }
}
function renderProducts(data) {
    if (data && data.length > 0) {
        infoList.innerHTML = ""
        const currentMonth = getCurrentMonth()

        for (let i = 0; i < data.length; i++) {
            const isPaid = data[i].monthlyStatus?.[currentMonth] === true
            
            const buy = new Date(data[i].buyDate)
            const sell = new Date(data[i].sellDate)
            const months = (sell.getFullYear() - buy.getFullYear()) * 12 + (sell.getMonth() - buy.getMonth()) 
            
            const monthlyStatus = Object.entries(data[i].monthlyStatus).map(([key, value]) => ({date: key, isTrue: value}))
            let howTrues = 0   
            for(let i = 0; i < monthlyStatus.length; i++){
                if(monthlyStatus[i].isTrue){
                    howTrues += 1
                }
            }
            const giveMonths = months - howTrues

            infoList.innerHTML += `
                <li class="info_item">
                    <div class="info__content">
                        <div class="info__user">
                            <strong class="info_strong ${isPaid ? "paid" : ""}" onclick="toggleMonthlyStatus('${data[i].firebaseKey}', '${currentMonth}')">
                                ${i + 1}
                            </strong>
                            <h2 class="info_subtitle">${data[i].humanName}</h2>
                        </div>
                        <div class="info__btn">
                            <button class="info_btn" onclick="editProduct('${data[i].firebaseKey}')">E</button>
                            <button class="info_btn" onclick="deleteProduct('${data[i].firebaseKey}')">D</button>
                            <a href="/Pages/Detail/detail.html?key=${data[i].firebaseKey}" class="info_btn">to'liq</a>
                        </div>
                    </div>
                    <span class="line"></span>
                    <div class="info__inner">
                        <div class="info__dates">
                            <strong class="info_strong-name">${data[i].somethinkName}</strong>
                            <strong class="info_date">Sotib olingan: ${data[i].buyDate}</strong>
                            <strong class="info_date">Sotiladigan: ${data[i].sellDate}</strong>
                        </div>
                        <div class="info__dates">
                            <strong class="info_strong-name">${data[i].monthlyPrice}$</strong>
                            <strong class="info_date">Berilgan: ${months} oyga</strong>
                            <strong class="info_date">Berishi kerak: ${giveMonths}oy</strong>
                        </div>
                    </div>
                </li>
            `
        }

    } else {
        infoList.innerHTML = `
            <h3 class="info_dont-have">
                Mahsulotlar mavjud emas!
            </h3>
        `;
    }
}
async function deleteProduct(firebaseKey){
    try{
        postProductHistory(firebaseKey)
        const deleteRes = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/products/${firebaseKey}.json`,{
            method: "DELETE"
        }) 
        getProducts()
    }catch(err){
        console.log(err)
    }
}
async function postProductHistory(firebaseKey){
    try{
        const productRes = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/products/${firebaseKey}.json`)
        const productData = await productRes.json()
        const data = {
            buyDate: productData.buyDate,
            buyPrice: productData.buyPrice,
            comment: productData.comment,
            humanName: productData.humanName,
            image: productData.image,
            monthlyPrice: productData.monthlyPrice,
            phone: productData.phone,
            sellDate: productData.sellDate,
            somethinkName: productData.somethinkName
        }

        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/history.json",{
            method: "POST",
            body: JSON.stringify(data)
        })
        
    }catch(err){
        console.log(err)
    }
}
async function editProduct(firebaseKey){
    footer.style.display = "flex"
    infoModal.style.display = "block"
    infoFormTitle.textContent = "Mahsulotni o'zgartirish"
    infoSubmitBtn.textContent = "o'zgartirish"

    try{
        const res = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/products/${firebaseKey}.json`)
        const data = await res.json()

        infoHumanName.value = data.humanName
        infoHumanPhone.value = data.phone
        infoBuyDate.value = data.buyDate
        infoSellDate.value = data.sellDate
        infoBuyPrice.value = data.buyPrice
        infoMonthlyPrice.value = data.monthlyPrice
        infoComment.value = data.comment
        infoSomethinkName.value = data.somethinkName
        isAddOrEdit = true
        editFirebaseKey = firebaseKey
    }catch(err){
        console.log(err)
    }
}

checkDate()
updateMonthlyStatus()
getProducts()