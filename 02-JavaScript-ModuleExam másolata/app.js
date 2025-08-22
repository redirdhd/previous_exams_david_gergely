document.addEventListener("DOMContentLoaded", function(){
    showWords();
});
document.getElementById("allCategories").addEventListener("click", function() {
    showWords();
});

function showWords(category = null) {
    const tableBody = document.querySelector("#words-table tbody");
    tableBody.innerHTML = "";
    downloadWords().then(function(words) {
        words.forEach((item) => {

            const isCategoryMatch = item.category === category || category === null;
            if (isCategoryMatch) {
                showWord(item, tableBody);
            }
            showCategoryButton(item.category);
        });
    });
}

function showCategoryButton(category = null) {
    const categoryFilterButtons = document.querySelector("#category-filter-buttons");
    if (!document.getElementById(category)) {
        const categoryButton = document.createElement("button");
        categoryButton.id = category;
        categoryButton.className = "btn btn-outline-primary";
        categoryButton.textContent = category;
        categoryFilterButtons.appendChild(categoryButton);
        categoryButton.addEventListener("click", () => showWords(category));
    }
}

document.getElementById("grade").addEventListener("click", function(e) {
    let totalPoints = 0;
    let userPoints = 0;
    let results = [];
    let successResults = [];
    let failedResults = [];

    if (localStorage.getItem("successResults")) {
        successResults = JSON.parse(localStorage.getItem("successResults"));
    }
    if (localStorage.getItem("failedResults")) {
        failedResults = JSON.parse(localStorage.getItem("failedResults"));
    }

    document.querySelectorAll(".englishInput").forEach(input => {
        input.classList.remove("input-green", "input-red");
        
        const point = Number(input.dataset.point);
        const isCorrect = input.value === input.name;
        input.classList.add(isCorrect ? "input-green" : "input-red");
        totalPoints += point;
        
        if (isCorrect) {
            userPoints += point;
            successResults.push(input.dataset.hungarian);
        } else {
            failedResults.push(input.dataset.hungarian);
        }
    });

    localStorage.setItem("successResults", JSON.stringify(successResults));
    localStorage.setItem("failedResults", JSON.stringify(failedResults));
    let pointPercentage = Math.ceil((userPoints / totalPoints) * 100);
    document.getElementById("pointProgress").style.width = pointPercentage + "%";
    document.getElementById("pointProgress").setAttribute("aria-valuenow", pointPercentage);
    document.getElementById("pointProgress").textContent = pointPercentage + "%";
});

document.getElementById("showResults").addEventListener("click", function() {
    const successResults = JSON.parse(localStorage.getItem("successResults"));
    const failedResults = JSON.parse(localStorage.getItem("failedResults"));
    const successResultList = document.getElementById("successResultsList");
    const failedResultList = document.getElementById("failedResultsList");
    
    successResultList.innerHTML = "";
    failedResultList.innerHTML = "";
    
    let successCount = successResults.reduce((acc, word) => {
        acc[word] = (acc[word] || 0) + 1;
        return acc;
    }, {});

    const sortedSuccessCount = Object.entries(successCount).sort((a, b) => b[1] - a[1]);
    sortedSuccessCount.forEach(([successWord, counter], i) => {
        if (i < 10) {
            const successWordLi = document.createElement("li");
            successWordLi.textContent = successWord + ": " + counter;
            successResultList.append(successWordLi);
        }
    });

    const failedCount = failedResults.reduce((acc, word) => {
        acc[word] = (acc[word] || 0) + 1;
        return acc;
    }, {});

    const sortedFailedCount = Object.entries(failedCount).sort((a, b) => b[1] - a[1]);
    sortedFailedCount.forEach(([failedWord, counter], i) => {
        if (i < 10) {
            const failedWordLi = document.createElement("li");
            failedWordLi.textContent = failedWord + ": " + counter;
            failedResultList.append(failedWordLi);
        }
    });
    const resultModal = new bootstrap.Modal(document.getElementById('resultModal'));
    resultModal.show();
}); 

function showWord(word, tableBody) {
    const wordLine = document.createElement("tr");
    wordLine.setAttribute("class", word.category+"CategoryTr categoryLine");
    const imageCell = document.createElement("td");
    const imageTag = document.createElement("img");
    imageTag.setAttribute("src", word.image);
    imageCell.append(imageTag);

    const hungarianCell = document.createElement("td");
    const hungarianText = document.createTextNode(word.hungarian);
    hungarianCell.append(hungarianText);

    const englishCell = document.createElement("td");
    const englishInput = document.createElement("input");
    englishInput.setAttribute("id", word.english + "-input");
    englishInput.setAttribute("name", word.english);
    englishInput.setAttribute("type", "text");
    englishInput.setAttribute("class", "englishInput");
    englishInput.setAttribute("data-point", word.point);
    englishInput.setAttribute("data-hungarian", word.hungarian);
    englishCell.append(englishInput);

    const pointCell = document.createElement("td");
    const pointText = document.createTextNode(word.point);
    pointCell.append(pointText);

    const categoryCell = document.createElement("td");
    const categoryText = document.createTextNode(word.category);
    categoryCell.append(categoryText);

    wordLine.append(imageCell)
    wordLine.append(hungarianCell)
    wordLine.append(englishCell)
    wordLine.append(pointCell)
    wordLine.append(categoryCell);

    tableBody.append(wordLine);
}

async function downloadWords() {
    const url = "https://siposm.hu/wordsAPI/getWords";
    const response = await fetch(url);
    return await response.json();
}
