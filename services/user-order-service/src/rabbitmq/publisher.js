const {
  getChannel,
  QUEUE: ORDER_QUEUE
} = require("./connection");

const RIDER_QUEUE = "rider_order_events";

const publishOrderEvent = async (event) => {
  const channel = getChannel();

  if (!channel) {
    throw new Error(
      "RabbitMQ channel is not ready"
    );
  }

  const queues = [ORDER_QUEUE, RIDER_QUEUE];
  const message = Buffer.from(JSON.stringify(event));

  try {
    await Promise.all(
      queues.map((queue) => channel.assertQueue(queue, { durable: true }))
    );

    for (const queue of queues) {
      channel.sendToQueue(queue, message, { persistent: true });
    }

    await channel.waitForConfirms();
  } catch (error) {
    throw new Error(`Failed to publish ${event.type} event: ${error.message}`);
  }

  console.log(
    "RabbitMQ event published:",
    event.type
  );
};

module.exports =
  publishOrderEvent;
