const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// paste your MongoDB Atlas connection string here
mongoose.connect("mongodb://admin:12345@ac-tf1dlje-shard-00-00.xcheose.mongodb.net:27017,ac-tf1dlje-shard-00-01.xcheose.mongodb.net:27017,ac-tf1dlje-shard-00-02.xcheose.mongodb.net:27017/itemdb?ssl=true&replicaSet=atlas-m0zcul-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0")
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });
// schema
const cardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: String,
      required: true,
      trim: true
    },
    hobby: {
      type: String,
      required: true,
      trim: true
    },
    adjective: {
      type: String,
      required: true,
      trim: true
    },
    pluralNoun: {
      type: String,
      required: true,
      trim: true
    },
    tone: {
      type: String,
      required: true,
      trim: true
    },
    customMessage: {
      type: String,
      default: ""
    },
    imageUrl: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const Card = mongoose.model("Card", cardSchema);

function validateCard(data) {
  const requiredFields = ["name", "age", "hobby", "adjective", "pluralNoun", "tone"];

  for (const field of requiredFields) {
    if (!data[field] || String(data[field]).trim() === "") {
      return `${field} is required`;
    }
  }

  return null;
}

app.get("/", (req, res) => {
  res.send("Smart Card Generator Backend is running");
});

// get all cards
app.get("/api/cards", async (req, res) => {
  try {
    const cards = await Card.find().sort({ createdAt: -1 });
    res.json(cards);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch cards" });
  }
});

// get one card
app.get("/api/cards/:id", async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);

    if (!card) {
      return res.status(404).json({ error: "Card not found" });
    }

    res.json(card);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch card" });
  }
});

// create card
app.post("/api/cards", async (req, res) => {
  try {
    const validationError = validateCard(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const newCard = new Card(req.body);
    const savedCard = await newCard.save();

    res.status(201).json({
      message: "Card created successfully",
      card: savedCard
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to save card" });
  }
});

// update card
app.put("/api/cards/:id", async (req, res) => {
  try {
    const validationError = validateCard(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const updatedCard = await Card.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedCard) {
      return res.status(404).json({ error: "Card not found" });
    }

    res.json({
      message: "Card updated successfully",
      card: updatedCard
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update card" });
  }
});

// delete one card
app.delete("/api/cards/:id", async (req, res) => {
  try {
    const deletedCard = await Card.findByIdAndDelete(req.params.id);

    if (!deletedCard) {
      return res.status(404).json({ error: "Card not found" });
    }

    res.json({ message: "Card deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete card" });
  }
});

// delete all cards
app.delete("/api/cards", async (req, res) => {
  try {
    await Card.deleteMany({});
    res.json({ message: "All cards deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to clear cards" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});