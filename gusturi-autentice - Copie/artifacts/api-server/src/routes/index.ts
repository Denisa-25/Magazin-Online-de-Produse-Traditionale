import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import offersRouter from "./offers";
import adminRouter from "./admin";
import salesRouter from "./sales";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(offersRouter);
router.use(adminRouter);
router.use(salesRouter);

export default router;
