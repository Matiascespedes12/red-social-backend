import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('registro')
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: './uploads/perfiles',
        filename: (_req, file, cb) =>
          cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname)}`),
      }),
    }),
  )
  registro(@Body() dto: RegisterDto, @UploadedFile() file?: Express.Multer.File) {
    const url = file ? `/uploads/perfiles/${file.filename}` : undefined;
    return this.authService.registro(dto, url);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('autorizar')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  autorizar(@Req() req: any) {
    return this.authService.autorizar(req.user.sub);
  }

  @Post('refrescar')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  refrescar(@Req() req: any) {
    return this.authService.refrescar(req.user.sub);
  }
}


