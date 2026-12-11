import { Router } from "express";
import { getProduct, listProducts } from "../controllers/productController.js";
import { listProductReviews, submitReview } from "../controllers/reviewController.js";
import { formLimiter } from "../middleware/rateLimiters.js";
import { requestStockAlert } from "../controllers/stockAlertController.js";

const router = Router();

router.get("/", listProducts);
router.get("/:slug", getProduct);
router.get("/:slug/reviews", listProductReviews);
router.post("/:slug/reviews", formLimiter, submitReview);
router.post("/:slug/notify", formLimiter, requestStockAlert);

export default router;
