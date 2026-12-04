import { readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import Category from "./Models/CategoryModel.js";
import Product from "./Models/ProductModel.js";
import User from "./Models/UserModel.js";
import users from "./data/users.js";

export const demoImages = fileURLToPath(new URL("../images/", import.meta.url));

const catalog = {
    iphone12: ["Apple iPhone 12", 299],
    iphone13: ["Apple iPhone 13", 399],
    iphone14: ["Apple iPhone 14", 499],
    iphone15: ["Apple iPhone 15", 599],
    redmagic8pro: ["REDMAGIC 8 Pro", 449],
    redmagic9pro: ["REDMAGIC 9 Pro", 549],
    redmagic10pro: ["REDMAGIC 10 Pro", 649],
    redmagicnova: ["REDMAGIC Nova", 499],
    samsungs22ultra: ["Samsung Galaxy S22 Ultra", 399],
    samsungs23ultra: ["Samsung Galaxy S23 Ultra", 499],
    samsungs24ultra: ["Samsung Galaxy S24 Ultra", 599],
    vivov30e: ["Vivo V30e", 249],
    vivox100: ["Vivo X100", 429],
    xiaomi12t: ["Xiaomi 12T", 249],
    xiaomi14t: ["Xiaomi 14T", 399],
};

export async function seedDemoData() {
    for (const user of users) {
        await User.updateOne({ email: user.email }, { $setOnInsert: user }, { upsert: true });
    }
    await Category.updateOne(
        { name: "Phones and tablets" },
        { $setOnInsert: { name: "Phones and tablets", description: "Demo catalog" } },
        { upsert: true }
    );

    for (const file of await readdir(demoImages)) {
        const key = file.replace(/\.[^.]+$/, "");
        if (!Object.hasOwn(catalog, key)) continue;
        const [name, price] = catalog[key];
        const id = createHash("sha256").update(`demo-product:${key}`).digest("hex").slice(0, 24);
        await Product.updateOne(
            { _id: id },
            { $setOnInsert: {
                name, price, category: "Phones and tablets", countInStock: 10,
                image: { url: `/api/demo-images/${file}` },
                description: `${name} — sample listing for the storefront demo.`,
            } },
            { upsert: true }
        );
    }
}
