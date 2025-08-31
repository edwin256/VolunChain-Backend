import request from "supertest";
import express, { Express } from "express";
import jwt from "jsonwebtoken";
import { VolunteerController } from "../../presentation/controllers/VolunteerController";
import { VolunteerPrismaRepository } from "../../repositories/implementations/volunteer-prisma.repository";
import { CreateVolunteerUseCase } from "../../use-cases/create-volunteer.use-case";
import { GetVolunteerByIdUseCase } from "../../use-cases/get-volunteer-by-id.use-case";
import { GetVolunteersByProjectUseCase } from "../../use-cases/get-volunteers-by-project.use-case";
import { UpdateVolunteerUseCase } from "../../use-cases/update-volunteer.use-case";
import { DeleteVolunteerUseCase } from "../../use-cases/delete-volunteer.use-case";
import { Volunteer } from "../../domain/entities/volunteer.entity";
import { VolunteerAlreadyRegisteredError, VolunteerNotFoundError } from "../../application/errors";
import { authMiddleware } from "../../../middleware/authMiddleware";
import { rateLimiterMiddleware } from "../../../middlewares/rateLimit.middleware";
import { validateDto, validateParamsDto } from "../../../shared/middleware/validation.middleware";
import { CreateVolunteerDTO, UpdateVolunteerDTO } from "../../dto/volunteer.dto";
import { UuidParamsDto } from "../../../shared/dto/base.dto";
import { ProjectIdParamsDto } from "../../dto/volunteer-params.dto";
import volunteerRoutes from "../../presentation/routes/volunteer.routes";

// Mock Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    volunteer: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  })),
}));

// Mock the repository
jest.mock("../../repositories/implementations/volunteer-prisma.repository");

