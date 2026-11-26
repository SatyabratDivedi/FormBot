import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  folders: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "folders",
    },
  ],
});

const userModel = mongoose.model("user", userSchema);
export default userModel;
