import { IsUUID } from "class-validator";

export class VolunteerIdParamDto {
  @IsUUID(4, { message: "Volunteer ID must be a valid UUID" })
  id: string;
}

export class ProjectIdParamsDto {
  @IsUUID(4, { message: "Project ID must be a valid UUID" })
  projectId: string;
}