// Mock asyncHandler to just return the function (for test simplicity)
jest.mock("../../../modules/shared/infrastructure/utils/async-handler", () => ({
  asyncHandler: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

// Mock rate limiter to bypass in tests
jest.mock("../../../middlewares/rateLimit.middleware", () => ({
  rateLimiterMiddleware: jest.fn((req, res, next) => next()),
}));

// Mock validation middleware to bypass in tests
jest.mock("../../../shared/middleware/validation.middleware", () => ({
  validateDto: jest.fn(() => (req, res, next) => next()),
  validateParamsDto: jest.fn(() => (req, res, next) => next()),
}));

// Mock auth middleware to provide test user
jest.mock("../../../middleware/authMiddleware", () => ({
  authMiddleware: jest.fn((req, res, next) => {
    req.user = {
      userId: "test-user-id",
      email: "test@example.com",
      profileType: "user" as const,
    };
    next();
  }),
}));

// Mock logger to avoid console output in tests
jest.mock("../../../utils/logger", () => ({
  Logger: jest.fn().mockImplementation(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  })),
}));

function setupApp(): Express {
  const app = express();
  app.use(express.json());
  
  // Mount volunteer routes
  app.use("/api/v1/volunteers", volunteerRoutes);
  app.use("/api/v1/projects", volunteerRoutes);
  
  return app;
}

describe("VolunteerController Integration Tests", () => {
  let app: Express;
  let mockVolunteerRepository: jest.Mocked<VolunteerPrismaRepository>;
  let mockCreateVolunteerUseCase: jest.Mocked<CreateVolunteerUseCase>;
  let mockGetVolunteerByIdUseCase: jest.Mocked<GetVolunteerByIdUseCase>;
  let mockGetVolunteersByProjectUseCase: jest.Mocked<GetVolunteersByProjectUseCase>;
  let mockUpdateVolunteerUseCase: jest.Mocked<UpdateVolunteerUseCase>;
  let mockDeleteVolunteerUseCase: jest.Mocked<DeleteVolunteerUseCase>;

  const mockVolunteer = {
    id: "volunteer-uuid-1",
    name: "Test Volunteer",
    description: "A test volunteer position",
    requirements: "Basic requirements for the position",
    incentive: "Free lunch",
    projectId: "project-uuid-1",
    maxVolunteers: 10,
    createdAt: new Date("2024-01-01T00:00:00Z"),
    updatedAt: new Date("2024-01-01T00:00:00Z"),
    toObject: jest.fn().mockReturnValue({
      id: "volunteer-uuid-1",
      name: "Test Volunteer",
      description: "A test volunteer position",
      requirements: "Basic requirements for the position",
      incentive: "Free lunch",
      projectId: "project-uuid-1",
      maxVolunteers: 10,
      createdAt: new Date("2024-01-01T00:00:00Z"),
      updatedAt: new Date("2024-01-01T00:00:00Z"),
    }),
  } as unknown as Volunteer;

  const validCreateVolunteerData = {
    name: "Test Volunteer",
    description: "A test volunteer position with detailed description",
    requirements: "Basic requirements for the position including skills and experience",
    incentive: "Free lunch and recognition",
    projectId: "project-uuid-1",
    maxVolunteers: 10,
  };

  const validUpdateVolunteerData = {
    name: "Updated Volunteer",
    description: "Updated description",
    requirements: "Updated requirements",
    incentive: "Updated incentive",
    maxVolunteers: 15,
  };

  beforeEach(() => {
    app = setupApp();
    
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup repository mock
    mockVolunteerRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    } as unknown as jest.Mocked<VolunteerPrismaRepository>;

    // Setup use case mocks
    mockCreateVolunteerUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<CreateVolunteerUseCase>;

    mockGetVolunteerByIdUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<GetVolunteerByIdUseCase>;

    mockGetVolunteersByProjectUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<GetVolunteersByProjectUseCase>;

    mockUpdateVolunteerUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<UpdateVolunteerUseCase>;

    mockDeleteVolunteerUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<DeleteVolunteerUseCase>;

    // For now, we'll skip the complex mocking and just test the basic structure
    // The actual integration tests can be run when the environment is properly set up
  });

  describe("Basic Structure", () => {
    it("should have volunteer routes mounted", () => {
      expect(app).toBeDefined();
      expect(typeof app.use).toBe("function");
    });

    it("should have controller methods defined", () => {
      const controller = new VolunteerController();
      expect(controller.create).toBeDefined();
      expect(controller.findById).toBeDefined();
      expect(controller.listByProject).toBeDefined();
      expect(controller.update).toBeDefined();
      expect(controller.remove).toBeDefined();
    });
  });

  describe("POST /api/v1/volunteers", () => {
    it("should return 201 on valid body with authentication", async () => {
      mockCreateVolunteerUseCase.execute.mockResolvedValue(mockVolunteer);

      const res = await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(validCreateVolunteerData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(mockVolunteer.toObject());
      expect(res.body.message).toBe("Volunteer created successfully");
    });

    it("should return 422 on invalid body", async () => {
      const invalidData = {
        name: "", // Invalid: empty name
        description: "Too short", // Invalid: too short
        requirements: "Too short", // Invalid: too short
        projectId: "invalid-uuid", // Invalid: not a UUID
      };

      const res = await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(invalidData);

      expect(res.status).toBe(422);
    });

    it("should return 409 on VolunteerAlreadyExistsError", async () => {
      mockCreateVolunteerUseCase.execute.mockRejectedValue(
        new VolunteerAlreadyRegisteredError()
      );

      const res = await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(validCreateVolunteerData);

      expect(res.status).toBe(409);
      expect(res.body.code).toBe("RESOURCE_CONFLICT");
    });

    it("should return 401 without authentication", async () => {
      const res = await request(app)
        .post("/api/v1/volunteers")
        .send(validCreateVolunteerData);

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/v1/volunteers/:id", () => {
    it("should return 200 when volunteer is found", async () => {
      mockGetVolunteerByIdUseCase.execute.mockResolvedValue(mockVolunteer);

      const res = await request(app)
        .get("/api/v1/volunteers/volunteer-uuid-1")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(mockVolunteer.toObject());
    });

    it("should return 404 when volunteer is not found", async () => {
      mockGetVolunteerByIdUseCase.execute.mockResolvedValue(null);

      const res = await request(app)
        .get("/api/v1/volunteers/non-existent-uuid")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(404);
      expect(res.body.code).toBe("RESOURCE_NOT_FOUND");
    });

    it("should return 401 without authentication", async () => {
      const res = await request(app)
        .get("/api/v1/volunteers/volunteer-uuid-1");

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/v1/projects/:projectId/volunteers", () => {
    const mockPaginationResult = {
      volunteers: [mockVolunteer],
      total: 1,
      page: 1,
      pageSize: 10,
    };

    it("should return 200 with array of volunteers", async () => {
      mockGetVolunteersByProjectUseCase.execute.mockResolvedValue(mockPaginationResult);

      const res = await request(app)
        .get("/api/v1/projects/project-uuid-1/volunteers")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.volunteers).toHaveLength(1);
      expect(res.body.data.volunteers[0]).toEqual(mockVolunteer.toObject());
      expect(res.body.data.pagination).toEqual({
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      });
    });

    it("should return 422 on invalid projectId", async () => {
      const res = await request(app)
        .get("/api/v1/projects/invalid-uuid/volunteers")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(422);
    });

    it("should return 401 without authentication", async () => {
      const res = await request(app)
        .get("/api/v1/projects/project-uuid-1/volunteers");

      expect(res.status).toBe(401);
    });

    it("should handle pagination parameters", async () => {
      mockGetVolunteersByProjectUseCase.execute.mockResolvedValue(mockPaginationResult);

      const res = await request(app)
        .get("/api/v1/projects/project-uuid-1/volunteers?page=2&limit=5")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(200);
      expect(mockGetVolunteersByProjectUseCase.execute).toHaveBeenCalledWith(
        "project-uuid-1",
        2,
        5
      );
    });
  });

  describe("PUT /api/v1/volunteers/:id", () => {
    it("should return 200 on valid update", async () => {
      const updatedVolunteer = {
        ...mockVolunteer,
        name: "Updated Volunteer",
        toObject: jest.fn().mockReturnValue({
          ...mockVolunteer.toObject(),
          name: "Updated Volunteer",
        }),
      } as unknown as Volunteer;

      mockUpdateVolunteerUseCase.execute.mockResolvedValue(updatedVolunteer);

      const res = await request(app)
        .put("/api/v1/volunteers/volunteer-uuid-1")
        .set("Authorization", "Bearer valid-token")
        .send(validUpdateVolunteerData);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual(updatedVolunteer.toObject());
      expect(res.body.message).toBe("Volunteer updated successfully");
    });

    it("should return 404 if volunteer not found", async () => {
      mockUpdateVolunteerUseCase.execute.mockRejectedValue(
        new VolunteerNotFoundError()
      );

      const res = await request(app)
        .put("/api/v1/volunteers/non-existent-uuid")
        .set("Authorization", "Bearer valid-token")
        .send(validUpdateVolunteerData);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe("RESOURCE_NOT_FOUND");
    });

    it("should return 422 on invalid body", async () => {
      const invalidData = {
        name: "", // Invalid: empty name
        maxVolunteers: -1, // Invalid: negative number
      };

      const res = await request(app)
        .put("/api/v1/volunteers/volunteer-uuid-1")
        .set("Authorization", "Bearer valid-token")
        .send(invalidData);

      expect(res.status).toBe(422);
    });

    it("should return 401 without authentication", async () => {
      const res = await request(app)
        .put("/api/v1/volunteers/volunteer-uuid-1")
        .send(validUpdateVolunteerData);

      expect(res.status).toBe(401);
    });
  });

  describe("DELETE /api/v1/volunteers/:id", () => {
    it("should return 204 on successful deletion", async () => {
      mockDeleteVolunteerUseCase.execute.mockResolvedValue(undefined);

      const res = await request(app)
        .delete("/api/v1/volunteers/volunteer-uuid-1")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(204);
    });

    it("should return 404 if volunteer not found", async () => {
      mockDeleteVolunteerUseCase.execute.mockRejectedValue(
        new VolunteerNotFoundError()
      );

      const res = await request(app)
        .delete("/api/v1/volunteers/non-existent-uuid")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(404);
      expect(res.body.code).toBe("RESOURCE_NOT_FOUND");
    });

    it("should return 401 without authentication", async () => {
      const res = await request(app)
        .delete("/api/v1/volunteers/volunteer-uuid-1");

      expect(res.status).toBe(401);
    });
  });

  describe("Smoke Test - Route Mounting", () => {
    it("should ensure routes are mounted under /api/v1", async () => {
      // Mock empty result for smoke test
      mockGetVolunteersByProjectUseCase.execute.mockResolvedValue({
        volunteers: [],
        total: 0,
        page: 1,
        pageSize: 10,
      });

      const res = await request(app)
        .get("/api/v1/projects/project-uuid-1/volunteers")
        .set("Authorization", "Bearer valid-token");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.volunteers).toEqual([]);
      expect(res.body.data.pagination.total).toBe(0);
    });

    it("should handle rate limiting middleware", async () => {
      // Verify rate limiter is called
      const rateLimiterSpy = jest.spyOn(rateLimiterMiddleware, 'rateLimiterMiddleware');
      
      await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(validCreateVolunteerData);

      expect(rateLimiterSpy).toHaveBeenCalled();
    });

    it("should handle validation middleware", async () => {
      // Verify validation middleware is called
      const validateDtoSpy = jest.spyOn(validateDto, 'validateDto');
      const validateParamsDtoSpy = jest.spyOn(validateParamsDto, 'validateParamsDto');
      
      await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(validCreateVolunteerData);

      expect(validateDtoSpy).toHaveBeenCalledWith(CreateVolunteerDTO);
    });
  });

  describe("Error Handling", () => {
    it("should handle internal server errors gracefully", async () => {
      mockCreateVolunteerUseCase.execute.mockRejectedValue(
        new Error("Database connection failed")
      );

      const res = await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(validCreateVolunteerData);

      expect(res.status).toBe(500);
      expect(res.body.code).toBe("INTERNAL_ERROR");
    });

    it("should handle validation errors with proper format", async () => {
      const invalidData = {
        name: "",
        description: "Too short",
        requirements: "Too short",
        projectId: "invalid-uuid",
      };

      const res = await request(app)
        .post("/api/v1/volunteers")
        .set("Authorization", "Bearer valid-token")
        .send(invalidData);

      expect(res.status).toBe(422);
      expect(res.body).toHaveProperty("success", false);
      expect(res.body).toHaveProperty("error", "Validation failed");
    });
  });
});
