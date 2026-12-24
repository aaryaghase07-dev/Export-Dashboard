const express=require("express")
const app=express();

const path=require("path")
//set views folder to tell express where is our views folder

app.set("views",path.join(__dirname,"views"));
app.set("view engine","ejs");

//set public folder to tell express where is our views folder
app.use(express.static(path.join(__dirname,"public")));

//we use this middleware to parse incoming data when handling post request
app.use(express.urlencoded({extended:true}));
app.use(express.json());


app.get("/",(req,res)=>{
    res.render("dashboard.ejs");
});

app.get('/discovery', (req, res) => {
    res.render('discovery.ejs');
});


app.post('/api/search-buyers', (req, res) => {
    const { product, country, buyerType } = req.body;


    res.json({
        message: 'Buyer search request received successfully!',
        searchDetails: {
            product: product,
            country: country,
            buyerType: buyerType
        }
    });
});


app.get('/validation', (req, res) => {
    res.render('validation.ejs');
});

app.post('/api/validate-email', (req, res) => {
    const { email } = req.body;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailPattern.test(email)) {
        res.json({
            status: 'Valid',
            message: 'Email format is valid!'
        });
    } else {
        res.json({
            status: 'Invalid',
            message: 'Please enter a valid email address.'
        });
    }
});

app.get('/classification', (req, res) => {
    res.render('classification');
});

app.post('/api/classify-buyer', (req, res) => {

    const { company, buyerCountry, buyerCategory } = req.body;

    let potential;

    if (buyerCategory === 'Importer') {
        potential = 'High Potential';
    } else if (buyerCategory === 'Wholesaler') {
        potential = 'Medium Potential';
    } else {
        potential = 'Low Potential';
    }

    res.json({
        company: company,
        country: buyerCountry,
        buyerType: buyerCategory,
        classification: potential,
        message: 'Buyer classified successfully!'
    });

});

app.get('/history', (req, res) => {
    res.render('history');
});
app.get('/report', (req, res) => {
    res.render('report');
});
app.get("/buyers",(req,res)=>{
    res.render("buyers")
})

let port=3000;
app.listen(port,(req,res)=>{
    console.log("app is listening");
});

