
require("dotenv").config();

console.log(
    process.env.TAVILY_API_KEY
        ? "Tavily API key loaded successfully!"
        : "Tavily API key not found!"
);

const dns = require("dns").promises;

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

transporter.verify((error, success) => {
    if (error) {
        console.log("Gmail connection failed:", error);
    } else {
        console.log("Gmail server is ready to send emails!");
    }
});




const express=require("express")
const app=express();

const path=require("path")
//set views folder to tell express where is our views folder

const db = require("./db");

app.set("views",path.join(__dirname,"views"));
app.set("view engine","ejs");

//set public folder to tell express where is our views folder
app.use(express.static(path.join(__dirname,"public")));

//we use this middleware to parse incoming data when handling post request
app.use(express.urlencoded({extended:true}));
app.use(express.json());


app.get("/", (req, res) => {

    db.query("SELECT * FROM buyers", (err, buyers) => {
        if (err) return res.send("Error fetching buyers");

        db.query("SELECT COUNT(*) AS totalBuyers FROM buyers", (err, countResult) => {
            if (err) return res.send("Error counting buyers");

            db.query(
                "SELECT COUNT(*) AS validEmails FROM buyers WHERE status = 'Valid'",
                (err, validResult) => {
                    if (err) return res.send("Error counting valid emails");

                    db.query(
                        "SELECT COUNT(*) AS emailsSent FROM email_history WHERE status = 'Sent'",
                        (err, emailResult) => {
                            if (err) return res.send("Error counting sent emails");

                            res.render("dashboard.ejs", {
                                buyers: buyers,
                                totalBuyers: countResult[0].totalBuyers,
                                validEmails: validResult[0].validEmails,
                                emailsSent: emailResult[0].emailsSent
                            });
                        }
                    );
                }
            );
        });
    });

});



app.get("/buyers", (req, res) => {

    db.query("SELECT * FROM buyers", (err, results) => {

        if (err) {
            return res.send("Error fetching buyers");
        }

        res.render("buyers.ejs", {
            buyers: results
        });

    });

});


async function findBusinessEmail(companyName, website, content) {

    // First, check whether the email is already in the search result
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

    let emails = content.match(emailPattern);

    if (emails && emails.length > 0) {
        return emails[0];
    }

    // If not found, search online for the company's public email
    try {

        const query = `Official contact email address of ${companyName} ${website}`;

        const response = await fetch("https://api.tavily.com/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.TAVILY_API_KEY}`
            },
            body: JSON.stringify({
                query: query,
                search_depth: "basic",
                max_results: 3
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return "Not Available";
        }

        const searchText = (data.results || [])
            .map(result => result.content)
            .join(" ");

        emails = searchText.match(emailPattern);

        return emails ? emails[0] : "Not Available";

    } catch (error) {

        console.log("Email search error:", error);
        return "Not Available";

    }
}

app.post('/api/search-buyers', async (req, res) => {

    const { product, country, buyerType } = req.body;

    const query = `${product} ${buyerType} companies in ${country}`;

    try {

        const response = await fetch("https://api.tavily.com/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.TAVILY_API_KEY}`
            },
            body: JSON.stringify({
                query: query,
                search_depth: "basic",
                max_results: 5
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.log("Tavily error:", data);
            return res.status(response.status).json({
                message: "Online search failed. Please try again."
            });
        }

       const buyersWithEmails = await Promise.all(
    data.results.map(async (result) => {

        const email = await findBusinessEmail(
            result.title,
            result.url,
            result.content || ""
        );

        return {
            ...result,
            email: email
        };
    })
);

res.json({
    message: "Buyer search completed successfully!",
    results: buyersWithEmails
});

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Something went wrong during online search."
        });

    }

});





app.post("/api/save-buyer", (req, res) => {

   const { company_name, country, email, website, buyer_type } = req.body;
    const checkSql = `
        SELECT id FROM buyers
        WHERE LOWER(TRIM(company_name)) = LOWER(TRIM(?))
        AND LOWER(TRIM(country)) = LOWER(TRIM(?))
        LIMIT 1
    `;

    db.query(checkSql, [company_name, country], (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Database error."
            });
        }

        if (results.length > 0) {
            return res.status(409).json({
                message: "This buyer is already saved!"
            });
        }

        const insertSql = `
    INSERT INTO buyers
    (company_name, country, email, website, buyer_type, status)
    VALUES (?, ?, ?, ?, ?, ?)
`;

        db.query(
            insertSql,
           [company_name, country, email, website, buyer_type, "Pending"],
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        message: "Unable to save buyer."
                    });
                }

                res.json({
                    message: "Buyer saved successfully!"
                });

            }
        );

    });

});



