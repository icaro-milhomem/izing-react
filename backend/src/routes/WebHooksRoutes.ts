import express from "express";

import * as HooksController from "../controllers/WebHooksController";

const webHooksRoutes = express.Router();

webHooksRoutes.post(
  "/wabahooks/360/:token",
  HooksController.ReceivedRequest360
);



export default webHooksRoutes;
