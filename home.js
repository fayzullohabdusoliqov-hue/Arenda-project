const sidebar = document.querySelector(".site__sidebar")
const footer = document.querySelector(".site__footer")
const headerBtn = document.querySelector(".header_btn")
const historyModal = document.querySelector(".history__form")
const historyBtn = document.querySelector(".history_btn")
const historyCloseBtn = document.querySelector(".form_close")
const historySubmitBtn = document.querySelector(".history_submit")
const infoHumanName = document.querySelector("#name")
const infoHumanPhone = document.querySelector("#phone")
const infoSomethinkName = document.querySelector("#somethinkName")
const infoBuyDate = document.querySelector("#buyDate")
const infoSellDate = document.querySelector("#sellDate")
const infoBuyPrice = document.querySelector("#buyPrice")
const infoMonthlyPrice = document.querySelector("#monthlyPrice")
const infoImage = document.querySelector("#image")
const infoComment = document.querySelector("#comment")
const historyList = document.querySelector(".history__list")
const dashboardSpent = document.querySelector("#spent")
const dashboardProfit = document.querySelector("#profit")
const dashboardProfitHave = document.querySelector("#profitHave")
const dashboardProfitGive = document.querySelector("#profitGive")
const dashboardSomethinks = document.querySelector("#somethinks")
const commentList = document.querySelector(".comment__list")
const commentBtn = document.querySelector(".comment_btn")
const commentModal = document.querySelector(".comment__form")
const commentClose = document.querySelector(".comment_close")
const comment = document.querySelector("#commentInput")
const commentSubmit = document.querySelector(".comment_submit")

isOpenSidebar = false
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

commentBtn.addEventListener("click", (evt) => {
    evt.preventDefault()
    footer.style.display = "flex"
    commentModal.style.display = "block"
})
commentClose.addEventListener("click", (evt) => {
    evt.preventDefault()
    footer.style.display = "none"
    commentModal.style.display = "none"
    comment.value = ""
})
commentSubmit.addEventListener("click", async(evt) => {
    evt.preventDefault()
    try{
        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/comments.json",{
            method: "POST",
            body: JSON.stringify({
                comment: comment.value
            })
        })
        const data = await res.json()

        if(data){
            getComments()
            footer.style.display = "none"
            commentModal.style.display = "none"
        }
    }catch(err){
        console.log(err.message)
    }
})

historyBtn.addEventListener("click", (evt) => {
    evt.preventDefault()
    footer.style.display = "flex"
    historyModal.style.display = "block"
    isAddOrEdit = false
})
historyCloseBtn.addEventListener("click", (evt) => {
    evt.preventDefault()
    footer.style.display = "none"
    historyModal.style.display = "none"
})
historySubmitBtn.addEventListener("click", async(evt) => {
    evt.preventDefault()
    const image = await stringImage(infoImage.files[0])

    try{
        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/history.json",{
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
            })
        })
        const data = await res.json()
    
        if(data){
            getHistory()
            footer.style.display = "none"
            historyModal.style.display = "none"
        }
    }catch(err){
        console.log(err)
        alert(err)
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

async function getHistory(){
    try{
        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/history.json")
        const json = await res.json()

        if(json){
            const data = Object.entries(json).map(([key,value]) => ({firebaseKey: key, ...value}))
            renderHistory(data)
        }else{
            renderHistory(null)
        }
    }catch(err){
        console.log(err)
    }
}
async function deleteHistory(firebaseKey){
    try{
        const res = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/history/${firebaseKey}.json`, {
            method: "DELETE"
        })
        getHistory()
    }catch(err){
        console.log(err)
    }
}
function renderHistory(data){
    if(data){
        historyList.innerHTML = ""
        data.forEach((el) => {
            historyList.innerHTML += `
            <li class="history_item">
              <div class="history__content">
                <div class="history__user">
                    <div class="history__info">
                        <h2 class="history_name">${el.humanName}</h2>
                        <p class="history_product">${el.somethinkName}</p>
                    </div>
                </div>
                <div class="history__btn">
                    <a href="/Pages/History/history.html?key=${el.firebaseKey}" class="history_detail">to'liq</a>
                    <button class="history_delete" onclick="deleteHistory('${el.firebaseKey}')">D</button>
                </div>
              </div>
            </li>
            `
        })
    }else{
        historyList.innerHTML = `
            <h3 class='somethinks_dont-have'>Tarix mavjud emas!</h3>
        `
    }
}

async function getComments(){
    try{
        const res = await fetch("https://variant-4d481-default-rtdb.firebaseio.com/comments.json")
        const json = await res.json()
        
        if(json){
            const data = Object.entries(json).map(([firebaseKey, value]) => ({firebaseKey, ...value}))
            renderComments(data)
        }else{
            renderComments(json)
        }
    }catch(err){
        console.log(err.message)
    }
}
async function deleteComment(firebaseKey){
    try{
        const res = await fetch(`https://variant-4d481-default-rtdb.firebaseio.com/comments/${firebaseKey}.json`,{
            method: "DELETE"
        })
        getComments()
    }catch(err){
        console.log(err.message)
    }
}
function renderComments(data){
    if(data){
        commentList.innerHTML = ""
        for(let i = 0; i < data.length; i++){
            commentList.innerHTML += `
                <li class="comment__item">
                    <p class="comment_text">${data[i].comment}</p>
                    <button class="comment_delete" onclick="deleteComment('${data[i].firebaseKey}')">D</button>
                </li>
            `
        }
    }else{
        commentList.innerHTML = `
            <h3 class='somethinks_dont-have'>Kommentlar mavjud emas!</h3>
        `
    }
}

