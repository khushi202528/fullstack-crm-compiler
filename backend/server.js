const dotenv = require("dotenv");
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const compilerRoutes = require("./src/routes/compilerRoutes");
const customerRoutes = require("./src/routes/customerRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", function(req, res) {
    res.json({
        message: "CRM backend is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/compiler", compilerRoutes);
app.use("/api/customers", customerRoutes);

async function startServer() {
    await connectDB();

    app.listen(PORT, function() {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();
