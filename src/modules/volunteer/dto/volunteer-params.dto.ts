import { IsUUID } from "class-validator";

export class ProjectIdParamsDto {
  @IsUUID(4, { message: "Project ID must be a valid UUID" })
  projectId: string;
}
