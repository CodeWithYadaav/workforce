import { Body, Controller, Post, Get, UseGuards } from '@nestjs/common';
import { CreateUSerDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from './get-user.decorator';
import { User } from './user.entity';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/signup')
  createUser(@Body() createUserDto: CreateUSerDto): Promise<{ message: string; username: string }> {
    return this.authService.createUser(createUserDto);
  }

  @Post('/signin')
  signin(
    @Body() loginDto: LoginDto,
  ): Promise<{ accessToken: string; user: Partial<User> }> {
    return this.authService.signIn(loginDto);
  }

  @Get('/profile')
  @UseGuards(AuthGuard('jwt'))
  getProfile(@GetUser() user: User): Promise<Partial<User>> {
    return this.authService.getUserByUsername(user.username);
  }
}
