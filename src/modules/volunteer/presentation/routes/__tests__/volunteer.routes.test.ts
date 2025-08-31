import request from "supertest";
import express from "express";
import volunteerRoutes from "../volunteer.routes";

describe("Volunteer Routes", () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use("/volunteers", volunteerRoutes);
  });

  describe("Route Configuration", () => {
    it("should have POST /volunteers route", () => {
      const routes = app._router.stack
        .filter((layer: any) => layer.route)
        .map((layer: any) => ({
          path: layer.route.path,
          methods: Object.keys(layer.route.methods),
        }));

      const postRoute = routes.find((route: any) => 
        route.path === "/" && route.methods.includes("post")
      );

      expect(postRoute).toBeDefined();
    });

    it("should have GET /volunteers/:id route", () => {
      const routes = app._router.stack
        .filter((layer: any) => layer.route)
        .map((layer: any) => ({
          path: layer.route.path,
          methods: Object.keys(layer.route.methods),
        }));

      const getByIdRoute = routes.find((route: any) => 
        route.path === "/:id" && route.methods.includes("get")
      );

      expect(getByIdRoute).toBeDefined();
    });

    it("should have GET /projects/:projectId/volunteers route", () => {
      const routes = app._router.stack
        .filter((layer: any) => layer.route)
        .map((layer: any) => ({
          path: layer.route.path,
          methods: Object.keys(layer.route.methods),
        }));

      const listByProjectRoute = routes.find((route: any) => 
        route.path === "/projects/:projectId/volunteers" && route.methods.includes("get")
      );

      expect(listByProjectRoute).toBeDefined();
    });

    it("should have PUT /volunteers/:id route", () => {
      const routes = app._router.stack
        .filter((layer: any) => layer.route)
        .map((layer: any) => ({
          path: layer.route.path,
          methods: Object.keys(layer.route.methods),
        }));

      const putRoute = routes.find((route: any) => 
        route.path === "/:id" && route.methods.includes("put")
      );

      expect(putRoute).toBeDefined();
    });

    it("should have DELETE /volunteers/:id route", () => {
      const routes = app._router.stack
        .filter((layer: any) => layer.route)
        .map((layer: any) => ({
          path: layer.route.path,
          methods: Object.keys(layer.route.methods),
        }));

      const deleteRoute = routes.find((route: any) => 
        route.path === "/:id" && route.methods.includes("delete")
      );

      expect(deleteRoute).toBeDefined();
    });
  });
});
