const express = require("express");
const { DBConnection } = require("./db");
const authRoutes = require("./routes/auth");
const budegtRoutes = require("./routes/budget");
const app = express();

app.use(express.json());
DBConnection();

app.use("/api/auth", authRoutes);

app.use("/api/budget", budegtRoutes);

app.use((req, res) => {
  res.send("Hello");
});

app.listen(5000, () => {
  console.log(`Server is running on http://localhost:5000`);
});