function getMonthCount(startDate, endDate) {
    const [startYear, startMonth] = startDate.split("-").map(Number)
    const [endYear, endMonth] = endDate.split("-").map(Number)

    return (endYear - startYear) * 12 + (endMonth - startMonth) + 1
}
function calculateProfit(startDate, endDate, monthlyPayment) {
    const months = getMonthCount(startDate, endDate)

    return months * monthlyPayment
}
function canculateFalses(startDate, endDate, trueCount) {
    const months = getMonthCount(startDate, endDate)

    return Math.max(0, months - trueCount)
}
async function getProducts() {
    try {
        const res = await fetch(
            "https://variant-4d481-default-rtdb.firebaseio.com/products.json"
        )

        if (!res.ok) throw new Error("Ma'lumotlarni olishda xatolik")

        const json = await res.json()

        let spentTotal = 0
        let profitTotal = 0
        let profitHave = 0
        let profitGive = 0

        if (json) {
            const data = Object.values(json)

            for (const product of data) {
                const monthlyPrice = Number(product.monthlyPrice) || 0
                const buyPrice = Number(product.buyPrice) || 0

                spentTotal += buyPrice

                const totalMonths = getMonthCount(
                    product.buyDate,
                    product.sellDate
                )

                profitTotal += calculateProfit(
                    product.buyDate,
                    product.sellDate,
                    monthlyPrice
                )

                const monthlyStatus = product.monthlyStatus || {}

                let trueCount = 0

                const [startYear, startMonth] =
                    product.buyDate.split("-").map(Number)

                for (let i = 0; i < totalMonths; i++) {
                    const date = new Date(startYear, startMonth - 1 + i)

                    const year = date.getFullYear()
                    const month = String(date.getMonth() + 1).padStart(2, "0")

                    const key = `${year}-${month}`

                    if (monthlyStatus[key] === true) {
                        trueCount++
                    }
                }

                profitHave += trueCount * monthlyPrice

                profitGive += canculateFalses(
                    product.buyDate,
                    product.sellDate,
                    trueCount
                ) * monthlyPrice
            }

            dashboardSomethinks.textContent = `${data.length} ta`
            dashboardProfit.textContent = `${profitTotal - spentTotal}$`
            dashboardProfitHave.textContent = `${profitHave}$`
            dashboardProfitGive.textContent = `${profitGive}$`
            dashboardSpent.textContent = `${spentTotal}$`

        } else {
            dashboardSomethinks.textContent = "0 ta"
            dashboardProfit.textContent = "0$"
            dashboardProfitHave.textContent = "0$"
            dashboardProfitGive.textContent = "0$"
            dashboardSpent.textContent = "0$"
        }

    } catch (err) {
        console.log(err)
    }
}

getProducts()
getComments()
getHistory()