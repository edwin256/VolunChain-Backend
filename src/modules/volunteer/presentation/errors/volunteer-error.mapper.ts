import { NextFunction } from "express";
import { 
  VolunteerNotFoundError, 
  VolunteerAlreadyRegisteredError, 
  VolunteerPositionFullError,
  VolunteerRegistrationError,
  VolunteerValidationError,
  VolunteerStateError,
  VolunteerAuthorizationError
} from "../../application/errors";
import { 
  ResourceNotFoundError, 
  ResourceConflictError, 
  ValidationError, 
  AuthorizationError,
  InternalServerError 
} from "../../../shared/application/errors/common.errors";

/**
 * Maps volunteer domain errors to appropriate HTTP errors
 * @param error - The domain error to map
 * @returns Appropriate HTTP error with status code and message
 */
export function mapVolunteerDomainError(error: Error): Error {
  // Volunteer not found errors
  if (error instanceof VolunteerNotFoundError) {
    return new ResourceNotFoundError(
      error.message || "Volunteer position not found"
    );
  }

  // Conflict errors (already registered, position full)
  if (error instanceof VolunteerAlreadyRegisteredError) {
    return new ResourceConflictError(
      error.message || "User is already registered for this volunteer position"
    );
  }

  if (error instanceof VolunteerPositionFullError) {
    return new ResourceConflictError(
      error.message || "Volunteer position is full"
    );
  }

  // Validation errors
  if (error instanceof VolunteerValidationError) {
    return new ValidationError(
      error.message || "Volunteer validation failed"
    );
  }

  // State errors (invalid state transitions, etc.)
  if (error instanceof VolunteerStateError) {
    return new ValidationError(
      error.message || "Invalid volunteer state"
    );
  }

  // Authorization errors (domain-level permission issues)
  if (error instanceof VolunteerAuthorizationError) {
    return new AuthorizationError(
      error.message || "Insufficient permissions for volunteer operation"
    );
  }

  // General volunteer registration errors (fallback for other registration errors)
  if (error instanceof VolunteerRegistrationError) {
    return new ValidationError(
      error.message || "Volunteer registration validation failed"
    );
  }

  // For unknown volunteer domain errors, return internal server error
  return new InternalServerError(
    error.message || "An unexpected volunteer-related error occurred"
  );
}

/**
 * Error handler wrapper for volunteer operations
 * Catches domain errors and maps them to appropriate HTTP errors
 * @param error - The error to handle
 * @param next - Express next function
 */
export function handleVolunteerError(error: Error, next: NextFunction): void {
  const mappedError = mapVolunteerDomainError(error);
  next(mappedError);
}

/**
 * Utility function to wrap async operations with volunteer error handling
 * @param operation - The async operation to wrap
 * @param next - Express next function
 */
export async function withVolunteerErrorHandling<T>(
  operation: () => Promise<T>,
  next: NextFunction
): Promise<T | void> {
  try {
    return await operation();
  } catch (error) {
    handleVolunteerError(error as Error, next);
  }
}
