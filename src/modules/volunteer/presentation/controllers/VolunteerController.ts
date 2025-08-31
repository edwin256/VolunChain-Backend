import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../../../modules/shared/infrastructure/utils/async-handler";
import { validateDto, validateParamsDto } from "../../../shared/middleware/validation.middleware";
import { Logger } from "../../../utils/logger";
import { handleVolunteerError } from "../errors/volunteer-error.mapper";
import { AuthenticatedRequest } from "../../../types/auth.types";

// Use cases
import { CreateVolunteerUseCase } from "../../use-cases/create-volunteer.use-case";
import { GetVolunteerByIdUseCase } from "../../use-cases/get-volunteer-by-id.use-case";
import { GetVolunteersByProjectUseCase } from "../../use-cases/get-volunteers-by-project.use-case";
import { UpdateVolunteerUseCase } from "../../use-cases/update-volunteer.use-case";
import { DeleteVolunteerUseCase } from "../../use-cases/delete-volunteer.use-case";

// Repository
import { VolunteerPrismaRepository } from "../../repositories/implementations/volunteer-prisma.repository";

// DTOs
import { CreateVolunteerDTO, UpdateVolunteerDTO } from "../../dto/volunteer.dto";
import { UuidParamsDto, PaginationQueryDto } from "../../../shared/dto/base.dto";
import { ProjectIdParamsDto } from "../../dto/volunteer-params.dto";

// Domain entity
import { Volunteer } from "../../domain/entities/volunteer.entity";

export class VolunteerController {
  private readonly logger: Logger;
  private readonly volunteerRepository: VolunteerPrismaRepository;
  private readonly createVolunteerUseCase: CreateVolunteerUseCase;
  private readonly getVolunteerByIdUseCase: GetVolunteerByIdUseCase;
  private readonly getVolunteersByProjectUseCase: GetVolunteersByProjectUseCase;
  private readonly updateVolunteerUseCase: UpdateVolunteerUseCase;
  private readonly deleteVolunteerUseCase: DeleteVolunteerUseCase;

  constructor() {
    this.logger = new Logger("VolunteerController");
    this.volunteerRepository = new VolunteerPrismaRepository();
    this.createVolunteerUseCase = new CreateVolunteerUseCase(this.volunteerRepository);
    this.getVolunteerByIdUseCase = new GetVolunteerByIdUseCase(this.volunteerRepository);
    this.getVolunteersByProjectUseCase = new GetVolunteersByProjectUseCase(this.volunteerRepository);
    this.updateVolunteerUseCase = new UpdateVolunteerUseCase(this.volunteerRepository);
    this.deleteVolunteerUseCase = new DeleteVolunteerUseCase(this.volunteerRepository);
  }

  /**
   * POST /volunteers
   * Creates a new volunteer
   * @param req - Express request object containing volunteer data
   * @param res - Express response object
   * @returns 201 with created volunteer data
   */
  create = asyncHandler(
    async (req: AuthenticatedRequest<object, object, CreateVolunteerDTO>, res: Response, next: NextFunction): Promise<void> => {
      const { projectId } = req.body;
      const traceId = req.traceId;
      const userId = req.user?.userId;
      
      this.logger.info("Starting volunteer creation", { 
        method: "POST", 
        path: "/volunteers", 
        projectId, 
        userId,
        traceId 
      });

      try {
        const volunteer = await this.createVolunteerUseCase.execute(req.body);

        this.logger.info("Volunteer created successfully", { 
          method: "POST", 
          path: "/volunteers", 
          volunteerId: volunteer.id, 
          projectId, 
          userId,
          traceId 
        });

        res.status(201).json({
          success: true,
          data: volunteer.toObject(),
          message: "Volunteer created successfully",
        });
      } catch (error: unknown) {
        // Log domain errors as warnings (4xx errors)
        if (error instanceof Error && (
          error.message.includes("not found") || 
          error.message.includes("already registered") ||
          error.message.includes("position is full") ||
          error.message.includes("validation")
        )) {
          this.logger.warn("Volunteer creation failed - domain error", { 
            method: "POST", 
            path: "/volunteers", 
            projectId, 
            userId,
            error: error.message, 
            traceId 
          });
        } else {
          // Log unhandled exceptions as errors
          this.logger.error("Volunteer creation failed - unhandled error", { 
            method: "POST", 
            path: "/volunteers", 
            projectId, 
            userId,
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            traceId 
          });
        }
        
        handleVolunteerError(error as Error, next);
      }
    }
  );

