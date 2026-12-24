const searchForm = document.getElementById('searchForm');

if (searchForm) {
    searchForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const product = document.getElementById('product').value;
        const country = document.getElementById('country').value;
        const buyerType = document.getElementById('buyerType').value;

        try {
            const response = await fetch('/api/search-buyers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    product,
                    country,
                    buyerType
                })
            });

            const data = await response.json();

            document.getElementById('searchMessage').innerHTML =
                `<p>${data.message}</p>
                 <p>Product: ${data.searchDetails.product}</p>
                 <p>Country: ${data.searchDetails.country}</p>
                 <p>Buyer Type: ${data.searchDetails.buyerType}</p>`;

        } catch (error) {
            document.getElementById('searchMessage').textContent =
                'Something went wrong!';
        }
    });
}









const emailForm = document.getElementById('emailForm');

if (emailForm) {
    emailForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.getElementById('email').value;

        try {
            const response = await fetch('/api/validate-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            document.getElementById('emailResult').innerHTML =
                `<h3>${data.status}</h3>
                 <p>${data.message}</p>`;

        } catch (error) {
            document.getElementById('emailResult').textContent =
                'Something went wrong!';
        }
    });
}





// All Buyers Search

const buyerSearch = document.getElementById('buyerSearch');

if (buyerSearch) {
    buyerSearch.addEventListener('input', () => {

        const searchValue = buyerSearch.value.toLowerCase();

        const rows = document.querySelectorAll(
            '#buyersTableBody tr'
        );

        rows.forEach(row => {
            const buyerDetails = row.textContent.toLowerCase();

            if (buyerDetails.includes(searchValue)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });

    });
}


// AI Buyer Classification

const classificationForm = document.getElementById('classificationForm');

if (classificationForm) {

    classificationForm.addEventListener('submit', async (event) => {

        event.preventDefault();

        const company = document.getElementById('company').value;
        const buyerCountry = document.getElementById('buyerCountry').value;
        const buyerCategory = document.getElementById('buyerCategory').value;

        try {

            const response = await fetch('/api/classify-buyer', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    company,
                    buyerCountry,
                    buyerCategory
                })
            });

            const data = await response.json();

            document.getElementById('classificationResult').innerHTML = `
                <h3>${data.classification}</h3>
                <p>${data.message}</p>
                <p>Company: ${data.company}</p>
                <p>Country: ${data.country}</p>
                <p>Buyer Type: ${data.buyerType}</p>
            `;

        } catch (error) {

            document.getElementById('classificationResult').textContent =
                'Something went wrong!';

        }

    });

}