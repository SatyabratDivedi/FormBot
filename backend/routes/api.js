import express from "express";
import {fromNodeHeaders} from "better-auth/node";
import userModel from "../models/userSchema.js";
import folderModel from "../models/folderSchema.js";
import botModel from "../models/botSchema.js";
import botResponseModel from "../models/botResponseSchema.js";
import {generateForm} from "../formAssistant.js";

const route = express.Router();

async function checkAuth(req, res, next) {
  const auth = req.app.locals.auth;
  if (req.method !== "GET" && req.method !== "HEAD" && req.get("origin") !== auth.options.baseURL) {
    return res.status(403).json({msg: "Invalid request origin"});
  }

  try {
    const {response, headers} = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
      returnHeaders: true,
    });
    for (const cookie of headers.getSetCookie()) res.append("Set-Cookie", cookie);
    if (!response?.user) return res.status(401).json({msg: "Unauthorized"});
    req.loginUser = {_id: response.user.id, name: response.user.name};
    next();
  } catch (error) {
    next(error);
  }
}

async function findOwnedBot(botId, userId) {
  const folder = await folderModel.findOne({whichUser: userId, allBots: botId}).select("_id");
  return folder && botModel.findOne({_id: botId, whichFolder: folder._id});
}

route.post("/form_assistant", checkAuth, generateForm);

//create folder API
route.post("/create_folder", checkAuth, async (req, res) => {
  try {
    const findUserAllFolders = await folderModel.find({whichUser: req.loginUser._id});
    const isFolderNameExist = await folderModel.findOne({whichUser: req.loginUser._id, folderName: req.body.folderName});
    if (isFolderNameExist) return res.status(409).json({msg: "folder name already exist"});
    if (req.body.folderName !== "") {
      const newFolder = await folderModel.create({folderName: req.body.folderName, whichUser: req.loginUser._id});
      await userModel.updateOne({_id: req.loginUser._id}, {$addToSet: {folders: newFolder._id}});
    }
    return res.status(200).json({allFolder: findUserAllFolders});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//get all folder API
route.get("/get_folder_details", checkAuth, async (req, res) => {
  try {
    const userId = req.loginUser._id;
    const existingMain = await folderModel.findOne({whichUser: userId, folderName: "main"}).select("_id");
    // Reuse the user ID for new main folders so simultaneous first visits share one folder.
    const mainFolder = existingMain || await folderModel.findOneAndUpdate(
      {_id: userId},
      {$setOnInsert: {whichUser: userId, folderName: "main"}},
      {upsert: true, new: true},
    ).select("_id");
    await userModel.updateOne({_id: userId, folders: {$ne: mainFolder._id}}, {$addToSet: {folders: mainFolder._id}});
    const findUserFolders = await folderModel.find({whichUser: req.loginUser._id}).populate("allBots");
    return res.status(200).json({allFolder: findUserFolders, user: req.loginUser});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//get bot details by folder and bot name API
route.get("/bot_details/:folderName/:botName", checkAuth, async (req, res) => {
  const {folderName, botName} = req.params;
  try {
    const findUserFolder = await folderModel.findOne({whichUser: req.loginUser._id, folderName}).populate("allBots");
    if (!findUserFolder) return res.status(404).json({msg: "Folder not found"});
    const findBot = findUserFolder.allBots.find((bot) => bot.botName === botName);
    if (!findBot) return res.status(404).json({msg: "bot not found"});
    return res.status(200).json(findBot);
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//get bot details by botId- API
route.get("/bot_form_details/:botId", async (req, res) => {
  try {
    const findBot = await botModel.findById(req.params.botId).select("botName theme botArr");
    if (!findBot) return res.status(404).json({msg: "bot not found"});
    return res.status(200).json(findBot);
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//delete folder and after it would delete from user model also API
route.delete("/delete_folder/:folderId", checkAuth, async (req, res) => {
  try {
    const deleteFolder = await folderModel.findOneAndDelete({
      _id: req.params.folderId,
      whichUser: req.loginUser._id,
      folderName: {$ne: "main"},
    });
    if (!deleteFolder) return res.status(404).json({msg: "Folder not found"});
    await botModel.deleteMany({whichFolder: req.params.folderId});
    await userModel.updateOne({_id: req.loginUser._id}, {$pull: {folders: deleteFolder._id}});
    return res.status(200).json({msg: "folder delete successfully"});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//save bot API
route.post("/save_bot", checkAuth, async (req, res) => {
  const {data, folder} = req.body;
  try {
    const findFolder = await folderModel.findOne({whichUser: req.loginUser._id, folderName: folder});
    if (!findFolder) return res.status(404).json({msg: "folder not found"});
    const isBotNameExist = await botModel.findOne({whichFolder: findFolder._id, botName: data.botName});
    if (isBotNameExist) return res.status(409).json({msg: "bot name already exist"});
    const newBot = new botModel({
      botName: data.botName,
      theme: data.theme,
      botArr: data.botArr,
      whichFolder: findFolder._id,
    });
    await newBot.save();
    findFolder.allBots.push(newBot._id);
    await findFolder.save();
    return res.status(200).json({msg: "bot saved successfully"});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//bot response save - API
route.post("/bot_response_save/:botId", async (req, res) => {
  try {
    const findBot = await botModel.findById(req.params.botId);
    if (!findBot) return res.status(404).json({msg: "bot not found"});
    const savedBotResponse = await new botResponseModel({botResponseArr: req.body.responses, whichBot: req.params.botId}).save();
    findBot.botResponse.push(savedBotResponse._id);
    await findBot.save();
    return res.status(200).json({msg: "you response has been saved", formId:savedBotResponse._id});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//bot update API
route.patch("/bot_update/:botId", checkAuth, async (req, res) => {
  try {
    const findBot = await findOwnedBot(req.params.botId, req.loginUser._id);
    if (!findBot) return res.status(404).json({msg: "Bot not found"});
    const {botName, theme, botArr} = req.body;
    if (botName !== undefined && findBot.botName !== botName) {
      const isBotNameExist = await botModel.findOne({whichFolder: findBot.whichFolder, botName});
      if (isBotNameExist) return res.status(409).json({msg: "bot name already exist"});
    }
    findBot.set({botName: botName ?? findBot.botName, theme: theme ?? findBot.theme, botArr: botArr ?? findBot.botArr});
    const findUpdatedBot = await findBot.save();
    return res.status(200).json({msg: "Bot Updated Successfully", updatedBot: findUpdatedBot});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//delete bot and after bot delete that bot Id also deleted from folderModel API
route.delete("/bot_delete/:botId", checkAuth, async (req, res) => {
  try {
    const findBot = await findOwnedBot(req.params.botId, req.loginUser._id);
    if (!findBot) return res.status(404).json({msg: "Bot not found"});
    await findBot.deleteOne();
    await folderModel.updateOne({_id: findBot.whichFolder}, {$pull: {allBots: findBot._id}});
    return res.status(200).json({msg: "Bot deleted Successfully"});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

//send bot response details API
route.get("/get_bot_response/:botId", checkAuth, async (req, res) => {
  try {
    const bot = await findOwnedBot(req.params.botId, req.loginUser._id);
    if (!bot) return res.status(404).json({msg: "bot not found"});
    await bot.populate("botResponse");
    return res.status(200).json({msg: "response deliver success", botResponse: bot.botResponse});
  } catch (error) {
    console.log(error);
    return res.status(500).json({msg: "Internal Server Error"});
  }
});

export default route;
