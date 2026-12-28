
const buyerSearch = document.getElementById("buyerSearch");

if (buyerSearch) {
    buyerSearch.addEventListener("input", function () {
        const searchValue = this.value.toLowerCase();

        const rows = document.querySelectorAll("#buyersTableBody tr");

        rows.forEach((row) => {
            const company = row.cells[0].textContent.toLowerCase();
            const country = row.cells[1].textContent.toLowerCase();

            if (company.includes(searchValue) || country.includes(searchValue)) {
                row.style.display = "";
            } else {
                row.style.display = "none";
            }
        });
    });
}




















const searchForm = document.getElementById("searchForm");

if (searchForm) {
    searchForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const product = document.getElementById("product").value;
        const country = document.getElementById("country").value;
        const buyerType = document.getElementById("buyerType").value;

        const message = document.getElementById("searchMessage");
        const resultsBody = document.getElementById("searchResultsBody");

        message.textContent = "Searching online...";
        resultsBody.innerHTML = "";

        try {
            const response = await fetch("/api/search-buyers", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    product,
                    country,
                    buyerType
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = data.message;
                return;
            }

            message.textContent = data.message;

            data.results.forEach((result) => {
                const row = document.createElement("tr");

                const company = document.createElement("td");
                company.textContent = result.title;

                const countryCell = document.createElement("td");
                countryCell.textContent = country;

                const emailCell = document.createElement("td");
emailCell.textContent = result.email || "Not Available";

                const website = document.createElement("td");
                const link = document.createElement("a");

                link.href = result.url;
                link.textContent = "Visit Website";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                website.appendChild(link);

               const action = document.createElement("td");

const saveButton = document.createElement("button");
saveButton.textContent = "Save";
saveButton.className = "save-btn";

saveButton.addEventListener("click", async function () {

    const response = await fetch("/api/save-buyer", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
    company_name: result.title,
    country: country,
    email: result.email,
    website: result.url,
    buyer_type: buyerType
})
    });

    const data = await response.json();

if (response.ok) {
    saveButton.textContent = "Saved ✓";
    saveButton.disabled = true;
    saveButton.classList.add("saved-btn");
} else {
    alert(data.message);
}

});

action.appendChild(saveButton);

row.append(company, countryCell, emailCell, website, action);

                resultsBody.appendChild(row);
            });

        } catch (error) {
            console.log(error);
            message.textContent = "Unable to search online.";
        }
    });
}















// const searchForm = document.getElementById('searchForm');

// if (searchForm) {
//     searchForm.addEventListener('submit', async (event) => {
//         event.preventDefault();

//         const product = document.getElementById('product').value;
//         const country = document.getElementById('country').value;
//         const buyerType = document.getElementById('buyerType').value;

//         try {
//             const response = await fetch('/api/search-buyers', {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json'
//                 },
//                 body: JSON.stringify({
//                     product,
//                     country,
//                     buyerType
//                 })
//             });

//             const data = await response.json();

//             document.getElementById('searchMessage').innerHTML =
//                 `<p>${data.message}</p>
//                  <p>Product: ${data.searchDetails.product}</p>
//                  <p>Country: ${data.searchDetails.country}</p>
//                  <p>Buyer Type: ${data.searchDetails.buyerType}</p>`;

//         } catch (error) {
//             document.getElementById('searchMessage').textContent =
//                 'Something went wrong!';
//         }
//     });
// }









// const emailForm = document.getElementById('emailForm');

// if (emailForm) {
//     emailForm.addEventListener('submit', async (event) => {
//         event.preventDefault();

//         const email = document.getElementById('email').value;

//         try {
//             const response = await fetch('/api/validate-email', {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json'
//                 },
//                 body: JSON.stringify({ email })
//             });

//             const data = await response.json();

//             document.getElementById('emailResult').innerHTML =
//                 `<h3>${data.status}</h3>
//                  <p>${data.message}</p>`;

//         } catch (error) {
//             document.getElementById('emailResult').textContent =
//                 'Something went wrong!';
//         }
//     });
// }





// // All Buyers Search

// const buyerSearch = document.getElementById('buyerSearch');

// if (buyerSearch) {
//     buyerSearch.addEventListener('input', () => {

//         const searchValue = buyerSearch.value.toLowerCase();

//         const rows = document.querySelectorAll(
//             '#buyersTableBody tr'
//         );

//         rows.forEach(row => {
//             const buyerDetails = row.textContent.toLowerCase();

//             if (buyerDetails.includes(searchValue)) {
//                 row.style.display = '';
//             } else {
//                 row.style.display = 'none';
//             }
//         });

//     });
// }


// // AI Buyer Classification

// const classificationForm = document.getElementById('classificationForm');

// if (classificationForm) {

//     classificationForm.addEventListener('submit', async (event) => {

//         event.preventDefault();

//         const company = document.getElementById('company').value;
//         const buyerCountry = document.getElementById('buyerCountry').value;
//         const buyerCategory = document.getElementById('buyerCategory').value;

//         try {

//             const response = await fetch('/api/classify-buyer', {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json'
//                 },
//                 body: JSON.stringify({
//                     company,
//                     buyerCountry,
//                     buyerCategory
//                 })
//             });

//             const data = await response.json();

//             document.getElementById('classificationResult').innerHTML = `
//                 <h3>${data.classification}</h3>
//                 <p>${data.message}</p>
//                 <p>Company: ${data.company}</p>
//                 <p>Country: ${data.country}</p>
//                 <p>Buyer Type: ${data.buyerType}</p>
//             `;

//         } catch (error) {

//             document.getElementById('classificationResult').textContent =
//                 'Something went wrong!';

//         }

//     });

// }