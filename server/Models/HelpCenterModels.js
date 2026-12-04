import mongoose from "mongoose";

export const topics = ["buying-advice", "device-help", "general"];
export const reasons = ["order", "payment", "account", "device", "other"];
export const threadStates = ["open", "locked", "hidden"];
export const articleCovers = ["everyday-phone", "data-transfer", "large-screen"];
export const ticketStates = ["open", "awaiting_customer", "resolved"];
export const messageLimit = 100;

const message = new mongoose.Schema({
    name: { type: String, required: true },
    body: { type: String, required: true },
    staff: { type: Boolean, default: false },
    at: { type: Date, default: Date.now },
});
const thread = new mongoose.Schema({
    title: { type: String, required: true },
    body: { type: String, required: true },
    topic: { type: String, enum: topics, required: true },
    name: { type: String, required: true },
    status: { type: String, enum: threadStates, default: "open" },
    cover: { type: String, enum: articleCovers },
    sections: { type: [{
        _id: false,
        heading: { type: String, required: true },
        body: { type: String, required: true },
    }], default: undefined },
    messages: { type: [message], default: [] },
}, { timestamps: true });
thread.index({ status: 1, updatedAt: -1, _id: -1 });
thread.index({ topic: 1, status: 1, updatedAt: -1, _id: -1 });

const ticket = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    title: { type: String, required: true },
    reason: { type: String, enum: reasons, required: true },
    status: { type: String, enum: ticketStates, default: "open" },
    messages: { type: [message], required: true },
}, { timestamps: true });
ticket.index({ owner: 1, updatedAt: -1, _id: -1 });
ticket.index({ status: 1, updatedAt: -1, _id: -1 });

export const CommunityThread = mongoose.model("CommunityThread", thread);
export const SupportTicket = mongoose.model("SupportTicket", ticket);
