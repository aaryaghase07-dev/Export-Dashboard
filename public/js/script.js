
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






// Email Modal Functionality

// Email Modal Functionality

const emailModal = document.getElementById("emailModal");
const emailCompany = document.getElementById("emailCompany");
const recipientEmail = document.getElementById("recipientEmail");
const customRecipientGroup = document.getElementById("customRecipientGroup");

// Saved Buyer Email
document.addEventListener("click", function (e) {
    if (e.target.classList.contains("send-email-btn") &&
        e.target.dataset.email) {

        const email = e.target.dataset.email;
        const company = e.target.dataset.company;

        recipientEmail.value = email;
        recipientEmail.disabled = true;
        customRecipientGroup.style.display = "none";

        emailCompany.textContent = "To: " + company + " (" + email + ")";
        emailCompany.dataset.company = company;

        emailModal.style.display = "flex";
    }
});


// Custom Email
const customEmailBtn = document.getElementById("customEmailBtn");

if (customEmailBtn) {
    customEmailBtn.addEventListener("click", function () {
        recipientEmail.value = "";
        recipientEmail.disabled = false;
        customRecipientGroup.style.display = "block";

        emailCompany.textContent = "Send an email to your chosen recipient";
        emailCompany.dataset.company = "Custom Recipient";

        emailModal.style.display = "flex";
    });
}

// Send Email Form Submission

const sendEmailForm = document.getElementById("sendEmailForm");

if (sendEmailForm) {

    sendEmailForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const email = recipientEmail.value;
        const company = emailCompany.dataset.company;
        const subject = document.getElementById("emailSubject").value;
        const message = document.getElementById("emailMessage").value;

        try {

            const response = await fetch("/api/send-email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    company,
                    email,
                    subject,
                    message
                })
            });

            const data = await response.json();

            alert(data.message);

            if (response.ok) {
                sendEmailForm.reset();
                emailModal.style.display = "none";
            }

        } catch (error) {

            console.log(error);
            alert("Unable to send email.");

        }

    });

}

// Close Email Modal
const closeEmailModal = document.getElementById("closeEmailModal");

if (closeEmailModal) {
    closeEmailModal.addEventListener("click", function () {
        emailModal.style.display = "none";
    });
}




// Email Validation Form

const emailForm = document.getElementById("emailForm");

if (emailForm) {
    emailForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const emailResult = document.getElementById("emailResult");

        try {
            const response = await fetch("/api/validate-email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

           emailResult.textContent = data.message;

emailResult.className = "email-result";

if (data.status === "Valid") {
    emailResult.classList.add("valid");
} else if (data.status === "Invalid") {
    emailResult.classList.add("invalid");
} else {
    emailResult.classList.add("warning");
}
        } catch (error) {
            console.log(error);
            emailResult.textContent = "Something went wrong.";
            emailResult.style.color = "red";
        }
    });
}









// Validate Saved Buyers

const validateBuyerButtons = document.querySelectorAll(".validate-buyer-btn");

validateBuyerButtons.forEach((button) => {
    button.addEventListener("click", async function () {

        const email = this.dataset.email;
        const buyerId = this.dataset.id;
        const emailResult = document.getElementById("emailResult");
        const emailInput = document.getElementById("email");

        emailInput.value = email;
        emailResult.textContent = "Checking email...";
        emailResult.className = "email-result warning";

        try {
            const response = await fetch("/api/validate-email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
               body: JSON.stringify({ email, buyerId })
            });

            const data = await response.json();

            emailResult.textContent = data.message;
            emailResult.className = "email-result";

            if (data.status === "Valid") {
                emailResult.classList.add("valid");
            } else if (data.status === "Invalid") {
                emailResult.classList.add("invalid");
            } else {
                emailResult.classList.add("warning");
            }

        } catch (error) {
            console.log(error);
            emailResult.textContent = "Unable to verify email.";
            emailResult.className = "email-result warning";
        }
    });
});






















