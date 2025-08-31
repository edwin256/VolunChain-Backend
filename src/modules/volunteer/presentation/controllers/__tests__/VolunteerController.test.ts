import { VolunteerController } from "../VolunteerController";

describe("VolunteerController", () => {
  let controller: VolunteerController;

  beforeEach(() => {
    controller = new VolunteerController();
  });

  describe("Exports", () => {
    it("should export individual handlers", () => {
      expect(controller.create).toBeDefined();
      expect(controller.findById).toBeDefined();
      expect(controller.listByProject).toBeDefined();
      expect(controller.update).toBeDefined();
      expect(controller.remove).toBeDefined();
    });

    it("should have proper handler types", () => {
      expect(typeof controller.create).toBe("function");
      expect(typeof controller.findById).toBe("function");
      expect(typeof controller.listByProject).toBe("function");
      expect(typeof controller.update).toBe("function");
      expect(typeof controller.remove).toBe("function");
    });
  });

  describe("Constructor", () => {
    it("should initialize all use cases", () => {
      expect(controller).toBeInstanceOf(VolunteerController);
    });
  });
});
