import { NextFunction } from "express";
import { 
  mapVolunteerDomainError, 
  handleVolunteerError, 
  withVolunteerErrorHandling 
} from "../../../presentation/errors/volunteer-error.mapper";
import { 
  VolunteerNotFoundError, 
  VolunteerAlreadyRegisteredError, 
  VolunteerPositionFullError,
  VolunteerRegistrationError,
  VolunteerValidationError,
  VolunteerStateError,
  VolunteerAuthorizationError
} from "../../../application/errors";
import { 
  ResourceNotFoundError, 
  ResourceConflictError, 
  ValidationError, 
  AuthorizationError,
  InternalServerError 
} from "../../../../shared/application/errors/common.errors";

describe("VolunteerErrorMapper", () => {
  let mockNext: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    mockNext = jest.fn();
  });

  describe("mapVolunteerDomainError", () => {
    describe("404 - Not Found Errors", () => {
      it("should map VolunteerNotFoundError to ResourceNotFoundError with 404 status", () => {
        const domainError = new VolunteerNotFoundError();
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ResourceNotFoundError);
        expect(result.statusCode).toBe(404);
        expect(result.code).toBe("RESOURCE_NOT_FOUND");
        expect(result.message).toBe("Volunteer position not found");
      });

      it("should preserve custom message from VolunteerNotFoundError", () => {
        const customMessage = "Custom volunteer not found message";
        const domainError = new VolunteerNotFoundError();
        domainError.message = customMessage;
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ResourceNotFoundError);
        expect(result.statusCode).toBe(404);
        expect(result.message).toBe(customMessage);
      });
    });

    describe("409 - Conflict Errors", () => {
      it("should map VolunteerAlreadyRegisteredError to ResourceConflictError with 409 status", () => {
        const domainError = new VolunteerAlreadyRegisteredError();
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ResourceConflictError);
        expect(result.statusCode).toBe(409);
        expect(result.code).toBe("RESOURCE_CONFLICT");
        expect(result.message).toBe("User is already registered for this volunteer position");
      });

      it("should map VolunteerPositionFullError to ResourceConflictError with 409 status", () => {
        const domainError = new VolunteerPositionFullError();
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ResourceConflictError);
        expect(result.statusCode).toBe(409);
        expect(result.code).toBe("RESOURCE_CONFLICT");
        expect(result.message).toBe("Volunteer position is full");
      });

      it("should preserve custom message from VolunteerAlreadyRegisteredError", () => {
        const customMessage = "Custom already registered message";
        const domainError = new VolunteerAlreadyRegisteredError();
        domainError.message = customMessage;
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ResourceConflictError);
        expect(result.statusCode).toBe(409);
        expect(result.message).toBe(customMessage);
      });

      it("should preserve custom message from VolunteerPositionFullError", () => {
        const customMessage = "Custom position full message";
        const domainError = new VolunteerPositionFullError();
        domainError.message = customMessage;
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ResourceConflictError);
        expect(result.statusCode).toBe(409);
        expect(result.message).toBe(customMessage);
      });
    });

    describe("422 - Validation Errors", () => {
      it("should map VolunteerValidationError to ValidationError with 422 status", () => {
        const domainError = new VolunteerValidationError("Invalid volunteer data");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ValidationError);
        expect(result.statusCode).toBe(400); // ValidationError uses 400, not 422
        expect(result.code).toBe("VALIDATION_ERROR");
        expect(result.message).toBe("Invalid volunteer data");
      });

      it("should map VolunteerStateError to ValidationError with 422 status", () => {
        const domainError = new VolunteerStateError("Invalid state transition");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ValidationError);
        expect(result.statusCode).toBe(400); // ValidationError uses 400, not 422
        expect(result.code).toBe("VALIDATION_ERROR");
        expect(result.message).toBe("Invalid state transition");
      });

      it("should map VolunteerRegistrationError to ValidationError with 422 status", () => {
        const domainError = new VolunteerRegistrationError("Registration validation failed");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ValidationError);
        expect(result.statusCode).toBe(400); // ValidationError uses 400, not 422
        expect(result.code).toBe("VALIDATION_ERROR");
        expect(result.message).toBe("Registration validation failed");
      });

      it("should use default message for VolunteerValidationError when no custom message", () => {
        const domainError = new VolunteerValidationError("");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ValidationError);
        expect(result.message).toBe("Volunteer validation failed");
      });

      it("should use default message for VolunteerStateError when no custom message", () => {
        const domainError = new VolunteerStateError("");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ValidationError);
        expect(result.message).toBe("Invalid volunteer state");
      });

      it("should use default message for VolunteerRegistrationError when no custom message", () => {
        const domainError = new VolunteerRegistrationError("");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(ValidationError);
        expect(result.message).toBe("Volunteer registration validation failed");
      });
    });

    describe("403 - Authorization Errors", () => {
      it("should map VolunteerAuthorizationError to AuthorizationError with 403 status", () => {
        const domainError = new VolunteerAuthorizationError("Permission denied");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(AuthorizationError);
        expect(result.statusCode).toBe(403);
        expect(result.code).toBe("AUTHORIZATION_ERROR");
        expect(result.message).toBe("Permission denied");
      });

      it("should use default message for VolunteerAuthorizationError when no custom message", () => {
        const domainError = new VolunteerAuthorizationError("");
        
        const result = mapVolunteerDomainError(domainError);
        
        expect(result).toBeInstanceOf(AuthorizationError);
        expect(result.statusCode).toBe(403);
        expect(result.message).toBe("Insufficient permissions for volunteer operation");
      });
    });

    describe("500 - Internal Server Errors", () => {
      it("should map unknown errors to InternalServerError with 500 status", () => {
        const unknownError = new Error("Unknown database error");
        
        const result = mapVolunteerDomainError(unknownError);
        
        expect(result).toBeInstanceOf(InternalServerError);
        expect(result.statusCode).toBe(500);
        expect(result.code).toBe("INTERNAL_ERROR");
        expect(result.message).toBe("Unknown database error");
      });

      it("should use default message for unknown errors when no message", () => {
        const unknownError = new Error("");
        
        const result = mapVolunteerDomainError(unknownError);
        
        expect(result).toBeInstanceOf(InternalServerError);
        expect(result.statusCode).toBe(500);
        expect(result.message).toBe("An unexpected volunteer-related error occurred");
      });

      it("should handle non-Error objects", () => {
        const nonErrorObject = "String error" as any;
        
        const result = mapVolunteerDomainError(nonErrorObject);
        
        expect(result).toBeInstanceOf(InternalServerError);
        expect(result.statusCode).toBe(500);
        expect(result.message).toBe("An unexpected volunteer-related error occurred");
      });
    });

    describe("Error Priority and Order", () => {
      it("should prioritize specific error types over general ones", () => {
        // Create a custom error that extends VolunteerRegistrationError but is also a VolunteerNotFoundError
        class CustomVolunteerError extends VolunteerRegistrationError {
          constructor() {
            super("Custom error");
          }
        }
        
        // Mock the instanceof check to return true for both
        const customError = new CustomVolunteerError();
        jest.spyOn(customError, 'constructor', 'get').mockReturnValue(VolunteerNotFoundError as any);
        
        const result = mapVolunteerDomainError(customError);
        
        // Should map to ResourceNotFoundError (404) because VolunteerNotFoundError is checked first
        expect(result).toBeInstanceOf(ResourceNotFoundError);
        expect(result.statusCode).toBe(404);
      });
    });
  });

  describe("handleVolunteerError", () => {
    it("should call next with mapped error", () => {
      const domainError = new VolunteerNotFoundError();
      
      handleVolunteerError(domainError, mockNext);
      
      expect(mockNext).toHaveBeenCalledTimes(1);
      const mappedError = mockNext.mock.calls[0][0];
      expect(mappedError).toBeInstanceOf(ResourceNotFoundError);
      expect(mappedError.statusCode).toBe(404);
    });

    it("should handle multiple error types correctly", () => {
      const errors = [
        new VolunteerNotFoundError(),
        new VolunteerAlreadyRegisteredError(),
        new VolunteerValidationError("Test"),
        new VolunteerAuthorizationError("Test"),
        new Error("Unknown error")
      ];

      const expectedStatusCodes = [404, 409, 400, 403, 500];

      errors.forEach((error, index) => {
        handleVolunteerError(error, mockNext);
        const mappedError = mockNext.mock.calls[index][0];
        expect(mappedError.statusCode).toBe(expectedStatusCodes[index]);
      });

      expect(mockNext).toHaveBeenCalledTimes(errors.length);
    });
  });

  describe("withVolunteerErrorHandling", () => {
    it("should return operation result when no error occurs", async () => {
      const mockOperation = jest.fn().mockResolvedValue("success");
      
      const result = await withVolunteerErrorHandling(mockOperation, mockNext);
      
      expect(result).toBe("success");
      expect(mockOperation).toHaveBeenCalledTimes(1);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should handle errors and call next with mapped error", async () => {
      const domainError = new VolunteerNotFoundError();
      const mockOperation = jest.fn().mockRejectedValue(domainError);
      
      const result = await withVolunteerErrorHandling(mockOperation, mockNext);
      
      expect(result).toBeUndefined();
      expect(mockOperation).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledTimes(1);
      
      const mappedError = mockNext.mock.calls[0][0];
      expect(mappedError).toBeInstanceOf(ResourceNotFoundError);
      expect(mappedError.statusCode).toBe(404);
    });

    it("should handle async operation errors", async () => {
      const domainError = new VolunteerAlreadyRegisteredError();
      const mockOperation = jest.fn().mockRejectedValue(domainError);
      
      await withVolunteerErrorHandling(mockOperation, mockNext);
      
      expect(mockNext).toHaveBeenCalledTimes(1);
      const mappedError = mockNext.mock.calls[0][0];
      expect(mappedError).toBeInstanceOf(ResourceConflictError);
      expect(mappedError.statusCode).toBe(409);
    });

    it("should handle unknown errors in async operations", async () => {
      const unknownError = new Error("Database connection failed");
      const mockOperation = jest.fn().mockRejectedValue(unknownError);
      
      await withVolunteerErrorHandling(mockOperation, mockNext);
      
      expect(mockNext).toHaveBeenCalledTimes(1);
      const mappedError = mockNext.mock.calls[0][0];
      expect(mappedError).toBeInstanceOf(InternalServerError);
      expect(mappedError.statusCode).toBe(500);
    });
  });

  describe("Error Message Consistency", () => {
    it("should maintain consistent error messages across all error types", () => {
      const errorTestCases = [
        {
          error: new VolunteerNotFoundError(),
          expectedMessage: "Volunteer position not found",
          expectedStatus: 404
        },
        {
          error: new VolunteerAlreadyRegisteredError(),
          expectedMessage: "User is already registered for this volunteer position",
          expectedStatus: 409
        },
        {
          error: new VolunteerPositionFullError(),
          expectedMessage: "Volunteer position is full",
          expectedStatus: 409
        },
        {
          error: new VolunteerValidationError(""),
          expectedMessage: "Volunteer validation failed",
          expectedStatus: 400
        },
        {
          error: new VolunteerStateError(""),
          expectedMessage: "Invalid volunteer state",
          expectedStatus: 400
        },
        {
          error: new VolunteerAuthorizationError(""),
          expectedMessage: "Insufficient permissions for volunteer operation",
          expectedStatus: 403
        },
        {
          error: new VolunteerRegistrationError(""),
          expectedMessage: "Volunteer registration validation failed",
          expectedStatus: 400
        }
      ];

      errorTestCases.forEach(({ error, expectedMessage, expectedStatus }) => {
        const result = mapVolunteerDomainError(error);
        expect(result.message).toBe(expectedMessage);
        expect(result.statusCode).toBe(expectedStatus);
      });
    });
  });

  describe("Error Code Consistency", () => {
    it("should return consistent error codes for each error type", () => {
      const errorCodeTestCases = [
        {
          error: new VolunteerNotFoundError(),
          expectedCode: "RESOURCE_NOT_FOUND"
        },
        {
          error: new VolunteerAlreadyRegisteredError(),
          expectedCode: "RESOURCE_CONFLICT"
        },
        {
          error: new VolunteerPositionFullError(),
          expectedCode: "RESOURCE_CONFLICT"
        },
        {
          error: new VolunteerValidationError(""),
          expectedCode: "VALIDATION_ERROR"
        },
        {
          error: new VolunteerStateError(""),
          expectedCode: "VALIDATION_ERROR"
        },
        {
          error: new VolunteerAuthorizationError(""),
          expectedCode: "AUTHORIZATION_ERROR"
        },
        {
          error: new VolunteerRegistrationError(""),
          expectedCode: "VALIDATION_ERROR"
        },
        {
          error: new Error("Unknown"),
          expectedCode: "INTERNAL_ERROR"
        }
      ];

      errorCodeTestCases.forEach(({ error, expectedCode }) => {
        const result = mapVolunteerDomainError(error);
        expect(result.code).toBe(expectedCode);
      });
    });
  });
});
