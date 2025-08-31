import { Volunteer } from "../domain/entities/volunteer.entity";
import { IVolunteerRepository } from "../repositories/interfaces/volunteer-repository.interface";

export class GetVolunteerByIdUseCase {
  constructor(private volunteerRepository: IVolunteerRepository) {}

  async execute(id: string): Promise<Volunteer | null> {
    return this.volunteerRepository.findById(id);
  }
}