  /**
   * GET /volunteers/:id
   * Retrieves a volunteer by ID
   * @param req - Express request object with volunteer ID in params
   * @param res - Express response object
   * @returns 200 with volunteer data or 404 if not found
   */
  findById = asyncHandler(
    async (req: AuthenticatedRequest<UuidParamsDto>, res: Response, next: NextFunction): Promise<void> => {
      const { id } = req.params;
      const traceId = req.traceId;
      const userId = req.user?.userId;
      
      this.logger.info("Starting volunteer fetch by ID", { 
        method: "GET", 
        path: "/volunteers/:id", 
        volunteerId: id, 
        userId,
        traceId 
      });

      try {
        const volunteer = await this.getVolunteerByIdUseCase.execute(id);

        if (!volunteer) {
          throw new Error("Volunteer not found");
        }

        this.logger.info("Volunteer fetched successfully", { 
          method: "GET", 
          path: "/volunteers/:id", 
          volunteerId: id, 
          traceId 
        });

        res.status(200).json({
          success: true,
          data: volunteer.toObject(),
        });
      } catch (error: unknown) {
        // Log domain errors as warnings (4xx errors)
        if (error instanceof Error && error.message.includes("not found")) {
          this.logger.warn("Volunteer fetch failed - not found", { 
            method: "GET", 
            path: "/volunteers/:id", 
            volunteerId: id, 
            error: error.message, 
            traceId 
          });
        } else {
          // Log unhandled exceptions as errors
          this.logger.error("Volunteer fetch failed - unhandled error", { 
            method: "GET", 
            path: "/volunteers/:id", 
            volunteerId: id, 
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            traceId 
          });
        }
        
        handleVolunteerError(error as Error, next);
      }
    }
  );

