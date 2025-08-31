
import { Router } from "express";
import { authMiddleware } from "../../../middleware/authMiddleware";
import { validateDto, validateParamsDto } from "../../../shared/middleware/validation.middleware";
import { CreateVolunteerDTO, UpdateVolunteerDTO } from "../../dto/volunteer.dto";
import { UuidParamsDto } from "../../../shared/dto/base.dto";
import { ProjectIdParamsDto } from "../../dto/volunteer-params.dto";
import {
  create,
  findById,
  listByProject,
  update,
  remove,
} from "../controllers/VolunteerController";
import rateLimit from "express-rate-limit";

// Create a more restrictive rate limiter for write operations
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // More restrictive: 30 requests per 15 minutes for write operations
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many write requests. Please try again later.",
  },
  keyGenerator: (req: any) => {
    return req.user?.id
      ? `write_auth_${req.user.id}` // Separate key for authenticated write operations
      : req.ip || "unknown";
  },
});

// Light rate limiter for read operations (optional, can be removed if GET should be unthrottled)
const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // More generous: 200 requests per 15 minutes for read operations
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many read requests. Please try again later.",
  },
  keyGenerator: (req: any) => {
    return req.user?.id
      ? `read_auth_${req.user.id}` // Separate key for authenticated read operations
      : req.ip || "unknown";
  },
});

const router = Router();

/**
 * POST /volunteers
 * Creates a new volunteer
 * Requires: Authentication, Write rate limiting, CreateVolunteerDTO validation
 */
router.post(
  "/",
  authMiddleware,
  writeLimiter,
  validateDto(CreateVolunteerDTO),
  create
);

/**
 * GET /volunteers/:id
 * Retrieves a volunteer by ID
 * Requires: Authentication, UUID parameter validation
 * Note: No rate limiting applied to keep GET endpoints unthrottled
 */
router.get(
  "/:id",
  authMiddleware,
  validateParamsDto(UuidParamsDto),
  findById
);

/**
 * GET /projects/:projectId/volunteers
 * Lists volunteers by project ID with pagination
 * Requires: Authentication, Project ID parameter validation
 * Note: No rate limiting applied to keep GET endpoints unthrottled
 */
router.get(
  "/projects/:projectId/volunteers",
  authMiddleware,
  validateParamsDto(ProjectIdParamsDto),
  listByProject
);

/**
 * PUT /volunteers/:id
 * Updates an existing volunteer
 * Requires: Authentication, Write rate limiting, UUID parameter validation, UpdateVolunteerDTO validation
 */
router.put(
  "/:id",
  authMiddleware,
  writeLimiter,
  validateParamsDto(UuidParamsDto),
  validateDto(UpdateVolunteerDTO),
  update
);

/**
 * DELETE /volunteers/:id
 * Deletes a volunteer by ID
 * Requires: Authentication, Write rate limiting, UUID parameter validation
 */
router.delete(
  "/:id",
  authMiddleware,
  writeLimiter,
  validateParamsDto(UuidParamsDto),
  remove
);

export default router;
