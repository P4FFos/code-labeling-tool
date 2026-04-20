import { Controller, Get, Post, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUsersDto } from './dto/create-users.dto';
import { LoginUserDto } from './dto/login-user.dto';

// users controller api/users/
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  // POST /api/users/ endpoint to create a new user
  @Post()
  create(@Body() createUserDto: CreateUsersDto) {
    return this.usersService.create(createUserDto);
  }

  // GET /api/users/ endpoint to get all users
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  // GET /api/users/:id endpoint to get a specific user
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.findOne(id);
  }

  // POST /api/users/login endpoint to login to the system
  @Post('login')
  login(@Body() loginUserDto: LoginUserDto) {
    return this.usersService.login(loginUserDto);
  }
}