import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { FundsService } from './funds.service';
import { CreateFundDto, UpdateFundDto } from './dto/fund.dto';

@Controller('funds')
export class FundsController {
  constructor(private readonly fundsService: FundsService) {}

  @Get()
  findAll() {
    return this.fundsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.fundsService.findOne(id);
  }

  @Post()
  create(@Body() createFundDto: CreateFundDto) {
    return this.fundsService.create(createFundDto);
  }

  @Put()
  update(@Body() updateFundDto: UpdateFundDto) {
    return this.fundsService.update(updateFundDto);
  }
}
