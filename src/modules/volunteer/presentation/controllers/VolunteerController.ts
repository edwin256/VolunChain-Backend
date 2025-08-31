import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../../../shared/infrastructure/utils/async-handler";
import { validateDto, validateParamsDto } from "../../../shared/middleware/validation.middleware";
import { AppException, HttpStatus, ErrorCodes } from "../../../shared/exceptions/AppException";
import { Logger } from "../../../utils/logger";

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
    async (req: Request<object, object, CreateVolunteerDTO>, res: Response): Promise<void> => {
      this.logger.info("Creating new volunteer", { projectId: req.body.projectId });

      try {
        const volunteer = await this.createVolunteerUseCase.execute(req.body);

        res.status(201).json({
          success: true,
          data: volunteer.toObject(),
          message: "Volunteer created successfully",
        });
      } catch (error: unknown) {
        this.logger.error("Failed to create volunteer", error);
        
        if (error instanceof Error) {
          throw new AppException(
            error.message,
            HttpStatus.BAD_REQUEST,
            ErrorCodes.VALIDATION_ERROR
          );
        }
        throw error;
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
    async (req: Request<UuidParamsDto>, res: Response): Promise<void> => {
      const { id } = req.params;
      this.logger.info("Fetching volunteer by ID", { volunteerId: id });

      try {
        const volunteer = await this.getVolunteerByIdUseCase.execute(id);

        if (!volunteer) {
          throw new AppException(
            "Volunteer not found",
            HttpStatus.NOT_FOUND,
            ErrorCodes.RESOURCE_NOT_FOUND
          );
        }

        res.status(200).json({
          success: true,
          data: volunteer.toObject(),
        });
      } catch (error: unknown) {
        this.logger.error("Failed to fetch volunteer by ID", { volunteerId: id, error });
        
        if (error instanceof AppException) {
          throw error;
        }
        
        throw new AppException(
          "Failed to fetch volunteer",
          HttpStatus.INTERNAL_SERVER_ERROR,
          ErrorCodes.INTERNAL_ERROR
        );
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
      req: Request<ProjectIdParamsDto, object, object, PaginationQueryDto>,
      res: Response
    ): Promise<void> => {
      const { projectId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      
      this.logger.info("Fetching volunteers by project", { 
        projectId, 
        page, 
        limit 
      });

      try {
        const result = await this.getVolunteersByProjectUseCase.execute(
          projectId,
          page,
          limit
        );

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
        this.logger.error("Failed to fetch volunteers by project", { 
          projectId, 
          error 
        });
        
        if (error instanceof AppException) {
          throw error;
        }
        
        throw new AppException(
          "Failed to fetch volunteers",
          HttpStatus.INTERNAL_SERVER_ERROR,
          ErrorCodes.INTERNAL_ERROR
        );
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
      req: Request<UuidParamsDto, object, UpdateVolunteerDTO>,
      res: Response
    ): Promise<void> => {
      const { id } = req.params;
      this.logger.info("Updating volunteer", { volunteerId: id });

      try {
        const volunteer = await this.updateVolunteerUseCase.execute(id, req.body);

        res.status(200).json({
          success: true,
          data: volunteer.toObject(),
          message: "Volunteer updated successfully",
        });
      } catch (error: unknown) {
        this.logger.error("Failed to update volunteer", { volunteerId: id, error });
        
        if (error instanceof Error && error.message === "Volunteer not found") {
          throw new AppException(
            "Volunteer not found",
            HttpStatus.NOT_FOUND,
            ErrorCodes.RESOURCE_NOT_FOUND
          );
        }
        
        if (error instanceof AppException) {
          throw error;
        }
        
        throw new AppException(
          "Failed to update volunteer",
          HttpStatus.INTERNAL_SERVER_ERROR,
          ErrorCodes.INTERNAL_ERROR
        );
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
    async (req: Request<UuidParamsDto>, res: Response): Promise<void> => {
      const { id } = req.params;
      this.logger.info("Deleting volunteer", { volunteerId: id });

      try {
        await this.deleteVolunteerUseCase.execute(id);

        res.status(204).send();
      } catch (error: unknown) {
        this.logger.error("Failed to delete volunteer", { volunteerId: id, error });
        
        if (error instanceof Error && error.message === "Volunteer not found") {
          throw new AppException(
            "Volunteer not found",
            HttpStatus.NOT_FOUND,
            ErrorCodes.RESOURCE_NOT_FOUND
          );
        }
        
        if (error instanceof AppException) {
          throw error;
        }
        
        throw new AppException(
          "Failed to delete volunteer",
          HttpStatus.INTERNAL_SERVER_ERROR,
          ErrorCodes.INTERNAL_ERROR
        );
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
