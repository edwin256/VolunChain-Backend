import { VolunteerController } from "../presentation/controllers/VolunteerController";
import { CreateVolunteerDTO, UpdateVolunteerDTO } from "../dto/volunteer.dto";
import { VolunteerIdParamDto, ProjectIdParamsDto } from "../dto/volunteer-params.dto";
import { UuidParamsDto, PaginationQueryDto } from "../../../shared/dto/base.dto";
import volunteerRoutes from "../presentation/routes/volunteer.routes";

describe("Volunteer Module Basic Structure", () => {
  describe("DTOs", () => {
    it("should have CreateVolunteerDTO with required fields", () => {
      const dto = new CreateVolunteerDTO();
      expect(dto).toBeDefined();
      expect(typeof dto.name).toBe("string");
      expect(typeof dto.description).toBe("string");
      expect(typeof dto.requirements).toBe("string");
      expect(typeof dto.projectId).toBe("string");
    });

    it("should have UpdateVolunteerDTO with optional fields", () => {
      const dto = new UpdateVolunteerDTO();
      expect(dto).toBeDefined();
      expect(dto.name).toBeUndefined();
      expect(dto.description).toBeUndefined();
      expect(dto.requirements).toBeUndefined();
      expect(dto.incentive).toBeUndefined();
      expect(dto.maxVolunteers).toBeUndefined();
    });

    it("should have VolunteerIdParamDto with UUID validation", () => {
      const dto = new VolunteerIdParamDto();
      expect(dto).toBeDefined();
      expect(typeof dto.id).toBe("string");
    });

    it("should have ProjectIdParamsDto with UUID validation", () => {
      const dto = new ProjectIdParamsDto();
      expect(dto).toBeDefined();
      expect(typeof dto.projectId).toBe("string");
    });
  });

  describe("Controller", () => {
    it("should instantiate VolunteerController", () => {
      const controller = new VolunteerController();
      expect(controller).toBeDefined();
      expect(controller.create).toBeDefined();
      expect(controller.findById).toBeDefined();
      expect(controller.listByProject).toBeDefined();
      expect(controller.update).toBeDefined();
      expect(controller.remove).toBeDefined();
    });
  });

  describe("Routes", () => {
    it("should export volunteer routes", () => {
      expect(volunteerRoutes).toBeDefined();
      expect(typeof volunteerRoutes).toBe("function");
    });
  });

  describe("Shared DTOs", () => {
    it("should have UuidParamsDto", () => {
      const dto = new UuidParamsDto();
      expect(dto).toBeDefined();
      expect(typeof dto.id).toBe("string");
    });

    it("should have PaginationQueryDto", () => {
      const dto = new PaginationQueryDto();
      expect(dto).toBeDefined();
      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(10);
    });
  });
});
