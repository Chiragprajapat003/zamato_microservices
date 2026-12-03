const amqp = require("amqplib");
const Delivery = require("../models/Delivery");

const QUEUE = "rider_order_events";

async function startConsumer() {
  const connection = await amqp.connect(process.env.RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertQueue(QUEUE, { durable: true });

  channel.consume(QUEUE, async (message) => {
    if (!message) return;

    try {
      const event = JSON.parse(message.content.toString());

      if (event.type === "order.created") {
        await Delivery.updateOne(
          { orderId: event.orderId },
          {
            $setOnInsert: {
              orderId: event.orderId,
              userId: event.userId,
              restaurantId: event.restaurantId,
              deliveryAddress: event.deliveryAddress,
              status: "PENDING"
            }
          },
          { upsert: true }
        );

        console.log(`Delivery created for order ${event.orderId}`);
      }

      if (event.type === "order.cancelled") {
        await Delivery.updateOne(
          { orderId: event.orderId, status: "PENDING" },
          { $set: { status: "CANCELLED" } }
        );
      }

      channel.ack(message);
    } catch (error) {
      console.error("Failed to process rider event:", error.message);
      channel.nack(message, false, false);
    }
  });

  console.log(`Rider Service listening on ${QUEUE}`);
}

module.exports = startConsumer;