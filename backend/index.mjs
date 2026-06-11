import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

const projectSchema = new mongoose.Schema({
  title: String,
  category: String,
  description: String,
  technologies: [String],
  projectType: String,
  createdAt: { type: Date, default: Date.now }
});

const Project = mongoose.models.Project || mongoose.model("Project", projectSchema, "myProjects");

let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(MONGODB_URI);
  isConnected = true;
}

export const handler = async (event) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: corsHeaders, body: "" };
  }

  try {
    await connectDB();
    const projects = await Project.find({});
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ success: true, count: projects.length, data: projects })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: err.message })
    };
  }
};
