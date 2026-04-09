import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../common/database/user.entity';
import { CreateUsersDto } from './dto/create-users.dto';
import { LoginUserDto } from './dto/login-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Create user
  async create(dto: CreateUsersDto): Promise<User> {
    // Check if a user with the provided userName already exists
    const existingUser = await this.userRepository.findOne({ where: { userName: dto.userName } });
    if (existingUser) {
      throw new ConflictException('A user with this username already exists.');
    }

    // Create the user
    const newUser = this.userRepository.create(dto);
    return await this.userRepository.save(newUser);
  }

  // Return all users and their repositories
  async findAll() {
    const users = await this.userRepository.find({ relations: ['repositories'] });
    return users.map((user) =>({ id: user.id, userName: user.userName, repositories: user.repositories,}))
  }

  // Return a specific user and their repositories
  async findOne(id: string) {
    const user = await this.userRepository.findOne({ 
      where: { id }, 
      relations: ['repositories'] 
    });
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    return {id: user.id, userName: user.userName, repositories: user.repositories};
  }

  // Login a user by password and username
  async login(dto: LoginUserDto): Promise<{ id: string; userName: string }> {
    const user = await this.userRepository.findOne({ where: { userName: dto.userName } });
    if (!user || user.password !== dto.password) { throw new UnauthorizedException('Invalid username/password'); }
    return { id: user.id, userName: user.userName };
  }
}