import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";

const app = express();
const port = Number(process.env.PORT || 8080);
const mongoUrl = process.env.MONGO_URL;

app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: "100kb" }));

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  image: String,
  category: String,
  stock: { type: Number, default: 0 }
}, { timestamps: true });
const Product = mongoose.model("Product", productSchema);

const cartSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  quantity: { type: Number, min: 1, required: true }
}, { timestamps: true });
const CartItem = mongoose.model("CartItem", cartSchema);

const sampleProducts = [
  { name: "Everyday Running Shoes", description: "Comfortable lightweight shoes for daily use.", price: 1499, category: "Footwear", stock: 25, image: "https://placehold.co/600x600?text=Running+Shoes" },
  { name: "Wireless Headphones", description: "Wireless headphones with cushioned ear cups.", price: 1999, category: "Electronics", stock: 18, image: "https://placehold.co/600x600?text=Headphones" },
  { name: "Cotton Casual Shirt", description: "Soft cotton shirt for everyday wear.", price: 899, category: "Fashion", stock: 40, image: "https://placehold.co/600x600?text=Shirt" },
  { name: "Smart Watch", description: "A simple smart watch for everyday activity.", price: 2499, category: "Electronics", stock: 12, image: "https://placehold.co/600x600?text=Smart+Watch" }
];

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "commerce-api" }));

app.get("/api/products", async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (err) { next(err); }
});

app.get("/api/products/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) { next(err); }
});

app.post("/api/cart", async (req, res, next) => {
  try {
    const { productId, quantity } = req.body || {};
    if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: "productId and quantity (1-99) are required" });
    }
    const item = await CartItem.findOneAndUpdate(
      { productId }, { $inc: { quantity } }, { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json(item);
  } catch (err) { next(err); }
});

app.get("/api/cart", async (_req, res, next) => {
  try { res.json(await CartItem.find().lean()); }
  catch (err) { next(err); }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

async function start() {
  if (!mongoUrl) throw new Error("MONGO_URL is required");
  await mongoose.connect(mongoUrl);
  if (await Product.countDocuments() === 0) await Product.insertMany(sampleProducts);
  app.listen(port, "0.0.0.0", () => console.log(`API listening on ${port}`));
}
start().catch(err => { console.error(err); process.exit(1); });
