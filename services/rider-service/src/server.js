require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const startConsumer = require("./rabbitmq/consumer");
const riderRoutes = require("./routes/riderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "rider-service", status: "OK" });
});

app.use("/api/riders", riderRoutes);

async function startServer() {
  try {
    await connectDB();
    await startConsumer();

    const port = process.env.PORT || 5003;
    app.listen(port, () => {
      console.log(`Rider Service running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start Rider Service:", error.message);
    process.exit(1);
  }
}

startServer();