app.get("/test-email", async (req, res) => {
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: "ExportFlow Test Email",
            text: "Hello! ExportFlow email sending is working successfully."
        });

        res.send("Test email sent successfully!");

    } catch (error) {
        console.log("Email sending failed:", error);
        res.status(500).send("Email sending failed.");
    }
});


app.post("/api/send-email", async (req, res) => {

   const { email, subject, message } = req.body;
const company = req.body.company || "Custom Recipient";

    if (!company || !email || !subject || !message) {
        return res.status(400).json({
            message: "Please fill all fields."
        });
    }

    try {

        // Send email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: subject,
            text: message
        });

        // Save successful email in MySQL
        const sql = `
            INSERT INTO email_history
            (company_name, email, subject, status)
            VALUES (?, ?, ?, ?)
        `;

        db.query(sql, [company, email, subject, "Sent"], (err) => {

            if (err) {
                console.log("Email history error:", err);

                return res.status(500).json({
                    message: "Email sent, but history could not be saved."
                });
            }

            res.json({
                message: "Email sent successfully!"
            });

        });

    } catch (error) {

        console.log("Email sending error:", error);

        res.status(500).json({
            message: "Unable to send email. Please try again."
        });

    }

});


app.get("/history", (req, res) => {
    const sql = "SELECT * FROM email_history ORDER BY sent_at DESC";

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Email history error:", err);
            return res.status(500).send("Unable to load email history.");
        }

        res.render("history", {
            emails: results
        });
    });
});















app.get("/validation", (req, res) => {
    const sql = `
        SELECT id, company_name, email, country
        FROM buyers
        WHERE email IS NOT NULL
        AND email != ''
        AND email != 'Not Available'
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Buyer validation error:", err);
            return res.status(500).send("Unable to load buyers.");
        }

        res.render("validation.ejs", {
            buyers: results
        });
    });
});

app.post("/api/validate-email", async (req, res) => {
    const { email, buyerId } = req.body;

    if (!email) {
        return res.status(400).json({
            status: "Invalid",
            message: "Please enter an email address."
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let status;
    let message;

    if (!emailPattern.test(email)) {
        status = "Invalid";
        message = "Invalid email format.";
    } else {
        const domain = email.split("@")[1];

        try {
            const mxRecords = await dns.resolveMx(domain);

            if (mxRecords.length > 0) {
                status = "Valid";
                message = "Valid email format and domain has MX records.";
            } else {
                status = "Invalid";
                message = "No mail server records found for this domain.";
            }
        } catch (error) {
            console.log("DNS validation error:", error);

            if (error.code === "ENODATA" || error.code === "ENOTFOUND") {
                status = "Invalid";
                message = "No valid mail records found for this domain.";
            } else {
                status = "Unable to Verify";
                message = "Unable to verify this email domain. Please try again.";
            }
        }
    }

    // Update MySQL only when validating a saved buyer
    if (buyerId) {
        const savedStatus = status === "Unable to Verify" ? "Pending" : status;

        db.query(
            "UPDATE buyers SET status = ? WHERE id = ?",
            [savedStatus, buyerId],
            (err) => {
                if (err) {
                    console.log("Buyer status update error:", err);
                    return res.status(500).json({
                        status: "Unable to Verify",
                        message: "Validation completed, but result could not be saved."
                    });
                }

                return res.json({ status, message });
            }
        );
    } else {
        return res.json({ status, message });
    }
});


app.get("/test-db", (req, res) => {
    db.query("SELECT * FROM buyers", (err, results) => {
        if (err) {
            return res.send("Database query failed");
        }

        res.json(results);
    });
});

app.get('/discovery', (req, res) => {
    res.render('discovery.ejs');
});





app.get('/report', (req, res) => {
    res.render('report');
});


let port=3000;
app.listen(port,(req,res)=>{
    console.log("app is listening");
});

