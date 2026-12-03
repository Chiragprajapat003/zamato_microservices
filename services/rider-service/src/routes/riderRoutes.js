const express = require("express");
const {
  createRider,
  getRiders,
  assignRider,
  getDeliveries
} = require("../controllers/riderController");

const router = express.Router();

router.post("/", createRider);
router.get("/", getRiders);
router.get("/deliveries", getDeliveries);
router.patch("/deliveries/:orderId/assign", assignRider);

module.exports = router;