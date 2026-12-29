import { Router } from "express";
import { asyncHandler } from "../../commons/utils/asyncHandler";
import { InterisWrapController } from "./interis-wrap.controller";

// Mounted at /api/users, ahead of the users router.
const router = Router();

router.get("/:username/year/:year", asyncHandler(InterisWrapController.read));

export default router;
