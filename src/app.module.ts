import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { SeedModule } from './seed/seed.module';
import { FundsModule } from './funds/funds.module';
import { InvestorsModule } from './investors/investors.module';
import { InvestmentsModule } from './investments/investments.module';

@Module({
  imports: [
    PrismaModule,
    SeedModule,
    FundsModule,
    InvestorsModule,
    InvestmentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
