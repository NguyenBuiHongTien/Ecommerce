import express from "express";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import { admin, protect } from "../Middleware/AuthMiddleware.js";
import Order from "../Models/OrderModel.js";
import Product from "../Models/ProductModel.js";
import { verifyPayPalPayment } from "../utils/paypal.js";

const orderRouter = express.Router();

function fail(status, message) {
    throw Object.assign(new Error(message), { status });
}

async function findOrder(id, user) {
    if (!mongoose.isValidObjectId(id)) fail(404, "Order not found");
    const order = await Order.findOne(user.isAdmin ? { _id: id } : { _id: id, user: user._id });
    if (!order) fail(404, "Order not found");
    return order;
}

orderRouter.post("/", protect, asyncHandler(async (req, res) => {
    const { orderItems, shippingAddress } = req.body;
    if (!Array.isArray(orderItems) || !orderItems.length) fail(400, "No order items");
    if (!["address", "city", "postalCode", "country"].every(
        (key) => typeof shippingAddress?.[key] === "string" && shippingAddress[key].trim()
    )) fail(400, "Complete the shipping address");

    const quantities = new Map();
    for (const { product, qty } of orderItems.map((item) => item ?? {})) {
        if (typeof product !== "string" || !/^[\da-f]{24}$/i.test(product) ||
            !Number.isSafeInteger(qty) || qty < 1) fail(400, "Invalid order item");
        const id = product.toLowerCase();
        quantities.set(id, (quantities.get(id) ?? 0) + qty);
    }

    const products = await Product.find({ _id: { $in: [...quantities.keys()] } });
    if (products.length !== quantities.size) fail(400, "Product unavailable");

    let subtotal = 0;
    const items = products.map(({ _id, name, image, price, countInStock }) => {
        const qty = quantities.get(String(_id));
        if (!Number.isSafeInteger(qty) || qty > countInStock) fail(409, `Insufficient stock for ${name}`);
        const cents = Math.round(price * 100);
        if (!Number.isSafeInteger(cents) || cents < 0) fail(409, "Invalid product price");
        subtotal += cents * qty;
        return { product: _id, name, image, qty, price: cents / 100 };
    });
    if (!Number.isSafeInteger(subtotal)) fail(400, "Invalid order total");

    const shipping = subtotal <= 10000 ? 1500 : subtotal <= 20000 ? 1000 : subtotal <= 30000 ? 500 : 0;
    const tax = Math.round(subtotal / 10);
    const order = await Order.create({
        user: req.user._id,
        orderItems: items,
        shippingAddress,
        paymentMethod: process.env.DEMO_MODE === "true" ? "Demo" : "Paypal",
        taxPrice: tax / 100,
        shippingPrice: shipping / 100,
        totalPrice: (subtotal + shipping + tax) / 100,
    });
    res.status(201).json(order);
}));

orderRouter.get("/all", protect, admin, asyncHandler(async (req, res) => {
    const orders = await Order.find().sort({ _id: -1 }).populate("user", "name email");
    res.json(orders);
}));

orderRouter.get("/", protect, asyncHandler(async (req, res) => {
    res.json(await Order.find({ user: req.user._id }).sort({ _id: -1 }));
}));

orderRouter.get("/:id", protect, asyncHandler(async (req, res) => {
    const order = await findOrder(req.params.id, req.user);
    res.json(await order.populate("user", "name email"));
}));

orderRouter.put("/:id/pay", protect, asyncHandler(async (req, res) => {
    const order = await findOrder(req.params.id, req.user);
    if (order.isPaid) return res.json(order);

    let paymentResult;
    if (order.paymentMethod === "Demo") {
        if (process.env.DEMO_MODE !== "true") fail(409, "Demo payments are disabled");
        paymentResult = { id: `demo-${order.id}`, status: "SIMULATED" };
    } else {
        paymentResult = await verifyPayPalPayment(order, req.body.id);
    }

    let updated;
    await mongoose.connection.transaction(async (session) => {
        const current = await Order.findById(order.id).session(session);
        if (!current) fail(404, "Order not found");
        if (current.isPaid) {
            updated = current;
            return;
        }

        for (const { product, qty } of current.orderItems) {
            if (!Number.isSafeInteger(qty) || qty < 1) fail(409, "Invalid stored item quantity");
            const result = await Product.updateOne(
                { _id: product, countInStock: { $gte: qty } },
                { $inc: { countInStock: -qty } },
                { session }
            );
            if (!result.modifiedCount) fail(409, "Insufficient stock to complete this order");
        }
        current.isPaid = true;
        current.paidAt = new Date();
        current.paymentResult = paymentResult;
        updated = await current.save({ session });
    });
    res.json(updated);
}));

orderRouter.put("/:id/delivered", protect, admin, asyncHandler(async (req, res) => {
    const order = await findOrder(req.params.id, req.user);
    if (!order.isPaid) fail(409, "Only paid orders can be marked delivered");
    const updated = await Order.findOneAndUpdate(
        { _id: order.id, isDelivered: false },
        { isDelivered: true, deliveredAt: new Date() },
        { new: true }
    );
    res.json(updated ?? await Order.findById(order.id));
}));

export default orderRouter;
