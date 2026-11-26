import {configureStore} from "@reduxjs/toolkit";
import botReducer from "./botSlice";
import botUpdateReducer from "./botUpdateSlice";

export default configureStore({
  reducer: {botReducer, botUpdateReducer},
});
