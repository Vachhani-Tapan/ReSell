import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Books",
        "Electronics",
        "Furniture",
        "Stationery",
        "Other",
      ],
    },

    condition: {
      type: String,
      required: true,
      enum: ["New", "Like New", "Good", "Fair"],
    },

    images: {
      type: [String],
      default: [],
    },

    listingType: {
      type: String,
      enum: ["For Sale", "Free", "Exchange"],
      default: "For Sale",
    },

    status: {
      type: String,
      enum: ["Available", "Reserved", "Sold"],
      default: "Available",
    },

    sellerName: {
      type: String,
      required: true,
    },

    sellerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Listing =
    mongoose.models.Listing ||
    mongoose.model("Listing", listingSchema);

export default Listing;