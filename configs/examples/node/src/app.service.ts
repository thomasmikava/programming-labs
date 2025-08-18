import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    // --- YOUR CODE GOES HERE ---
    return 'Hello World!';
  }
}
