import express, { type Request, type Response } from "express";
import { getServerNow } from "../utils/time.utils.ts";

const router = express.Router();

router.get("/time", (_req: Request, res: Response) => {
  const serverTime = getServerNow();
  res.setHeader("Cache-Control", "no-store");
  res.json({ serverTime: serverTime.toISOString() });
});

export default router;
