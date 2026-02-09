import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateInvestmentDto } from './dto/investments.dto';
import { InvestmentsService } from './investments.service';

@Controller('funds/:fundId/investments')
export class InvestmentsController {
  constructor(private readonly investmentsService: InvestmentsService) {}

  @Get()
  findByFund(@Param('fundId') fundId: string) {
    return this.investmentsService.findByFund(fundId);
  }

  @Post()
  create(
    @Param('fundId') fundId: string,
    @Body() createInvestmentDto: CreateInvestmentDto,
  ) {
    return this.investmentsService.create(fundId, createInvestmentDto);
  }
}
