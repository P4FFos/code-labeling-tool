import { Injectable, NotFoundException, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../database/user.entity';
import { CreateUsersDto } from './dto/create-users.dto';
import { LoginUserDto } from './dto/login-user.dto';
import bcrypt from 'bcrypt';

// users service
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) { }

  // Create user
  async create(dto: CreateUsersDto): Promise<{ id: string, userName: string }> {
    // Check if userName and password are valid
    const userName = dto.userName?.trim().toLowerCase();
    const password = dto.password;
    if (!userName || password.trim().length === 0) {
      throw new BadRequestException('Username and password are required');
    }

    // Check if a user with the provided userName already exists
    const existingUser = await this.userRepository.findOne({ where: { userName } });
    if (existingUser) {
      throw new ConflictException('A user with this username already exists.');
    }

    // Hash the password using bcrypt library with 12 salt rounds
    const hashedPassword = await bcrypt.hash(password, 12);
    // Create the user
    const newUser = this.userRepository.create({ userName, password: hashedPassword });
    // Save the user
    try {
      const savedUser = await this.userRepository.save(newUser);
      return { id: savedUser.id, userName: savedUser.userName };
    } catch (error) {
      throw new ConflictException('A user with this username already exists')
    }
  }

  // Return all users and their repositories
  async findAll() {
    const users = await this.userRepository.find({ relations: ['repositories'] });
    return users.map((user) => ({ id: user.id, userName: user.userName, repositories: user.repositories, }))
  }

  // Return a specific user and their repositories
  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['repositories']
    });
    if (!user) throw new NotFoundException(`UserEntity with ID ${id} not found`);
    return { id: user.id, userName: user.userName, repositories: user.repositories };
  }

  // Login a user by password and username
  async login(dto: LoginUserDto): Promise<{ id: string; userName: string }> {
    const userName = dto.userName?.trim().toLowerCase();
    const password = dto.password;
    if (!userName || password.trim().length === 0) {
      throw new BadRequestException('Username and password are required');
    }

    // Find the user by username and select id, username and password in the query
    const user = await this.userRepository.findOne({
      where: { userName },
      select: { id: true, userName: true, password: true }
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Incorrect username or password');
    }
    return { id: user.id, userName: user.userName };
  }
}
