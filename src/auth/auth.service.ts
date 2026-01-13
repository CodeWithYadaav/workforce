import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { CreateUSerDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './jwt-interface';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async createUser(createUserDto: CreateUSerDto): Promise<{ message: string; username: string }> {
    try {
      const { username, email, password, fatherName, mobileNumber } = createUserDto;
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(password, salt);
      const payload = {
        username,
        email,
        password: hashedPassword,
        fatherName: fatherName || undefined,
        mobileNumber: mobileNumber || undefined,
      };
      await this.userRepository.save(payload);
      return { message: 'User created successfully', username };
    } catch (error) {
      console.log(error.code, 'error.code');
      if (error.code === '23505') {
        throw new ConflictException('username or email already exists');
      } else {
        throw new InternalServerErrorException();
      }
    }
  }

  async signIn(loginDto: LoginDto): Promise<{ accessToken: string; user: Partial<User> }> {
    const { username, password } = loginDto;
    const user = await this.userRepository.findOne({ where: { username } });

    if (user && (await bcrypt.compare(password, user.password))) {
      const payload: JwtPayload = { username };
      const accessToken: string = this.jwtService.sign(payload);
      const { password: _, ...userWithoutPassword } = user;
      return { accessToken, user: userWithoutPassword };
    } else {
      throw new UnauthorizedException('Please check your login credentials.');
    }
  }

  async getUserByUsername(username: string): Promise<Partial<User>> {
    const user = await this.userRepository.findOne({ where: { username } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
