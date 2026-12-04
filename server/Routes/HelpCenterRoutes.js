import express from "express";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import { admin, protect } from "../Middleware/AuthMiddleware.js";
import Order from "../Models/OrderModel.js";
import {
    CommunityThread, SupportTicket, articleCovers, messageLimit, reasons, threadStates, ticketStates, topics,
} from "../Models/HelpCenterModels.js";

const objectId = /^[a-f0-9]{24}$/i;
const pageSize = 15;
const summary = { messages: 0, __v: 0 };
const notHidden = { $in: ["open", "locked"] };
const listSort = { updatedAt: -1, _id: -1 };

function fail(status, message) {
    throw Object.assign(new Error(message), { status });
}

function text(value, label, min, max) {
    const clean = typeof value === "string" ? value.trim() : "";
    if (clean.length < min || clean.length > max) fail(400, `${label} must contain ${min}–${max} characters.`);
    return clean;
}

function option(value, allowed, label) {
    if (!allowed.includes(value)) fail(400, `Choose a valid ${label}.`);
    return value;
}

function id(value) {
    if (typeof value !== "string" || !objectId.test(value)) fail(404, "This conversation was not found.");
    return new mongoose.Types.ObjectId(value);
}

function message(req) {
    return { name: req.user.name, body: text(req.body?.body, "Message", 2, 2000), staff: req.user.isAdmin === true };
}

async function list(model, filter, query, projection = summary) {
    const page = query.page === undefined ? 1 : Number(query.page);
    if (!Number.isInteger(page) || page < 1 || page > 10000) fail(400, "Invalid page.");
    const results = await model.find(filter, projection).sort(listSort)
        .skip((page - 1) * pageSize).limit(pageSize + 1).lean();
    return { items: results.slice(0, pageSize), hasMore: results.length > pageSize };
}

async function find(model, filter) {
    const result = await model.findOne(filter, { __v: 0 }).lean();
    if (!result) fail(404, "This conversation was not found.");
    return result;
}

async function addMessage(model, filter, statusFilter, entry, nextStatus) {
    const result = await model.findOneAndUpdate(
        { ...filter, ...statusFilter, [`messages.${messageLimit - 1}`]: { $exists: false } },
        { $push: { messages: entry }, ...(nextStatus && { $set: { status: nextStatus } }) },
        { new: true, projection: { __v: 0 } }
    ).lean();
    if (result) return result;
    await find(model, filter);
    fail(409, "This conversation is closed to replies or has reached its message limit.");
}

export const communityRouter = express.Router();
communityRouter.use("/manage", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
communityRouter.get("/", asyncHandler(async (req, res) => {
    const filter = { status: notHidden };
    if (req.query.topic) filter.topic = option(req.query.topic, topics, "topic");
    if (req.query.q) {
        const q = text(req.query.q, "Search", 1, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.title = new RegExp(q, "i");
    }
    res.json(await list(CommunityThread, filter, req.query, { title: 1, topic: 1, name: 1, cover: 1, status: 1, updatedAt: 1 }));
}));
communityRouter.get("/manage", protect, admin, asyncHandler(async (req, res) => {
    const filter = req.query.status ? { status: option(req.query.status, threadStates, "status") } : {};
    res.json(await list(CommunityThread, filter, req.query, { title: 1, topic: 1, name: 1, status: 1, updatedAt: 1 }));
}));
communityRouter.get("/manage/:id", protect, admin, asyncHandler(async (req, res) => {
    res.json(await find(CommunityThread, { _id: id(req.params.id) }));
}));
communityRouter.patch("/manage/:id/article", protect, admin, asyncHandler(async (req, res) => {
    const body = text(req.body?.body, "Opening paragraph", 10, 1200);
    const cover = option(req.body?.cover, articleCovers, "cover image");
    const raw = req.body?.sections;
    if (!Array.isArray(raw) || raw.length < 1 || raw.length > 8) fail(400, "An article needs 1–8 sections.");
    const sections = raw.map((section) => ({
        heading: text(section?.heading, "Section heading", 3, 120),
        body: text(section?.body, "Section text", 10, 2000),
    }));
    const thread = await CommunityThread.findByIdAndUpdate(
        id(req.params.id), { $set: { body, cover, sections } }, { new: true }
    ).lean();
    if (!thread) fail(404, "This conversation was not found.");
    res.json(thread);
}));
communityRouter.patch("/manage/:id", protect, admin, asyncHandler(async (req, res) => {
    const status = option(req.body?.status, threadStates, "status");
    const thread = await CommunityThread.findByIdAndUpdate(id(req.params.id), { $set: { status } }, { new: true }).lean();
    if (!thread) fail(404, "This conversation was not found.");
    res.json(thread);
}));
communityRouter.post("/", protect, asyncHandler(async (req, res) => {
    const thread = await CommunityThread.create({
        title: text(req.body?.title, "Title", 5, 120),
        body: text(req.body?.body, "Post", 10, 3000),
        topic: option(req.body?.topic, topics, "topic"),
        name: req.user.name,
    });
    res.status(201).json(thread);
}));
communityRouter.get("/:id", asyncHandler(async (req, res) => {
    res.json(await find(CommunityThread, { _id: id(req.params.id), status: notHidden }));
}));
communityRouter.post("/:id/messages", protect, asyncHandler(async (req, res) => {
    res.status(201).json(await addMessage(
        CommunityThread, { _id: id(req.params.id), status: notHidden }, { status: "open" }, message(req)
    ));
}));

export const supportRouter = express.Router();
supportRouter.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
supportRouter.use(protect);
function ticketFilter(req) {
    return { _id: id(req.params.id), ...(req.user.isAdmin === true ? {} : { owner: req.user._id }) };
}
supportRouter.get("/", asyncHandler(async (req, res) => {
    res.json(await list(SupportTicket, { owner: req.user._id }, req.query));
}));
supportRouter.get("/manage", admin, asyncHandler(async (req, res) => {
    const filter = req.query.status ? { status: option(req.query.status, ticketStates, "status") } : {};
    res.json(await list(SupportTicket, filter, req.query));
}));
supportRouter.post("/", asyncHandler(async (req, res) => {
    const reason = option(req.body?.reason, reasons, "reason");
    const title = text(req.body?.title, "Subject", 5, 120);
    const first = message(req);
    let order;
    if (req.body?.order) {
        order = id(req.body.order);
        if (!(await Order.exists({ _id: order, user: req.user._id }))) fail(404, "Your order was not found.");
    }
    const ticket = await SupportTicket.create({
        owner: req.user._id, order, title, reason, messages: [{ ...first, staff: false }],
    });
    res.status(201).json(ticket);
}));
supportRouter.get("/:id", asyncHandler(async (req, res) => {
    res.json(await find(SupportTicket, ticketFilter(req)));
}));
supportRouter.post("/:id/messages", asyncHandler(async (req, res) => {
    const staff = req.user.isAdmin === true;
    res.status(201).json(await addMessage(
        SupportTicket, ticketFilter(req), staff ? { status: { $ne: "resolved" } } : {},
        message(req), staff ? "awaiting_customer" : "open"
    ));
}));
supportRouter.patch("/:id/status", admin, asyncHandler(async (req, res) => {
    const status = option(req.body?.status, ["open", "resolved"], "status");
    const ticket = await SupportTicket.findByIdAndUpdate(id(req.params.id), { $set: { status } }, { new: true }).lean();
    if (!ticket) fail(404, "This conversation was not found.");
    res.json(ticket);
}));
