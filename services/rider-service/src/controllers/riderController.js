const Rider = require("../models/Rider");
const Delivery = require("../models/Delivery");

async function createRider(req, res) {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        message: "Name and phone are required"
      });
    }

    const rider = await Rider.create({ name, phone });
    res.status(201).json({ rider });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function getRiders(req, res) {
  const riders = await Rider.find().sort({ createdAt: -1 });
  res.json({ riders });
}

async function assignRider(req, res) {
  try {
    const { riderId } = req.body;

    const [delivery, rider] = await Promise.all([
      Delivery.findOne({ orderId: req.params.orderId }),
      Rider.findById(riderId)
    ]);
      console.log([delivery, rider])
    if (!delivery) {
      return res.status(404).json({ message: "Delivery not found"});
    }

    if (!rider) {
      return res.status(404).json({ message: "Rider not found" });
    }

    if (!rider.available) {
      return res.status(409).json({ message: "Rider is unavailable" });
    }

    if (delivery.status !== "PENDING") {
      return res.status(409).json({ message: "Delivery is not pending" });
    }

    delivery.riderId = rider._id;
    delivery.status = "ASSIGNED";
    rider.available = false;

    await Promise.all([delivery.save(), rider.save()]);

    res.json({ message: "Rider assigned", delivery });
  } catch (error) {
    res.status(400).json({ message: "Invalid rider or order ID" });
  }
}

async function getDeliveries(req, res) {
  const deliveries = await Delivery.find()
    .populate("riderId", "name phone")
    .sort({ createdAt: -1 });

  res.json({ deliveries });
}

module.exports = {
  createRider,
  getRiders,
  assignRider,
  getDeliveries
};