  /**
   * GET /projects/:projectId/volunteers
   * Lists volunteers by project ID with pagination
   * @param req - Express request object with project ID and pagination params
   * @param res - Express response object
   * @returns 200 with paginated volunteer list
   */
  listByProject = asyncHandler(
    async (
      req: AuthenticatedRequest<ProjectIdParamsDto, object, object, PaginationQueryDto>,
      res: Response,
      next: NextFunction
    ): Promise<void> => {
      const { projectId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      const traceId = req.traceId;
      const userId = req.user?.userId;
      
      this.logger.info("Starting volunteer list by project", { 
        method: "GET", 
        path: "/projects/:projectId/volunteers", 
        projectId, 
        page, 
        limit, 
        userId,
        traceId 
      });

      try {
        const result = await this.getVolunteersByProjectUseCase.execute(
          projectId,
          page,
          limit
        );

        this.logger.info("Volunteers listed successfully", { 
          method: "GET", 
          path: "/projects/:projectId/volunteers", 
          projectId, 
          page, 
          limit, 
          totalVolunteers: result.total, 
          traceId 
        });

        res.status(200).json({
          success: true,
          data: {
            volunteers: result.volunteers.map(volunteer => volunteer.toObject()),
            pagination: {
              total: result.total,
              page: result.page,
              pageSize: result.pageSize,
              totalPages: Math.ceil(result.total / result.pageSize),
            },
          },
        });
      } catch (error: unknown) {
        // Log domain errors as warnings (4xx errors)
        if (error instanceof Error && (
          error.message.includes("not found") || 
          error.message.includes("validation")
        )) {
          this.logger.warn("Volunteer list failed - domain error", { 
            method: "GET", 
            path: "/projects/:projectId/volunteers", 
            projectId, 
            page, 
            limit, 
            error: error.message, 
            traceId 
          });
        } else {
          // Log unhandled exceptions as errors
          this.logger.error("Volunteer list failed - unhandled error", { 
            method: "GET", 
            path: "/projects/:projectId/volunteers", 
            projectId, 
            page, 
            limit, 
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            traceId 
          });
        }
        
        handleVolunteerError(error as Error, next);
      }
    }
  );

  /**
   * PUT /volunteers/:id
   * Updates an existing volunteer
   * @param req - Express request object with volunteer ID and update data
   * @param res - Express response object
   * @returns 200 with updated volunteer data or 404 if not found
   */
  update = asyncHandler(
    async (
      req: AuthenticatedRequest<UuidParamsDto, object, UpdateVolunteerDTO>,
      res: Response,
      next: NextFunction
    ): Promise<void> => {
      const { id } = req.params;
      const traceId = req.traceId;
      
      this.logger.info("Starting volunteer update", { 
        method: "PUT", 
        path: "/volunteers/:id", 
        volunteerId: id, 
        traceId 
      });

      try {
        const volunteer = await this.updateVolunteerUseCase.execute(id, req.body);

        this.logger.info("Volunteer updated successfully", { 
          method: "PUT", 
          path: "/volunteers/:id", 
          volunteerId: id, 
          traceId 
        });

        res.status(200).json({
          success: true,
          data: volunteer.toObject(),
          message: "Volunteer updated successfully",
        });
      } catch (error: unknown) {
        // Log domain errors as warnings (4xx errors)
        if (error instanceof Error && (
          error.message.includes("not found") || 
          error.message.includes("validation") ||
          error.message.includes("state")
        )) {
          this.logger.warn("Volunteer update failed - domain error", { 
            method: "PUT", 
            path: "/volunteers/:id", 
            volunteerId: id, 
            error: error.message, 
            traceId 
          });
        } else {
          // Log unhandled exceptions as errors
          this.logger.error("Volunteer update failed - unhandled error", { 
            method: "PUT", 
            path: "/volunteers/:id", 
            volunteerId: id, 
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            traceId 
          });
        }
        
        handleVolunteerError(error as Error, next);
      }
    }
  );

  /**
   * DELETE /volunteers/:id
   * Deletes a volunteer by ID
   * @param req - Express request object with volunteer ID in params
   * @param res - Express response object
   * @returns 204 on successful deletion or 404 if not found
   */
  remove = asyncHandler(
    async (req: AuthenticatedRequest<UuidParamsDto>, res: Response, next: NextFunction): Promise<void> => {
      const { id } = req.params;
      const traceId = req.traceId;
      const userId = req.user?.userId;
      
      this.logger.info("Starting volunteer deletion", { 
        method: "DELETE", 
        path: "/volunteers/:id", 
        volunteerId: id, 
        userId,
        traceId 
      });

      try {
        await this.deleteVolunteerUseCase.execute(id);

        this.logger.info("Volunteer deleted successfully", { 
          method: "DELETE", 
          path: "/volunteers/:id", 
          volunteerId: id, 
          traceId 
        });

        res.status(204).send();
      } catch (error: unknown) {
        // Log domain errors as warnings (4xx errors)
        if (error instanceof Error && (
          error.message.includes("not found") || 
          error.message.includes("validation") ||
          error.message.includes("state")
        )) {
          this.logger.warn("Volunteer deletion failed - domain error", { 
            method: "DELETE", 
            path: "/volunteers/:id", 
            volunteerId: id, 
            error: error.message, 
            traceId 
          });
        } else {
          // Log unhandled exceptions as errors
          this.logger.error("Volunteer deletion failed - unhandled error", { 
            method: "DELETE", 
            path: "/volunteers/:id", 
            volunteerId: id, 
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            traceId 
          });
        }
        
        handleVolunteerError(error as Error, next);
      }
    }
  );
}

// Export individual handlers for router consumption
export const {
  create,
  findById,
  listByProject,
  update,
  remove,
} = new VolunteerController();
