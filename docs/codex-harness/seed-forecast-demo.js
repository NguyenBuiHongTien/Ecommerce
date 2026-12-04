(() => {
  const topology = db.hello();
  if (db.getName() !== "ecommerce_demo" || topology.setName !== "demo" ||
      topology.me !== "mongo:27017" || !topology.isWritablePrimary) {
    throw new Error("Run only against the writable MongoDB in the local Ecommerce Docker demo.");
  }

  const customer = db.users.findOne({ email: "user@example.com", isAdmin: false }, { _id: 1 });
  const products = db.products.find({ price: { $gt: 0 } }, { name: 1, image: 1, price: 1 })
    .sort({ _id: 1 }).limit(16).toArray().filter(({ name, image, price }) =>
      name && image && Number.isSafeInteger(Math.round(Number(price) * 100))
    );
  if (!customer || !products.length) throw new Error("Start the Docker demo and let its original seed finish first.");

  const monday = new Date();
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  const source = "forecast-history-v1";
  const operations = [];

  for (let weeksAgo = 12; weeksAgo >= 1; weeksAgo--) {
    const weekStart = new Date(monday);
    weekStart.setUTCDate(weekStart.getUTCDate() - 7 * weeksAgo);
    const weekNumber = Math.floor(weekStart.getTime() / (7 * 86400000));
    const volume = 12 + (weekNumber * 17 + weekNumber % 5 * 7) % 15;

    for (let index = 0; index < volume; index++) {
      const id = new ObjectId("fde2026a" + weekNumber.toString(16).padStart(8, "0") + index.toString(16).padStart(8, "0"));
      const product = products[(weekNumber + index * 7) % products.length];
      const qty = index % 8 === 0 ? 2 : 1;
      const subtotal = Math.round(product.price * 100) * qty;
      const tax = Math.round(subtotal / 10);
      const shipping = subtotal <= 10000 ? 1500 : subtotal <= 20000 ? 1000 : subtotal <= 30000 ? 500 : 0;
      const createdAt = new Date(weekStart);
      createdAt.setUTCDate(createdAt.getUTCDate() + 1 + index % 5);
      createdAt.setUTCHours(9 + index % 8, index * 11 % 60);
      const paidAt = new Date(createdAt.getTime() + 15 * 60000);
      const deliveredAt = new Date(paidAt.getTime() + 86400000);

      operations.push({
        updateOne: {
          filter: { _id: id, demoSeedSource: source },
          update: { $setOnInsert: {
            demoSeedSource: source, user: customer._id,
            orderItems: [{ _id: new ObjectId(), product: product._id, name: product.name,
              image: product.image, price: Number(product.price), qty }],
            shippingAddress: { address: "Demo delivery address", city: "Demo City", postalCode: "00000", country: "Demo" },
            paymentMethod: "Demo", taxPrice: tax / 100, shippingPrice: shipping / 100,
            totalPrice: (subtotal + shipping + tax) / 100,
            isPaid: true, paidAt, isDelivered: true, deliveredAt,
            createdAt, updatedAt: deliveredAt,
          } },
          upsert: true,
        },
      });
    }
  }

  const result = db.orders.bulkWrite(operations, { ordered: true });
  printjson({
    added: result.upsertedCount,
    alreadyPresent: result.matchedCount,
    expectedInRecentHistory: operations.length,
    totalDemoForecastOrders: db.orders.countDocuments({ demoSeedSource: source }),
    completedWeeks: 12,
  });
})();
