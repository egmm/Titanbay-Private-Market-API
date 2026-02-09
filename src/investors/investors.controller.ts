import { Body, Controller, Get, Post } from '@nestjs/common';
import { CreateInvestorDto } from './dto/investor.dto';
import { InvestorsService } from './investors.service';

@Controller('investors')
export class InvestorsController {
  constructor(private readonly investorsService: InvestorsService) {}

  @Get()
  findAll() {
    return this.investorsService.findAll();
  }

  @Post()
  create(@Body() createInvestorDto: CreateInvestorDto) {
    return this.investorsService.create(createInvestorDto);
  }
}
