import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../common/database/user.entity';
import { CreateUsersDto } from './dto/create-users.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Create user
  async create(dto: CreateUsersDto): Promise<User> {
    // Check if a user with the provided email already exists
    const existingUser = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('A user with this email already exists.');
    }

    // Create the user
    const newUser = this.userRepository.create(dto);
    return await this.userRepository.save(newUser);
  }

  // Return all users and their repositories
  async findAll(): Promise<User[]> {
    return await this.userRepository.find({ relations: ['repositories'] });
  }

  // Return a specific user and their repositories
  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ 
      where: { id }, 
      relations: ['repositories'] 
    });
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    return user;
  }
}